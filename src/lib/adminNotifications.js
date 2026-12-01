import "server-only";
import { db } from "@/lib/db";

export async function getAdminNotifications() {
    // Limit each source before merging so older events never cross the connection.
    const events = await db.$queryRaw `
    WITH activity AS (
      (SELECT 'order' AS kind, o.id, o."orderNumber" AS label, c.name AS detail, o.total AS amount, o."createdAt"
       FROM "Order" o LEFT JOIN "Customer" c ON c.id = o."customerId"
       ORDER BY o."createdAt" DESC LIMIT 5)
      UNION ALL
      (SELECT 'prescription', id, "customerName", NULL, NULL, "createdAt" FROM "Prescription" ORDER BY "createdAt" DESC LIMIT 5)
      UNION ALL
      (SELECT 'customer', id, COALESCE(NULLIF(name, ''), phone), NULL, NULL, "createdAt" FROM "Customer" ORDER BY "createdAt" DESC LIMIT 5)
      UNION ALL
      (SELECT 'contact', id, name, message, NULL, "createdAt" FROM "ContactInquiry" ORDER BY "createdAt" DESC LIMIT 5)
      ORDER BY "createdAt" DESC LIMIT 10
    )
    SELECT * FROM activity
    UNION ALL
    SELECT 'stock', count(*)::text, NULL, NULL, NULL, CURRENT_TIMESTAMP AT TIME ZONE 'UTC'
      FROM "Product" WHERE active AND stock <= 5 HAVING count(*) > 0
    ORDER BY "createdAt" DESC
  `;
    return events.map(({ kind, id, label, detail, amount, createdAt }) => {
        let title, message, href;
        switch (kind) {
            case "order":
                title = "New order received";
                message = `${label} · ${detail || "Guest customer"} · ₹${Number(amount).toLocaleString("en-IN")}`;
                href = "/admin/orders";
                break;
            case "prescription":
                title = "Prescription uploaded";
                message = `${label || "Customer"} submitted a prescription`;
                href = "/admin/prescriptions";
                break;
            case "customer":
                title = "New customer";
                message = `${label || "A customer"} joined Dawai24`;
                href = "/admin/customers";
                break;
            case "contact":
                title = "New enquiry";
                message = `${label}: ${detail}`;
                href = "/admin/support";
                break;
            case "stock":
                title = "Inventory needs attention";
                message = `${id} published product${id === "1" ? " has" : "s have"} low or no stock`;
                href = "/admin/products";
                break;
        }
        return { id: `${kind === "prescription" ? "rx" : kind}-${id}`, type: kind, title, message, href, createdAt: createdAt.toISOString() };
    });
}