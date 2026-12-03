import "server-only";
import { createHash, randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";

export const ADMIN_COOKIE = "Davai24_admin_session";
export const CUSTOMER_COOKIE = "Davai24_customer_session";
const SESSION_DAYS = 30;

export function hashPassword(password) { const salt = randomBytes(16).toString("hex"); const hash = scryptSync(password, salt, 64).toString("hex"); return `${salt}:${hash}` }
export function verifyPassword(password, stored) { if (!stored) return false; const [salt, hash] = stored.split(":"); if (!salt || !hash) return false; const expected = Buffer.from(hash, "hex"),
        actual = scryptSync(password, salt, 64); return expected.length === actual.length && timingSafeEqual(expected, actual) }
export function safeCompare(value, expected) { const a = Buffer.from(value || ""),
        b = Buffer.from(expected || ""); return a.length === b.length && timingSafeEqual(a, b) }
const tokenHash = (token) => createHash("sha256").update(token).digest("hex");

export async function createSession(subjectId, subjectType) { const token = randomBytes(32).toString("hex"); const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400000);
    await db.$transaction([db.authSession.deleteMany({ where: { subjectId, subjectType } }), db.authSession.create({ data: { tokenHash: tokenHash(token), subjectId, subjectType, expiresAt } })]); const jar = await cookies();
    jar.set(subjectType === "ADMIN" ? ADMIN_COOKIE : CUSTOMER_COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", expires: expiresAt }); return token }
export async function destroySession(subjectType) { const jar = await cookies(); const name = subjectType === "ADMIN" ? ADMIN_COOKIE : CUSTOMER_COOKIE; const token = jar.get(name)?.value; if (token) await db.authSession.deleteMany({ where: { tokenHash: tokenHash(token), subjectType } });
    jar.delete(name) }
async function readSessions(types) {
    const jar = await cookies();
    const queries = [];
    for (const type of types) {
        const isAdmin = type === "ADMIN";
        const token = jar.get(isAdmin ? ADMIN_COOKIE : CUSTOMER_COOKIE)?.value;
        if (!token) continue;
        const accountTable = isAdmin ? Prisma.sql `"AdminUser"` : Prisma.sql `"Customer"`;
        const detail = isAdmin ? Prisma.sql `'role', u.role` : Prisma.sql `'phone', u.phone`;
        queries.push(Prisma.sql `
      SELECT s.*, jsonb_build_object('id', u.id, 'name', u.name, 'email', u.email, ${detail}) AS "user"
      FROM "AuthSession" s JOIN ${accountTable} u ON u.id = s."subjectId"
      WHERE s."tokenHash" = ${tokenHash(token)} AND s."subjectType" = ${type}
        AND s."expiresAt" > ${new Date()}
    `);
    }
    if (!queries.length) return {};
    const rows = await db.$queryRaw(Prisma.join(queries, " UNION ALL "));
    return Object.fromEntries(rows.map(({ user, ...session }) => [session.subjectType, { session, user }]));
}

export async function getAdminSession() {
    return (await readSessions(["ADMIN"])).ADMIN ?? null;
}
export async function getCustomerSession() {
    return (await readSessions(["CUSTOMER"])).CUSTOMER ?? null;
}
export async function getPublicSession() {
    const sessions = await readSessions(["ADMIN", "CUSTOMER"]);
    return { admin: sessions.ADMIN?.user ?? null, customer: sessions.CUSTOMER?.user ?? null };
}
