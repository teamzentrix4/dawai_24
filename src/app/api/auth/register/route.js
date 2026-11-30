import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import { 
  validateFullName, 
  validateEmail, 
  validatePhone, 
  validatePassword, 
  validateConfirmPassword, 
  validateRequiredCheckbox 
} from "@/lib/validation";

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    
    // Server-side strict validation
    const nameVal = validateFullName(body.name);
    if (!nameVal.isValid) {
      return NextResponse.json({ error: nameVal.error }, { status: 400 });
    }

    const emailVal = validateEmail(body.email);
    if (!emailVal.isValid) {
      return NextResponse.json({ error: emailVal.error }, { status: 400 });
    }

    const phoneVal = validatePhone(body.phone);
    if (!phoneVal.isValid) {
      return NextResponse.json({ error: phoneVal.error }, { status: 400 });
    }

    const passVal = validatePassword(body.password, true);
    if (!passVal.isValid) {
      return NextResponse.json({ error: passVal.error }, { status: 400 });
    }

    const confirmVal = validateConfirmPassword(body.password, body.confirmPassword);
    if (!confirmVal.isValid) {
      return NextResponse.json({ error: confirmVal.error }, { status: 400 });
    }

    const agreeVal = validateRequiredCheckbox(body.agree === true, "Terms and Privacy Policy");
    if (!agreeVal.isValid) {
      return NextResponse.json({ error: agreeVal.error }, { status: 400 });
    }

    const [emailAccount, mobileAccount] = await Promise.all([
      db.customer.findFirst({
        where: { email: { equals: emailVal.sanitized, mode: "insensitive" } },
        select: { id: true }
      }),
      db.customer.findUnique({
        where: { phone: phoneVal.sanitized },
        select: { id: true }
      })
    ]);

    if (emailAccount) {
      return NextResponse.json({
        success: false,
        code: "EMAIL_ALREADY_REGISTERED",
        message: "An account with this email already exists. Please log in or reset your password."
      }, { status: 409 });
    }

    if (mobileAccount) {
      return NextResponse.json({
        success: false,
        code: "MOBILE_ALREADY_REGISTERED",
        message: "An account with this mobile number already exists. Please use a different mobile number."
      }, { status: 409 });
    }

    await db.customer.create({
      data: {
        name: nameVal.sanitized,
        email: emailVal.sanitized,
        phone: phoneVal.sanitized,
        passwordHash: hashPassword(body.password)
      },
      select: { id: true }
    });

    return NextResponse.json({
      success: true,
      code: "ACCOUNT_CREATED",
      message: "Your account was created successfully. You can now log in."
    }, { status: 201 });
  } catch (error) {
    if (error?.code === "P2002") {
      return NextResponse.json({
        success: false,
        code: "ACCOUNT_ALREADY_REGISTERED",
        message: "An account with this email or mobile number already exists."
      }, { status: 409 });
    }
    console.error("Customer registration error:", error);
    return NextResponse.json({ error: "We could not create your account. Please try again." }, { status: 500 });
  }
}
