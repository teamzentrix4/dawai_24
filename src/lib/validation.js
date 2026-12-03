/**
 * Centralized Form Validation Architecture for Davai24
 * Provides zero-dependency, robust, production-grade validation utilities
 * usable in both browser (React components) and server (Next.js Server Actions / API routes).
 */

// 1. FULL NAME VALIDATION
// Indian Unicode characters, spaces, 2 to 50 chars, no numbers or special chars
export const NAME_REGEX = /^[A-Za-z\u0900-\u097F\u0A00-\u0A7F\u0B00-\u0B7F\u0C00-\u0C7F\u0D00-\u0D7F]+([ '-][A-Za-z\u0900-\u097F\u0A00-\u0A7F\u0B00-\u0B7F\u0C00-\u0C7F\u0D00-\u0D7F]+)*$/;

export function validateFullName(name) {
    if (!name || typeof name !== "string") {
        return { isValid: false, error: "Full Name is required" };
    }
    const trimmed = name.trim();
    if (trimmed.length < 2) {
        return { isValid: false, error: "Name must be at least 2 characters long" };
    }
    if (trimmed.length > 50) {
        return { isValid: false, error: "Name must not exceed 50 characters" };
    }
    if (!NAME_REGEX.test(trimmed)) {
        return { isValid: false, error: "Name must contain only alphabets and spaces (no numbers or symbols)" };
    }
    return { isValid: true, error: null, sanitized: trimmed.replace(/\s+/g, " ") };
}

// 2. EMAIL VALIDATION
export const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

export function validateEmail(email) {
    if (!email || typeof email !== "string") {
        return { isValid: false, error: "Email address is required" };
    }
    const trimmed = email.trim().toLowerCase();
    if (trimmed.length > 254) {
        return { isValid: false, error: "Email address is too long" };
    }
    if (/\s/.test(trimmed)) {
        return { isValid: false, error: "Email cannot contain spaces" };
    }
    if (/\.{2,}/.test(trimmed)) {
        return { isValid: false, error: "Email cannot contain consecutive dots" };
    }
    if (!EMAIL_REGEX.test(trimmed)) {
        return { isValid: false, error: "Please enter a valid email address (e.g. name@example.com)" };
    }
    return { isValid: true, error: null, sanitized: trimmed };
}

// 3. INDIAN MOBILE NUMBER VALIDATION
// 10 digits, starts with 6, 7, 8, or 9
export const PHONE_REGEX = /^[6-9]\d{9}$/;

export function sanitizePhone(phone) {
    if (!phone) return "";
    let clean = String(phone).replace(/[\s\-\(\)\.]/g, "");
    if (clean.startsWith("+91")) clean = clean.substring(3);
    else if (clean.startsWith("91") && clean.length === 12) clean = clean.substring(2);
    else if (clean.startsWith("0") && clean.length === 11) clean = clean.substring(1);
    return clean;
}

export function validatePhone(phone) {
    if (!phone) {
        return { isValid: false, error: "Mobile number is required" };
    }
    const clean = sanitizePhone(phone);
    if (!/^\d+$/.test(clean)) {
        return { isValid: false, error: "Mobile number must contain digits only" };
    }
    if (clean.length < 10) {
        return { isValid: false, error: "Mobile number must be exactly 10 digits" };
    }
    if (clean.length > 10) {
        return { isValid: false, error: "Mobile number cannot exceed 10 digits" };
    }
    if (!PHONE_REGEX.test(clean)) {
        return { isValid: false, error: "Indian mobile numbers must start with 6, 7, 8, or 9" };
    }
    return { isValid: true, error: null, sanitized: clean };
}

// 4. PASSWORD VALIDATION
// Min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char
export const PASSWORD_RULES = {
    minLength: 8,
    hasUpper: /[A-Z]/,
    hasLower: /[a-z]/,
    hasNumber: /[0-9]/,
    hasSpecial: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/,
};

export function validatePassword(password, isNewRegistration = true) {
    if (!password || typeof password !== "string") {
        return { isValid: false, error: "Password is required" };
    }
    if (!isNewRegistration) {
        // For simple login checks
        return password.length >= 1 ? { isValid: true, error: null } : { isValid: false, error: "Password is required" };
    }
    if (password.length < PASSWORD_RULES.minLength) {
        return { isValid: false, error: "Password must be at least 8 characters long" };
    }
    if (!PASSWORD_RULES.hasUpper.test(password)) {
        return { isValid: false, error: "Password must include at least one uppercase letter (A-Z)" };
    }
    if (!PASSWORD_RULES.hasLower.test(password)) {
        return { isValid: false, error: "Password must include at least one lowercase letter (a-z)" };
    }
    if (!PASSWORD_RULES.hasNumber.test(password)) {
        return { isValid: false, error: "Password must include at least one number (0-9)" };
    }
    if (!PASSWORD_RULES.hasSpecial.test(password)) {
        return { isValid: false, error: "Password must include at least one special character (!@#$%^&* etc.)" };
    }
    return { isValid: true, error: null };
}

export function validateConfirmPassword(password, confirmPassword) {
    if (!confirmPassword) {
        return { isValid: false, error: "Please confirm your password" };
    }
    if (password !== confirmPassword) {
        return { isValid: false, error: "Passwords do not match" };
    }
    return { isValid: true, error: null };
}

// 5. PIN CODE VALIDATION
// 6 digits, starts with 1-9
export const PINCODE_REGEX = /^[1-9][0-9]{5}$/;

export function validatePinCode(pin) {
    if (!pin) {
        return { isValid: false, error: "PIN code is required" };
    }
    const clean = String(pin).trim();
    if (!/^\d+$/.test(clean)) {
        return { isValid: false, error: "PIN code must contain digits only" };
    }
    if (clean.length !== 6) {
        return { isValid: false, error: "PIN code must be exactly 6 digits" };
    }
    if (!PINCODE_REGEX.test(clean)) {
        return { isValid: false, error: "Invalid Indian PIN code (must start with 1-9)" };
    }
    return { isValid: true, error: null, sanitized: clean };
}

// 6. ADDRESS VALIDATION
export function validateAddress(address, fieldName = "Address") {
    if (!address || typeof address !== "string") {
        return { isValid: false, error: `${fieldName} is required` };
    }
    const trimmed = address.trim();
    if (trimmed.length < 5) {
        return { isValid: false, error: `${fieldName} must be at least 5 characters` };
    }
    if (trimmed.length > 250) {
        return { isValid: false, error: `${fieldName} cannot exceed 250 characters` };
    }
    return { isValid: true, error: null, sanitized: trimmed };
}

export function validateCityState(val, fieldName = "City") {
    if (!val || typeof val !== "string") {
        return { isValid: false, error: `${fieldName} is required` };
    }
    const trimmed = val.trim();
    if (trimmed.length < 2) {
        return { isValid: false, error: `${fieldName} must be at least 2 characters` };
    }
    if (!/^[a-zA-Z\s.'-]+$/.test(trimmed)) {
        return { isValid: false, error: `${fieldName} contains invalid characters` };
    }
    return { isValid: true, error: null, sanitized: trimmed };
}

// 7. MESSAGE / TEXTAREA VALIDATION
export function validateMessage(msg, min = 10, max = 2000, fieldName = "Message") {
    if (!msg || typeof msg !== "string") {
        return { isValid: false, error: `${fieldName} cannot be empty` };
    }
    const trimmed = msg.trim();
    if (trimmed.length < min) {
        return { isValid: false, error: `${fieldName} must be at least ${min} characters` };
    }
    if (trimmed.length > max) {
        return { isValid: false, error: `${fieldName} cannot exceed ${max} characters` };
    }
    return { isValid: true, error: null, sanitized: trimmed };
}

// 8. NUMERIC & QUANTITY VALIDATION
export function validateNumeric(val, { min = 0, max = 999999999, allowDecimal = true, fieldName = "Value" } = {}) {
    if (val === undefined || val === null || val === "") {
        return { isValid: false, error: `${fieldName} is required` };
    }
    const num = allowDecimal ? parseFloat(val) : parseInt(val, 10);
    if (isNaN(num)) {
        return { isValid: false, error: `${fieldName} must be a valid number` };
    }
    if (!allowDecimal && String(val).includes(".")) {
        return { isValid: false, error: `${fieldName} must be a whole integer` };
    }
    if (num < min) {
        return { isValid: false, error: `${fieldName} cannot be less than ${min}` };
    }
    if (num > max) {
        return { isValid: false, error: `${fieldName} cannot exceed ${max}` };
    }
    return { isValid: true, error: null, sanitized: num };
}

// 9. FILE UPLOAD VALIDATION
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
const ALLOWED_DOC_TYPES = [...ALLOWED_IMAGE_TYPES, "application/pdf"];
const DANGEROUS_EXTENSIONS = /\.(exe|bat|sh|cmd|msi|vbs|js|php|py|jar|bin)$/i;

export function validateFileUpload(file, { maxSizeMB = 5, allowPdf = true, fieldName = "File" } = {}) {
    if (!file) {
        return { isValid: false, error: `Please select a ${fieldName}` };
    }

    const name = file.name || "";
    const size = file.size || 0;
    const type = file.type || "";

    if (DANGEROUS_EXTENSIONS.test(name)) {
        return { isValid: false, error: "Executable and script files are strictly prohibited" };
    }

    const allowedTypes = allowPdf ? ALLOWED_DOC_TYPES : ALLOWED_IMAGE_TYPES;
    const hasAllowedExt = allowPdf ?
        /\.(jpe?g|png|webp|pdf)$/i.test(name) :
        /\.(jpe?g|png|webp)$/i.test(name);

    if (!allowedTypes.includes(type) && !hasAllowedExt) {
        return {
            isValid: false,
            error: allowPdf ?
                "Unsupported format. Only JPG, PNG, WebP or PDF files are allowed" :
                "Unsupported format. Only JPG, PNG, or WebP images are allowed"
        };
    }

    const maxSizeBytes = maxSizeMB * 1024 * 1024;
    if (size > maxSizeBytes) {
        return { isValid: false, error: `File size exceeds the maximum limit of ${maxSizeMB}MB` };
    }

    return { isValid: true, error: null };
}

// 10. CHECKBOX & TERMS VALIDATION
export function validateRequiredCheckbox(checked, fieldName = "Terms & Conditions") {
    if (!checked) {
        return { isValid: false, error: `You must agree to the ${fieldName} to proceed` };
    }
    return { isValid: true, error: null };
}

// 11. GENERAL SANITIZATION (XSS prevention)
export function sanitizeString(str) {
    if (typeof str !== "string") return str;
    return str
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#x27;")
        .trim();
}