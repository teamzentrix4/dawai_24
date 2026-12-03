import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCustomerSession } from "@/lib/auth";
import { publicProductFilter } from "@/lib/productWizard";
import { 
  validateFullName, 
  validatePhone, 
  validateAddress, 
  validateCityState, 
  validatePinCode 
} from "@/lib/validation";

export async function POST(request) {
  try {
    const auth = await getCustomerSession();
    if (!auth) {
      return NextResponse.json({ error: "Please login before checkout" }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const { address, payment, lines, coupon } = body;

    if (!address || typeof address !== "object") {
      return NextResponse.json({ error: "Delivery address is required" }, { status: 400 });
    }

    // Server-side strict address validation
    const nameVal = validateFullName(address.name || auth.user.name || "Customer");
    if (!nameVal.isValid) return NextResponse.json({ error: nameVal.error }, { status: 400 });

    const phoneVal = validatePhone(address.phone || auth.user.phone);
    if (!phoneVal.isValid) return NextResponse.json({ error: phoneVal.error }, { status: 400 });

    const addrVal = validateAddress(address.address, "Delivery street address");
    if (!addrVal.isValid) return NextResponse.json({ error: addrVal.error }, { status: 400 });

    const cityVal = validateCityState(address.city, "Delivery city");
    if (!cityVal.isValid) return NextResponse.json({ error: cityVal.error }, { status: 400 });

    const pinVal = validatePinCode(address.pin);
    if (!pinVal.isValid) return NextResponse.json({ error: pinVal.error }, { status: 400 });

    if (!Array.isArray(lines) || lines.length === 0) {
      return NextResponse.json({ error: "Your cart is empty. Please add items before placing an order." }, { status: 400 });
    }

    // Verify products and compute legitimate price from DB (never trust client prices!)
    const productIds = lines.map((line) => line.product?.id).filter(Boolean);
    const products = await db.product.findMany({
      where: { ...publicProductFilter, id: { in: productIds } },
    });

    const byId = new Map(products.map((p) => [p.id, p]));
    const validLines = lines
      .map((line) => {
        const prod = byId.get(line.product?.id);
        const qty = parseInt(line.qty, 10);
        const validQty = isNaN(qty) || qty < 1 ? 1 : Math.min(qty, 50);
        return { product: prod, quantity: validQty };
      })
      .filter((line) => line.product);

    if (!validLines.length) {
      return NextResponse.json({ error: "None of the selected products are currently available." }, { status: 400 });
    }

    const subtotal = validLines.reduce((sum, line) => sum + Number(line.product.price) * line.quantity, 0);

    const [settings, couponRow] = await Promise.all([
      db.storeSetting.findMany(),
      coupon ? db.coupon.findFirst({
        where: {
          code: String(coupon).toUpperCase(),
          active: true,
          AND: [
            { OR: [{ startsAt: null }, { startsAt: { lte: new Date() } }] },
            { OR: [{ endsAt: null }, { endsAt: { gte: new Date() } }] },
          ],
        },
      }) : null,
    ]);

    const config = Object.fromEntries(settings.map((row) => [row.key, Number(row.value)]));
    const freeDeliveryAbove = config.FREE_DELIVERY_ABOVE ?? 499;
    const deliveryFee = subtotal === 0 || subtotal >= freeDeliveryAbove ? 0 : config.DELIVERY_FEE ?? 49;

    let discount = 0;
    if (couponRow && subtotal >= Number(couponRow.minOrderValue)) {
      discount =
        couponRow.type === "PERCENT"
          ? Math.round((subtotal * Number(couponRow.value)) / 100)
          : Math.min(subtotal, Number(couponRow.value));
    }

    const allowedPayments = ["COD", "UPI", "CARD"];
    const normalizedPay = String(payment || "COD").toUpperCase();
    const finalPayment = allowedPayments.includes(normalizedPay) ? normalizedPay : "COD";

    const order = await db.order.create({
      data: {
        orderNumber: `DW-${Date.now()}`,
        customerId: auth.user.id,
        status: "PENDING",
        subtotal,
        discount,
        deliveryFee,
        total: subtotal - discount + deliveryFee,
        paymentMethod: finalPayment,
        deliveryName: nameVal.sanitized,
        deliveryPhone: phoneVal.sanitized,
        deliveryAddress: addrVal.sanitized,
        deliveryCity: cityVal.sanitized,
        deliveryPin: pinVal.sanitized,
        items: {
          create: validLines.map((line) => ({
            productId: line.product.id,
            name: line.product.name,
            quantity: line.quantity,
            unitPrice: Number(line.product.price),
          })),
        },
      },
      include: { items: true },
    });

    return NextResponse.json(order, { status: 201 });
  } catch (error) {
    console.error("Order creation error:", error);
    return NextResponse.json({ error: "Failed to place order. Please try again." }, { status: 500 });
  }
}
