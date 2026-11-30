import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { validateFullName, validatePhone, validateMessage } from "@/lib/validation";

export async function POST(request) {
  try {
    const b = await request.json().catch(() => ({}));
    
    // Server-side strict prescription validation
    if (!b.fileUrl || typeof b.fileUrl !== "string") {
      return NextResponse.json({ error: "Valid prescription document or image is required" }, { status: 400 });
    }

    // Check payload size / structure (data URLs)
    if (!b.fileUrl.startsWith("data:") && !b.fileUrl.startsWith("http")) {
      return NextResponse.json({ error: "Invalid prescription file format" }, { status: 400 });
    }

    const nameVal = validateFullName(b.customerName || "Customer");
    const phoneVal = validatePhone(b.customerPhone);
    if (!phoneVal.isValid) {
      return NextResponse.json({ error: phoneVal.error }, { status: 400 });
    }

    let cleanNotes = null;
    if (b.notes && String(b.notes).trim() !== "") {
      const notesVal = validateMessage(b.notes, 1, 1000, "Notes");
      cleanNotes = notesVal.sanitized;
    }

    const row = await db.prescription.create({
      data: {
        customerName: nameVal.sanitized,
        customerPhone: phoneVal.sanitized,
        fileUrl: b.fileUrl,
        notes: cleanNotes,
      },
    });

    return NextResponse.json(row, { status: 201 });
  } catch (err) {
    console.error("Prescription upload error:", err);
    return NextResponse.json({ error: "Failed to upload prescription. Please try again." }, { status: 500 });
  }
}
