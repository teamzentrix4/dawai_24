import { NextResponse } from "next/server";
import { getCustomerSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { validateFullName, validateEmail } from "@/lib/validation";

export async function PATCH(request) {
  const auth = await getCustomerSession();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));

  const nameVal = validateFullName(body.name);
  if (!nameVal.isValid) {
    return NextResponse.json({ error: nameVal.error }, { status: 400 });
  }

  let cleanEmail = null;
  if (body.email && String(body.email).trim() !== "") {
    const emailVal = validateEmail(body.email);
    if (!emailVal.isValid) {
      return NextResponse.json({ error: emailVal.error }, { status: 400 });
    }
    cleanEmail = emailVal.sanitized;
  }

  try {
    const user = await db.customer.update({
      where: { id: auth.user.id },
      data: {
        name: nameVal.sanitized,
        email: cleanEmail,
      },
    });

    return NextResponse.json({
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
    });
  } catch (err) {
    if (err?.code === "P2002") {
      return NextResponse.json({ error: "This email address is already in use by another account" }, { status: 409 });
    }
    return NextResponse.json({ error: "Profile could not be updated. Please try again." }, { status: 500 });
  }
}
