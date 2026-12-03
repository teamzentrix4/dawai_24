import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import {
    normalizeEmail,
    safePasswordResetError,
    sameHash,
    secretReady,
    validPassword,
} from "@/lib/passwordReset";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const RESET_COOKIE = "Davai24_password_reset";

class InvalidResetTokenError extends Error {
    constructor() {
        super("Invalid or expired reset token");
        this.name = "InvalidResetTokenError";
        this.code = "INVALID_RESET_TOKEN";
    }
}

export async function POST(request) {
    if (!secretReady()) {
        console.error("Password reset completion configuration invalid", { PASSWORD_RESET_SECRET: false });
        return NextResponse.json({ error: "Password reset is temporarily unavailable." }, { status: 503 });
    }

    const body = await request.json().catch(() => ({}));
    const email = normalizeEmail(body.email);
    const resetToken = request.cookies.get(RESET_COOKIE)?.value || "";
    const password = String(body.password || "");
    const confirmPassword = String(body.confirmPassword || "");
    if (!/^\S+@\S+\.\S+$/.test(email) || password !== confirmPassword || !validPassword(password)) {
        return NextResponse.json({ error: "Use at least 8 characters with uppercase, lowercase, a number, and a special character." }, { status: 400 }, );
    }

    try {
        const now = new Date();
        await db.$transaction(async(transaction) => {
            const challenge = await transaction.passwordResetChallenge.findFirst({
                where: {
                    email,
                    usedAt: null,
                    verifiedAt: { not: null },
                    tokenExpiresAt: { gt: now },
                },
                orderBy: { createdAt: "desc" },
            });
            if (!challenge?.userId || !sameHash(resetToken, challenge.tokenHash)) {
                throw new InvalidResetTokenError();
            }

            const customer = await transaction.customer.updateMany({
                where: { id: challenge.userId },
                data: { passwordHash: hashPassword(password) },
            });
            if (!customer.count) throw new InvalidResetTokenError();

            const consumed = await transaction.passwordResetChallenge.updateMany({
                where: { id: challenge.id, usedAt: null },
                data: { usedAt: now },
            });
            if (!consumed.count) throw new InvalidResetTokenError();

            await transaction.authSession.deleteMany({
                where: { subjectId: challenge.userId, subjectType: "CUSTOMER" },
            });
        });
    } catch (error) {
        if (error?.code === "INVALID_RESET_TOKEN") {
            return NextResponse.json({ error: "This reset request has expired. Request a new verification code." }, { status: 400 }, );
        }
        console.error("Customer password update failed", safePasswordResetError(error));
        return NextResponse.json({ error: "Password reset is temporarily unavailable." }, { status: 503 });
    }

    const response = NextResponse.json({ message: "Your password has been reset successfully." });
    response.cookies.set(RESET_COOKIE, "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/api/auth/password-reset",
        maxAge: 0,
    });
    return response;
}
