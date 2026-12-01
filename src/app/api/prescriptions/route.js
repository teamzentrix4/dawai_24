import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";

const duplicateWindowMs = 2 * 60 * 1000;
const responseFields = { id: true, status: true, createdAt: true };

export async function POST(request) {
    const body = await request.json().catch(() => null);
    const customerName = typeof body ? .customerName === "string" ? body.customerName.trim() || null : null;
    const customerPhone = typeof body ? .customerPhone === "string" ? body.customerPhone.trim() : "";
    const notes = typeof body ? .notes === "string" ? body.notes.trim() || null : null;
    const fileUrl = body ? .fileUrl;

    if (!/^[6-9]\d{9}$/.test(customerPhone) || typeof fileUrl !== "string" || !fileUrl) {
        return NextResponse.json({ error: "Enter valid prescription details." }, { status: 400 });
    }

    const fingerprint = createHash("sha256")
        .update(JSON.stringify([customerName, customerPhone, notes, fileUrl]))
        .digest("hex");
    const createdAfter = new Date(Date.now() - duplicateWindowMs);

    const result = await db.$transaction(async transaction => {
        // Serialize identical submissions so simultaneous clicks cannot both insert.
        await transaction.$executeRaw `
      SELECT pg_advisory_xact_lock(hashtextextended(${fingerprint}, 0))
    `;

        const existing = await transaction.prescription.findFirst({
            where: {
                customerName,
                customerPhone,
                notes,
                fileUrl,
                createdAt: { gte: createdAfter },
            },
            select: responseFields,
            orderBy: { createdAt: "desc" },
        });
        if (existing) return { prescription: existing, duplicate: true };

        const prescription = await transaction.prescription.create({
            data: { customerName, customerPhone, fileUrl, notes },
            select: responseFields,
        });
        return { prescription, duplicate: false };
    }, { timeout: 15000 });

    return NextResponse.json(result, { status: result.duplicate ? 200 : 201 });
}