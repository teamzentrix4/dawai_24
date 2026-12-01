import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { validateFullName, validateEmail, validatePhone, validateMessage } from "@/lib/validation";

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    
    const nameVal = validateFullName(body.name);
    if (!nameVal.isValid) {
      return NextResponse.json({ error: nameVal.error }, { status: 400 });
    }

    const emailVal = validateEmail(body.email);
    if (!emailVal.isValid) {
      return NextResponse.json({ error: emailVal.error }, { status: 400 });
    }

    let cleanPhone = null;
    if (body.phone && String(body.phone).trim() !== "") {
      const phoneVal = validatePhone(body.phone);
      if (!phoneVal.isValid) {
        return NextResponse.json({ error: phoneVal.error }, { status: 400 });
      }
      cleanPhone = phoneVal.sanitized;
    }

    const messageVal = validateMessage(body.message, 10, 2000, "Inquiry message");
    if (!messageVal.isValid) {
      return NextResponse.json({ error: messageVal.error }, { status: 400 });
    }

    const inquiry = await db.contactInquiry.create({
      data: {
        name: nameVal.sanitized,
        email: emailVal.sanitized,
        phone: cleanPhone,
        message: messageVal.sanitized,
      },
    });

    return NextResponse.json({ id: inquiry.id, success: true }, { status: 201 });
  } catch (error) {
    console.error("Contact inquiry submission error:", error);
    return NextResponse.json({ error: "Failed to submit inquiry. Please try again later." }, { status: 500 });
  }
}
