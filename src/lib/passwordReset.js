import "server-only";
import { createHash, randomBytes, randomInt, timingSafeEqual } from "crypto";
import tls from "tls";
import nodemailer from "nodemailer";

const REQUIRED_ENVIRONMENT_VARIABLES = [
    "DATABASE_URL",
    "PASSWORD_RESET_SECRET",
    "SMTP_HOST",
    "SMTP_PORT",
    "SMTP_SECURE",
    "SMTP_USER",
    "SMTP_PASS",
    "SMTP_FROM",
];

const hash = (value) => createHash("sha256")
    .update(`${process.env.PASSWORD_RESET_SECRET}:${value}`)
    .digest("hex");

const redact = (value) => {
    let safe = String(value || "")
        .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[email redacted]")
        .replace(/\b\d{6}\b/g, "[code redacted]");
    for (const secret of[process.env.SMTP_PASS, process.env.PASSWORD_RESET_SECRET]) {
        if (secret) safe = safe.replaceAll(secret, "[secret redacted]");
    }
    return safe.slice(0, 500);
};

export const normalizeEmail = (value) => String(value || "").trim().toLowerCase();
export const validPassword = (value) => /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/.test(value || "");
export const otp = () => String(randomInt(100000, 1000000));
export const token = () => randomBytes(32).toString("hex");
export const secretReady = () => Boolean(process.env.PASSWORD_RESET_SECRET?.trim());
export const hashSecret = hash;

export const sameHash = (plain, stored) => {
    const actual = Buffer.from(hash(plain), "hex");
    const expected = Buffer.from(stored || "", "hex");
    return actual.length === expected.length && timingSafeEqual(actual, expected);
};

export function passwordResetEnvironmentStatus() {
    return Object.fromEntries(REQUIRED_ENVIRONMENT_VARIABLES.map((name) => [name, Boolean(process.env[name]?.trim())]));
}

export function resetMailConfigIssues() {
    const status = passwordResetEnvironmentStatus();
    const issues = Object.entries(status)
        .filter(([name, exists]) => name !== "SMTP_FROM" && !exists)
        .map(([name]) => name);
    const port = Number(process.env.SMTP_PORT?.trim());
    const secure = process.env.SMTP_SECURE?.trim().toLowerCase();

    if (!Number.isInteger(port) || port < 1 || port > 65535 || port === 25) issues.push("SMTP_PORT");
    if (secure !== "true" && secure !== "false") issues.push("SMTP_SECURE");
    if (port === 465 && secure !== "true") issues.push("SMTP_SECURE");

    const host = process.env.SMTP_HOST?.trim().toLowerCase();
    const user = normalizeEmail(process.env.SMTP_USER);
    const configuredFrom = process.env.SMTP_FROM?.trim();
    const fromAddress = normalizeEmail(configuredFrom?.match(/<([^<>]+)>/)?.[1] || configuredFrom);
    if (host === "smtp.gmail.com" && user && fromAddress && fromAddress !== user) issues.push("SMTP_FROM");

    return [...new Set(issues)];
}

export function safePasswordResetError(error) {
    return {
        name: redact(error?.name || "Error"),
        code: redact(error?.code || "UNKNOWN"),
        message: redact(error?.message || "Unknown error"),
        command: redact(error?.command || ""),
        response: redact(error?.response || ""),
        responseCode: Number.isInteger(error?.responseCode) ? error.responseCode : undefined,
    };
}

export async function sendOtpEmail(email, code) {
    const defaultCertificates = typeof tls.getCACertificates === "function" ?
        tls.getCACertificates("default") :
        tls.rootCertificates;
    const systemCertificates = typeof tls.getCACertificates === "function" ?
        tls.getCACertificates("system") :
        [];
    const host = process.env.SMTP_HOST;
    const primary = {
        port: Number(process.env.SMTP_PORT || 465),
        secure: process.env.SMTP_SECURE === "true",
    };
    const configurations = [primary];
    if (host === "smtp.gmail.com" && (primary.port !== 587 || primary.secure)) {
        configurations.push({ port: 587, secure: false });
    }
    const createTransporter = (configuration) => nodemailer.createTransport({
        host,
        port: configuration.port,
        secure: configuration.secure,
        requireTLS: !configuration.secure,
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS?.replace(/\s+/g, ""),
        },
        tls: {
            ca: [...new Set([...defaultCertificates, ...systemCertificates])],
            servername: host,
            rejectUnauthorized: true,
            minVersion: "TLSv1.2",
        },
        connectionTimeout: 15000,
        greetingTimeout: 10000,
        socketTimeout: 20000,
    });
    const from = process.env.SMTP_FROM || `Davai24 <${process.env.SMTP_USER}>`;

    for (const [index, configuration] of configurations.entries()) {
        const transporter = createTransporter(configuration);
        try {
            await transporter.verify();
        } catch (error) {
            transporter.close();
            if (index + 1 < configurations.length) {
                console.warn("Password reset SMTP primary connection failed; retrying Gmail STARTTLS", safePasswordResetError(error));
                continue;
            }
            throw error;
        }

        try {
            await transporter.sendMail({
                from,
                to: email,
                subject: "Your Davai24 password reset code",
                text: `Your Davai24 verification code is ${code}. It expires in 10 minutes. If you did not request this, please ignore this email.`,
            });
            return;
        } finally {
            transporter.close();
        }
    }
}
