import "server-only";
import { createHash, randomBytes, randomInt, timingSafeEqual } from "crypto";
import nodemailer from "nodemailer";

const hash = (value) => createHash("sha256").update(`${process.env.PASSWORD_RESET_SECRET}:${value}`).digest("hex");
export const normalizeEmail = (value) => String(value || "").trim().toLowerCase();
export const validPassword = (value) => /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/.test(value || "");
export const otp = () => String(randomInt(100000, 1000000));
export const token = () => randomBytes(32).toString("hex");
export const secretReady = () => Boolean(process.env.PASSWORD_RESET_SECRET?.trim());
export const hashSecret = hash;
export const sameHash = (plain, stored) => { const a = Buffer.from(hash(plain), "hex"), b = Buffer.from(stored || "", "hex"); return a.length === b.length && timingSafeEqual(a, b); };

export function resetMailConfigIssues() {
  const required = ["PASSWORD_RESET_SECRET", "SMTP_HOST", "SMTP_USER", "SMTP_PASS", "SMTP_FROM"];
  const issues = required.filter((name) => !process.env[name]?.trim());
  const port = Number(process.env.SMTP_PORT?.trim() || "587");
  if (!Number.isInteger(port) || port < 1 || port > 65535 || port === 25) issues.push("SMTP_PORT");
  const secure = process.env.SMTP_SECURE?.trim().toLowerCase();
  if ((secure && secure !== "true" && secure !== "false") ||
      (port === 465 && secure === "false") || (port === 587 && secure === "true")) {
    issues.push("SMTP_SECURE");
  }
  return issues;
}

export async function sendOtpEmail(email, code) {
  const port = Number(process.env.SMTP_PORT?.trim() || "587");
  const secure = (process.env.SMTP_SECURE?.trim().toLowerCase() || String(port === 465)) === "true";
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST.trim(),
    port,
    secure,
    requireTLS: !secure,
    auth: { user: process.env.SMTP_USER.trim(), pass: process.env.SMTP_PASS },
    connectionTimeout: 7000,
    greetingTimeout: 5000,
    socketTimeout: 12000,
  });
  try {
    await transport.sendMail({
      from: process.env.SMTP_FROM.trim(),
      to: email,
      subject: "Your Dawai24 password reset code",
      text: `Your Dawai24 verification code is ${code}. It expires in 10 minutes. If you did not request this, please ignore this email.`,
    });
  } finally {
    transport.close();
  }
}
