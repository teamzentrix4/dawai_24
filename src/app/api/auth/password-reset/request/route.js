import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  hashSecret,
  normalizeEmail,
  otp,
  passwordResetEnvironmentStatus,
  resetMailConfigIssues,
  safePasswordResetError,
  sendOtpEmail,
} from "@/lib/passwordReset";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const accepted = () => NextResponse.json({
  message: "If an account exists for this email, a verification code has been sent.",
  cooldown: 60,
});

const temporaryFailure = () => NextResponse.json(
  { error: "Password reset is temporarily unavailable. Please try again shortly." },
  { status: 503 },
);

const ipHash = (request) => hashSecret(
  request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown",
);

export async function POST(request) {
  const environment = passwordResetEnvironmentStatus();
  const configIssues = resetMailConfigIssues();
  if (configIssues.length) {
    console.error("Password reset configuration invalid", {
      missingOrInvalid: configIssues,
      environment,
    });
    return temporaryFailure();
  }

  let email;
  try {
    const origin = request.headers.get("origin");
    if (origin && new URL(origin).host !== request.headers.get("host")) {
      return NextResponse.json({ error: "Invalid request." }, { status: 403 });
    }
    const body = await request.json().catch(() => ({}));
    email = normalizeEmail(body.email);
  } catch (error) {
    console.error("Password reset request validation failed", safePasswordResetError(error));
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  const now = new Date();
  const hourAgo = new Date(now.getTime() - 60 * 60 * 1000);
  const ip = ipHash(request);
  let recentEmail;
  let emailRequestCount;
  let ipRequestCount;
  let customer;

  try {
    [recentEmail, emailRequestCount, ipRequestCount, customer] = await Promise.all([
      db.passwordResetChallenge.findFirst({
        where: { email, createdAt: { gt: hourAgo } },
        orderBy: { createdAt: "desc" },
      }),
      db.passwordResetChallenge.count({ where: { email, createdAt: { gt: hourAgo } } }),
      db.passwordResetChallenge.count({ where: { ipHash: ip, createdAt: { gt: hourAgo } } }),
      db.customer.findFirst({
        where: { email: { equals: email, mode: "insensitive" } },
        select: { id: true },
      }),
    ]);
  } catch (error) {
    console.error("Password reset database lookup failed", {
      ...safePasswordResetError(error),
      environment,
    });
    return temporaryFailure();
  }

  if (ipRequestCount >= 20 || emailRequestCount >= 5 || (recentEmail && recentEmail.resendAfter > now)) {
    return NextResponse.json(
      { error: "Too many password reset requests. Please try again later." },
      { status: 429, headers: { "Retry-After": "60" } },
    );
  }

  const code = otp();
  let challenge;
  try {
    const invalidateWhere = customer
      ? { userId: customer.id, usedAt: null, verifiedAt: null }
      : { email, usedAt: null, verifiedAt: null };
    challenge = await db.$transaction(async (transaction) => {
      await transaction.$queryRaw`SELECT CAST(pg_advisory_xact_lock(hashtext(${email})) AS TEXT) AS lock`;
      const latestChallenge = await transaction.passwordResetChallenge.findFirst({
        where: { email },
        orderBy: { createdAt: "desc" },
      });
      if (latestChallenge && latestChallenge.resendAfter > now) return null;
      await transaction.passwordResetChallenge.updateMany({
        where: invalidateWhere,
        data: { usedAt: now },
      });
      return transaction.passwordResetChallenge.create({
        data: {
          email,
          userId: customer?.id,
          otpHash: hashSecret(code),
          ipHash: ip,
          expiresAt: new Date(now.getTime() + 10 * 60 * 1000),
          resendAfter: new Date(now.getTime() + 60 * 1000),
        },
      });
    });
  } catch (error) {
    console.error("Password reset challenge storage failed", {
      ...safePasswordResetError(error),
      environment,
    });
    return temporaryFailure();
  }

  if (!challenge) {
    return NextResponse.json(
      { error: "Too many password reset requests. Please try again later." },
      { status: 429, headers: { "Retry-After": "60" } },
    );
  }

  if (!customer) return accepted();

  try {
    await sendOtpEmail(email, code);
  } catch (error) {
    console.error("Password reset SMTP delivery failed", {
      ...safePasswordResetError(error),
      environment,
    });
    const failedAt = new Date();
    await db.passwordResetChallenge.updateMany({
      where: { id: challenge.id, usedAt: null, verifiedAt: null },
      data: { usedAt: failedAt, resendAfter: failedAt },
    }).catch((cleanupError) => {
      console.error("Password reset challenge cleanup failed", safePasswordResetError(cleanupError));
    });
    return temporaryFailure();
  }

  return accepted();
}
