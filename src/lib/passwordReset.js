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
  const host = process.env.SMTP_HOST.trim();
  const port = Number(process.env.SMTP_PORT?.trim() || "587");
  const secure = (process.env.SMTP_SECURE?.trim().toLowerCase() || String(port === 465)) === "true";
  const auth = { user: process.env.SMTP_USER.trim(), pass: process.env.SMTP_PASS };
  const message = {
    from: process.env.SMTP_FROM.trim(),
    to: email,
    subject: "Your Dawai24 password reset code",
    text: `Your Dawai24 verification code is ${code}. It expires in 10 minutes. If you did not request this, please ignore this email.`,
  };
  const configurations = [{ port, secure }];
  if (/^(smtp\.)?gmail\.com$/i.test(host) && port !== 587) {
    configurations.push({ port: 587, secure: false });
  }

  let lastError;
  for (const configuration of configurations) {
    const transport = nodemailer.createTransport({
      host,
      port: configuration.port,
      secure: configuration.secure,
      requireTLS: !configuration.secure,
      family: 4,
      auth,
      tls: { servername: host, minVersion: "TLSv1.2" },
      connectionTimeout: 5000,
      greetingTimeout: 4000,
      socketTimeout: 8000,
    });
    try {
      await transport.sendMail(message);
      return;
    } catch (error) {
      lastError = error;
    } finally {
      transport.close();
    }
  }
  throw lastError || new Error("SMTP delivery failed");
}
