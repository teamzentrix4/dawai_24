import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
    hashSecret,
    normalizeEmail,
    safePasswordResetError,
    sameHash,
    secretReady,
    token,
} from "@/lib/passwordReset";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const RESET_COOKIE = "Davai24_password_reset";

const invalidCode = () => NextResponse.json({ error: "Invalid or expired verification code." }, { status: 400 }, );

export async function POST(request) {
    if (!secretReady()) {
        console.error("Password reset verification configuration invalid", { PASSWORD_RESET_SECRET: false });
        return NextResponse.json({ error: "Password reset is temporarily unavailable." }, { status: 503 });
    }

    const body = await request.json().catch(() => ({}));
    const email = normalizeEmail(body.email);
    const submittedOtp = String(body.otp || "");
    if (!/^\S+@\S+\.\S+$/.test(email) || !/^\d{6}$/.test(submittedOtp)) return invalidCode();

    try {
        const now = new Date();
        const challenge = await db.passwordResetChallenge.findFirst({
            where: { email, usedAt: null, verifiedAt: null },
            orderBy: { createdAt: "desc" },
        });
        const customer = challenge?.userId ?
            await db.customer.findUnique({ where: { id: challenge.userId }, select: { id: true } }) :
            null;
        const valid = challenge &&
            customer &&
            challenge.expiresAt > now &&
            challenge.attemptCount < 5 &&
            sameHash(submittedOtp, challenge.otpHash);

        if (!valid) {
            if (challenge && challenge.attemptCount < 5) {
                await db.passwordResetChallenge.update({
                    where: { id: challenge.id },
                    data: { attemptCount: { increment: 1 } },
                });
            }
            return invalidCode();
        }

        const resetToken = token();
        const verified = await db.passwordResetChallenge.updateMany({
            where: { id: challenge.id, usedAt: null, verifiedAt: null },
            data: {
                verifiedAt: now,
                tokenHash: hashSecret(resetToken),
                tokenExpiresAt: new Date(now.getTime() + 10 * 60 * 1000),
            },
        });
        if (!verified.count) return invalidCode();
        const response = NextResponse.json({ verified: true });
        response.cookies.set(RESET_COOKIE, resetToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            path: "/api/auth/password-reset",
            maxAge: 10 * 60,
        });
        return response;
    } catch (error) {
        console.error("Password reset OTP verification failed", safePasswordResetError(error));
        return NextResponse.json({ error: "Password reset is temporarily unavailable." }, { status: 503 });
    }
}
