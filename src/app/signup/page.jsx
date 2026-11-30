"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LoaderCircle, UserPlus, AlertCircle } from "lucide-react";
import AuthShell from "@/components/Forms/AuthShell";
import { 
  validateFullName, 
  validateEmail, 
  validatePhone, 
  validatePassword, 
  validateConfirmPassword, 
  validateRequiredCheckbox 
} from "@/lib/validation";

export default function Signup() {
  const router = useRouter();
  const timer = useRef(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    agree: false
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [feedback, setFeedback] = useState(null);
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  // Validation function per field
  const validateField = (field, value, allValues = form) => {
    switch (field) {
      case "name":
        return validateFullName(value).error;
      case "email":
        return validateEmail(value).error;
      case "phone":
        return validatePhone(value).error;
      case "password":
        return validatePassword(value, true).error;
      case "confirmPassword":
        return validateConfirmPassword(allValues.password, value).error;
      case "agree":
        return validateRequiredCheckbox(value, "Terms and Privacy Policy").error;
      default:
        return null;
    }
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const err = validateField(field, form[field]);
    setErrors((prev) => ({ ...prev, [field]: err }));
  };

  const handleChange = (field, value) => {
    const updated = { ...form, [field]: value };
    setForm(updated);
    setFeedback(null);

    // If user already touched field, validate in real time
    if (touched[field]) {
      const err = validateField(field, value, updated);
      setErrors((prev) => ({ ...prev, [field]: err }));
    }
    // Also re-validate confirmPassword if password changes
    if (field === "password" && touched.confirmPassword) {
      const confirmErr = validateConfirmPassword(value, form.confirmPassword).error;
      setErrors((prev) => ({ ...prev, confirmPassword: confirmErr }));
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    if (busy) return;

    // Validate all fields
    const nameErr = validateField("name", form.name);
    const emailErr = validateField("email", form.email);
    const phoneErr = validateField("phone", form.phone);
    const passErr = validateField("password", form.password);
    const confirmErr = validateField("confirmPassword", form.confirmPassword);
    const agreeErr = validateField("agree", form.agree);

    const newErrors = {
      name: nameErr,
      email: emailErr,
      phone: phoneErr,
      password: passErr,
      confirmPassword: confirmErr,
      agree: agreeErr,
    };

    setErrors(newErrors);
    setTouched({
      name: true,
      email: true,
      phone: true,
      password: true,
      confirmPassword: true,
      agree: true,
    });

    if (Object.values(newErrors).some(Boolean)) {
      return;
    }

    setBusy(true);
    setFeedback(null);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const data = await response.json().catch(() => ({}));

      if (response.status === 201) {
        setFeedback({ type: "success", message: data.message });
        timer.current = setTimeout(() => router.push("/login?created=1"), 1800);
        return;
      }
      setFeedback({
        type: "error",
        code: data.code,
        message: data.message || data.error || "Account creation failed."
      });
    } catch {
      setFeedback({
        type: "error",
        message: "Network error. Please check your connection and try again."
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Create Your Account"
      subtitle="Register once to manage orders, prescriptions, addresses and wishlist."
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        {/* 1. Full Name */}
        <div>
          <label className="block text-[12px] font-bold text-[#171725] mb-1">
            Full name <span className="text-[#FF4D4F]">*</span>
          </label>
          <input
            value={form.name}
            onChange={(e) => handleChange("name", e.target.value)}
            onBlur={() => handleBlur("name")}
            autoComplete="name"
            maxLength={50}
            className={`input ${touched.name && errors.name ? "!border-[#FF4D4F] !bg-[#FFF2F0]" : ""}`}
            placeholder="Your full name"
          />
          {touched.name && errors.name && (
            <p className="text-[11px] text-[#FF4D4F] flex items-center gap-1 mt-1">
              <AlertCircle size={12} className="shrink-0" />
              <span>{errors.name}</span>
            </p>
          )}
        </div>

        {/* 2. Email */}
        <div>
          <label className="block text-[12px] font-bold text-[#171725] mb-1">
            Email address <span className="text-[#FF4D4F]">*</span>
          </label>
          <input
            value={form.email}
            onChange={(e) => handleChange("email", e.target.value)}
            onBlur={() => handleBlur("email")}
            type="email"
            autoComplete="email"
            maxLength={254}
            className={`input ${touched.email && errors.email ? "!border-[#FF4D4F] !bg-[#FFF2F0]" : ""}`}
            placeholder="name@example.com"
          />
          {touched.email && errors.email && (
            <p className="text-[11px] text-[#FF4D4F] flex items-center gap-1 mt-1">
              <AlertCircle size={12} className="shrink-0" />
              <span>{errors.email}</span>
            </p>
          )}
        </div>

        {/* 3. Mobile Number */}
        <div>
          <label className="block text-[12px] font-bold text-[#171725] mb-1">
            Mobile number <span className="text-[#FF4D4F]">*</span>
          </label>
          <div className="flex">
            <span className="inline-flex items-center rounded-l-xl border border-r-0 bg-[#F8F9FA] px-3 text-sm font-semibold text-[#171725]">
              +91
            </span>
            <input
              value={form.phone}
              onChange={(e) => handleChange("phone", e.target.value.replace(/\D/g, ""))}
              onBlur={() => handleBlur("phone")}
              inputMode="numeric"
              maxLength={10}
              autoComplete="tel"
              className={`input !rounded-l-none ${touched.phone && errors.phone ? "!border-[#FF4D4F] !bg-[#FFF2F0]" : ""}`}
              placeholder="10-digit mobile"
            />
          </div>
          {touched.phone && errors.phone && (
            <p className="text-[11px] text-[#FF4D4F] flex items-center gap-1 mt-1">
              <AlertCircle size={12} className="shrink-0" />
              <span>{errors.phone}</span>
            </p>
          )}
        </div>

        {/* 4. Password */}
        <div>
          <label className="block text-[12px] font-bold text-[#171725] mb-1">
            Password <span className="text-[#FF4D4F]">*</span>
          </label>
          <div className="relative">
            <input
              value={form.password}
              onChange={(e) => handleChange("password", e.target.value)}
              onBlur={() => handleBlur("password")}
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              className={`input !pr-11 ${touched.password && errors.password ? "!border-[#FF4D4F] !bg-[#FFF2F0]" : ""}`}
              placeholder="Min 8 chars, 1 uppercase, 1 number, 1 special char"
            />
            <button
              type="button"
              tabIndex={-1}
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#696974] hover:text-[#171725] p-1 cursor-pointer"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {touched.password && errors.password && (
            <p className="text-[11px] text-[#FF4D4F] flex items-center gap-1 mt-1">
              <AlertCircle size={12} className="shrink-0" />
              <span>{errors.password}</span>
            </p>
          )}
        </div>

        {/* 5. Confirm Password */}
        <div>
          <label className="block text-[12px] font-bold text-[#171725] mb-1">
            Confirm password <span className="text-[#FF4D4F]">*</span>
          </label>
          <div className="relative">
            <input
              value={form.confirmPassword}
              onChange={(e) => handleChange("confirmPassword", e.target.value)}
              onBlur={() => handleBlur("confirmPassword")}
              type={showConfirm ? "text" : "password"}
              autoComplete="new-password"
              className={`input !pr-11 ${touched.confirmPassword && errors.confirmPassword ? "!border-[#FF4D4F] !bg-[#FFF2F0]" : ""}`}
              placeholder="Re-enter password"
            />
            <button
              type="button"
              tabIndex={-1}
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#696974] hover:text-[#171725] p-1 cursor-pointer"
              aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
            >
              {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {touched.confirmPassword && errors.confirmPassword && (
            <p className="text-[11px] text-[#FF4D4F] flex items-center gap-1 mt-1">
              <AlertCircle size={12} className="shrink-0" />
              <span>{errors.confirmPassword}</span>
            </p>
          )}
        </div>

        {/* 6. Terms Checkbox */}
        <div>
          <label className="flex cursor-pointer items-start gap-2.5 text-[12px] text-[#696974]">
            <input
              type="checkbox"
              checked={form.agree}
              onChange={(e) => handleChange("agree", e.target.checked)}
              onBlur={() => handleBlur("agree")}
              className="mt-0.5 size-4 accent-[#FF6B5A] cursor-pointer"
            />
            <span>
              I agree to the{" "}
              <Link href="/policies/terms-and-conditions" className="font-bold text-[#FF6B5A] underline">
                Terms
              </Link>{" "}
              and{" "}
              <Link href="/policies/privacy-policy" className="font-bold text-[#FF6B5A] underline">
                Privacy Policy
              </Link>.
            </span>
          </label>
          {touched.agree && errors.agree && (
            <p className="text-[11px] text-[#FF4D4F] flex items-center gap-1 mt-1">
              <AlertCircle size={12} className="shrink-0" />
              <span>{errors.agree}</span>
            </p>
          )}
        </div>

        {/* Feedback alert */}
        {feedback && (
          <div
            role={feedback.type === "success" ? "status" : "alert"}
            aria-live="polite"
            className={`rounded-xl border px-3 py-3 text-xs font-semibold ${
              feedback.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            <p>{feedback.message}</p>
            {feedback.code === "EMAIL_ALREADY_REGISTERED" && (
              <p className="mt-2 flex gap-3">
                <Link className="underline font-bold" href="/login">Log in</Link>
                <Link className="underline font-bold" href="/forgot-password">Forgot password?</Link>
              </p>
            )}
          </div>
        )}

        {/* Submit button */}
        <button
          type="submit"
          disabled={busy}
          className="btn btn-primary w-full py-3 text-[14px] font-bold disabled:cursor-wait disabled:opacity-70 transition-transform active:scale-[0.99] cursor-pointer"
        >
          {busy ? (
            <>
              <LoaderCircle size={17} className="animate-spin" />
              Creating account...
            </>
          ) : (
            <>
              <UserPlus size={17} />
              Create account
            </>
          )}
        </button>

        <p className="pt-2 text-center text-[13px] text-[#696974]">
          Already registered?{" "}
          <Link href="/login" className="font-bold text-[#FF6B5A] hover:underline">
            Login here
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
