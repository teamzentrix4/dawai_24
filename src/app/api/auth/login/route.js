import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createSession, verifyPassword } from "@/lib/auth";
import { validateEmail } from "@/lib/validation";

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const rawEmail = body.email;
    const rawPassword = body.password;

    const emailVal = validateEmail(rawEmail);
    if (!emailVal.isValid) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    if (!rawPassword || String(rawPassword).trim() === "") {
      return NextResponse.json({ error: "Password is required." }, { status: 400 });
    }

    const login = emailVal.sanitized;
    const password = String(rawPassword);

    const [admin, customer] = await Promise.all([
      db.adminUser.findUnique({ where: { email: login }, select: { id: true, passwordHash: true } }),
      db.customer.findFirst({ where: { email: { equals: login, mode: "insensitive" } }, select: { id: true, passwordHash: true } }),
    ]);

    if (admin && verifyPassword(password, admin.passwordHash)) {
      await createSession(admin.id, "ADMIN");
      return NextResponse.json({ success: true, role: "ADMIN", redirectTo: "/admin" });
    }

    if (!customer || !verifyPassword(password, customer.passwordHash)) {
      return NextResponse.json({ error: "Incorrect email or password." }, { status: 401 });
    }

    await createSession(customer.id, "CUSTOMER");
    return NextResponse.json({ success: true, role: "CUSTOMER", redirectTo: "/account" });
  } catch (error) {
    console.error("Login route error:", error);
    return NextResponse.json({ error: "We could not sign you in. Please try again." }, { status: 500 });
  }
}
