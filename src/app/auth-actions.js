"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { createSession, hashPassword, verifyPassword } from "@/lib/auth";
import { 
  validateFullName, 
  validateEmail, 
  validatePhone, 
  validatePassword, 
  validateConfirmPassword, 
  validateRequiredCheckbox 
} from "@/lib/validation";

const fail = (path, message) => redirect(`${path}?error=${encodeURIComponent(message)}`);

/**
 * 1. Initial Admin Account Setup Server Action
 */
export async function setupAdmin(formData) {
  const rawName = formData.get("name")?.toString();
  const rawEmail = formData.get("email")?.toString();
  const rawPassword = formData.get("password")?.toString();

  const nameVal = validateFullName(rawName);
  if (!nameVal.isValid) fail("/admin/login", nameVal.error);

  const emailVal = validateEmail(rawEmail);
  if (!emailVal.isValid) fail("/admin/login", emailVal.error);

  const passVal = validatePassword(rawPassword, true);
  if (!passVal.isValid) fail("/admin/login", passVal.error);

  const configured = await db.adminUser.count({ where: { passwordHash: { not: null } } });
  if (configured) fail("/admin/login", "Admin account is already configured.");

  let admin = await db.adminUser.findFirst({ orderBy: { createdAt: "asc" } });
  if (admin) {
    admin = await db.adminUser.update({
      where: { id: admin.id },
      data: { 
        name: nameVal.sanitized, 
        email: emailVal.sanitized, 
        passwordHash: hashPassword(rawPassword) 
      }
    });
  } else {
    admin = await db.adminUser.create({
      data: { 
        name: nameVal.sanitized, 
        email: emailVal.sanitized, 
        passwordHash: hashPassword(rawPassword), 
        role: "ADMIN" 
      }
    });
  }

  await createSession(admin.id, "ADMIN");
  redirect("/admin");
}

/**
 * 2. Admin Direct Login Server Action
 */
export async function adminLogin(formData) {
  const rawEmail = formData.get("email")?.toString();
  const rawPassword = formData.get("password")?.toString();

  const emailVal = validateEmail(rawEmail);
  if (!emailVal.isValid) fail("/admin/login", emailVal.error);

  if (!rawPassword || rawPassword.trim() === "") {
    fail("/admin/login", "Password is required");
  }

  const admin = await db.adminUser.findUnique({ where: { email: emailVal.sanitized } });
  if (!admin || !verifyPassword(rawPassword, admin.passwordHash)) {
    fail("/admin/login", "Incorrect email or password.");
  }

  await createSession(admin.id, "ADMIN");
  redirect("/admin");
}

/**
 * 3. Customer Registration Server Action
 */
export async function customerSignup(formData) {
  const rawName = formData.get("name")?.toString();
  const rawEmail = formData.get("email")?.toString();
  const rawPhone = formData.get("phone")?.toString();
  const rawPassword = formData.get("password")?.toString();
  const rawConfirm = formData.get("confirmPassword")?.toString();
  const agree = formData.get("agree") === "on";
  const next = formData.get("next")?.toString();

  // Full Name validation
  const nameVal = validateFullName(rawName);
  if (!nameVal.isValid) fail("/signup", nameVal.error);

  // Email validation
  const emailVal = validateEmail(rawEmail);
  if (!emailVal.isValid) fail("/signup", emailVal.error);

  // Mobile number validation (10 digits starting with 6, 7, 8, or 9)
  const phoneVal = validatePhone(rawPhone);
  if (!phoneVal.isValid) fail("/signup", phoneVal.error);

  // Strong password validation
  const passVal = validatePassword(rawPassword, true);
  if (!passVal.isValid) fail("/signup", passVal.error);

  // Confirm password matching
  const confirmVal = validateConfirmPassword(rawPassword, rawConfirm);
  if (!confirmVal.isValid) fail("/signup", confirmVal.error);

  // Terms & Conditions checkbox
  const termsVal = validateRequiredCheckbox(agree, "Terms of Use & Privacy Policy");
  if (!termsVal.isValid) fail("/signup", termsVal.error);

  // Duplicate checks
  const exists = await db.customer.findFirst({
    where: { OR: [{ email: emailVal.sanitized }, { phone: phoneVal.sanitized }] }
  });
  if (exists) {
    fail("/signup", "An account with this email or mobile number already exists.");
  }

  const customer = await db.customer.create({
    data: {
      name: nameVal.sanitized,
      email: emailVal.sanitized,
      phone: phoneVal.sanitized,
      passwordHash: hashPassword(rawPassword)
    }
  });

  await createSession(customer.id, "CUSTOMER");
  redirect(next?.startsWith("/") && !next.startsWith("//") ? next : "/account");
}

/**
 * 4. Customer & Admin Universal Login Server Action
 */
export async function customerLogin(formData) {
  const rawLogin = formData.get("login")?.toString();
  const rawPassword = formData.get("password")?.toString();
  const next = formData.get("next")?.toString();

  const emailVal = validateEmail(rawLogin);
  if (!emailVal.isValid) {
    fail("/login", "Please enter a valid registered email address.");
  }

  if (!rawPassword || rawPassword.trim() === "") {
    fail("/login", "Password is required.");
  }

  const [admin, customer] = await Promise.all([
    db.adminUser.findUnique({ where: { email: emailVal.sanitized }, select: { id: true, passwordHash: true } }),
    db.customer.findFirst({ where: { email: { equals: emailVal.sanitized, mode: "insensitive" } }, select: { id: true, passwordHash: true } })
  ]);

  if (admin && verifyPassword(rawPassword, admin.passwordHash)) {
    await createSession(admin.id, "ADMIN");
    redirect("/admin");
  }

  if (!customer || !verifyPassword(rawPassword, customer.passwordHash)) {
    fail("/login", "Incorrect email or password.");
  }

  await createSession(customer.id, "CUSTOMER");
  redirect(next?.startsWith("/") && !next.startsWith("//") ? next : "/account");
}
