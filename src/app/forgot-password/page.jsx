"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Eye, EyeOff, KeyRound, LoaderCircle, AlertCircle } from "lucide-react";
import AuthShell from "@/components/Forms/AuthShell";
import { validateEmail, validatePassword, validateConfirmPassword } from "@/lib/validation";

async function request(url, body) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json().catch(() => ({}))
    : {};
  if (!response.ok) {
    throw new Error(data.error || "Password reset service is temporarily unavailable. Please try again.");
  }
  return data;
}

export default function ForgotPassword() {
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [otp, setOtp] = useState(Array(6).fill(""));
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [passError, setPassError] = useState("");
  const [confirmError, setConfirmError] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [show, setShow] = useState(false);

  const refs = useRef([]);
  const submitting = useRef(false);

  useEffect(() => {
    if (!cooldown) return;
    const timer = setInterval(() => setCooldown((x) => x - 1), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const send = async () => {
    const eVal = validateEmail(email);
    if (!eVal.isValid) {
      setEmailError(eVal.error);
      return;
    }
    setEmailError("");

    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setError("");

    try {
      const result = await request("/api/auth/password-reset/request", { email: eVal.sanitized });
      setEmail(eVal.sanitized);
      setOtp(Array(6).fill(""));
      setCooldown(result.cooldown || 60);
      setStep("otp");
      window.setTimeout(() => refs.current[0]?.focus(), 0);
    } catch (e) {
      setError(e.message);
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  };

  const verify = async () => {
    const enteredOtp = otp.join("");
    if (enteredOtp.length !== 6 || !/^\d{6}$/.test(enteredOtp)) {
      setError("Please enter the complete 6-digit numeric OTP.");
      return;
    }

    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setError("");

    try {
      await request("/api/auth/password-reset/verify", { email, otp: enteredOtp });
      setStep("password");
    } catch (e) {
      setError(e.message);
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  };

  const reset = async () => {
    const pVal = validatePassword(password, true);
    if (!pVal.isValid) {
      setPassError(pVal.error);
      return;
    }
    setPassError("");

    const cVal = validateConfirmPassword(password, confirm);
    if (!cVal.isValid) {
      setConfirmError(cVal.error);
      return;
    }
    setConfirmError("");

    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setError("");

    try {
      await request("/api/auth/password-reset/reset", {
        email,
        password,
        confirmPassword: confirm,
      });
      setStep("success");
      setTimeout(() => {
        window.location.href = "/login";
      }, 2200);
    } catch (e) {
      setError(e.message);
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  };

  const otpChange = (index, value) => {
    const digits = value.replace(/\D/g, "");
    setError("");
    if (!digits) {
      setOtp((x) => x.map((v, i) => (i === index ? "" : v)));
      return;
    }
    const next = [...otp];
    digits.slice(0, 6 - index).split("").forEach((d, i) => {
      next[index + i] = d;
    });
    setOtp(next);
    refs.current[Math.min(5, index + digits.length)]?.focus();
  };

  const body =
    step === "email" ? (
      <>
        <p className="text-sm text-slate-600">
          Enter your registered email address and we&apos;ll send you a verification code.
        </p>
        <div>
          <label className="block text-xs font-bold mb-1 text-[#171725]">
            Registered email address <span className="text-[#FF4D4F]">*</span>
          </label>
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (emailError) setEmailError(validateEmail(e.target.value).error);
            }}
            onBlur={() => setEmailError(validateEmail(email).error)}
            className={`input ${emailError ? "!border-[#FF4D4F] !bg-[#FFF2F0]" : ""}`}
            placeholder="name@example.com"
          />
          {emailError && (
            <p className="text-[11px] text-[#FF4D4F] flex items-center gap-1 mt-1">
              <AlertCircle size={12} className="shrink-0" />
              <span>{emailError}</span>
            </p>
          )}
        </div>
        <button
          onClick={send}
          disabled={busy}
          className="btn btn-primary w-full cursor-pointer disabled:cursor-not-allowed"
        >
          {busy ? (
            <>
              <LoaderCircle size={17} className="animate-spin" />
              Sending...
            </>
          ) : (
            "Send OTP"
          )}
        </button>
      </>
    ) : step === "otp" ? (
      <>
        <p className="text-sm text-slate-600">
          Enter the 6-digit verification code sent to <b>{email}</b>.
        </p>
        <div className="flex justify-between gap-2">
          {otp.map((value, i) => (
            <input
              key={i}
              ref={(el) => (refs.current[i] = el)}
              inputMode="numeric"
              autoComplete={i === 0 ? "one-time-code" : "off"}
              maxLength={6}
              value={value}
              onChange={(e) => otpChange(i, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Backspace" && !otp[i] && i) refs.current[i - 1]?.focus();
              }}
              className="input h-12 w-11 px-0 text-center text-lg font-bold"
              aria-label={`Digit ${i + 1}`}
            />
          ))}
        </div>
        <button
          onClick={verify}
          disabled={busy || otp.join("").length !== 6}
          className="btn btn-primary w-full cursor-pointer disabled:cursor-not-allowed"
        >
          {busy ? (
            <>
              <LoaderCircle size={17} className="animate-spin" />
              Verifying...
            </>
          ) : (
            "Verify OTP"
          )}
        </button>
        <div className="flex justify-between text-xs font-semibold">
          <button
            onClick={() => {
              setStep("email");
              setOtp(Array(6).fill(""));
              setError("");
            }}
            className="text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            Change email
          </button>
          <button
            onClick={send}
            disabled={cooldown > 0 || busy}
            className="text-[#FF6B5A] disabled:text-slate-400 cursor-pointer"
          >
            {cooldown ? `Resend in ${cooldown}s` : "Resend OTP"}
          </button>
        </div>
      </>
    ) : step === "password" ? (
      <>
        <p className="text-sm text-slate-600">
          Use at least 8 characters including uppercase, lowercase, a number, and a special character.
        </p>

        {/* New Password */}
        <div>
          <label className="block text-xs font-bold text-[#171725] mb-1">
            New password <span className="text-[#FF4D4F]">*</span>
          </label>
          <div className="relative">
            <input
              type={show ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (passError) setPassError(validatePassword(e.target.value, true).error);
              }}
              onBlur={() => setPassError(validatePassword(password, true).error)}
              className={`input !pr-11 ${passError ? "!border-[#FF4D4F] !bg-[#FFF2F0]" : ""}`}
              placeholder="Minimum 8 characters"
            />
            <button
              type="button"
              onClick={() => setShow(!show)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 p-1 cursor-pointer"
              aria-label="Show or hide password"
            >
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {passError && (
            <p className="text-[11px] text-[#FF4D4F] flex items-center gap-1 mt-1">
              <AlertCircle size={12} className="shrink-0" />
              <span>{passError}</span>
            </p>
          )}
        </div>

        {/* Confirm New Password */}
        <div>
          <label className="block text-xs font-bold text-[#171725] mb-1">
            Confirm new password <span className="text-[#FF4D4F]">*</span>
          </label>
          <div className="relative">
            <input
              type={show ? "text" : "password"}
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => {
                setConfirm(e.target.value);
                if (confirmError) setConfirmError(validateConfirmPassword(password, e.target.value).error);
              }}
              onBlur={() => setConfirmError(validateConfirmPassword(password, confirm).error)}
              className={`input !pr-11 ${confirmError ? "!border-[#FF4D4F] !bg-[#FFF2F0]" : ""}`}
              placeholder="Confirm new password"
            />
          </div>
          {confirmError && (
            <p className="text-[11px] text-[#FF4D4F] flex items-center gap-1 mt-1">
              <AlertCircle size={12} className="shrink-0" />
              <span>{confirmError}</span>
            </p>
          )}
        </div>

        <button
          onClick={reset}
          disabled={busy}
          className="btn btn-primary w-full cursor-pointer disabled:cursor-not-allowed"
        >
          {busy ? (
            <>
              <LoaderCircle size={17} className="animate-spin" />
              Resetting...
            </>
          ) : (
            "Reset Password"
          )}
        </button>
      </>
    ) : (
      <div className="space-y-3 text-center">
        <CheckCircle2 className="mx-auto text-emerald-600" size={40} />
        <h2 className="text-lg font-bold">Password reset successful</h2>
        <p className="text-sm text-slate-600">Redirecting you to login…</p>
      </div>
    );

  return (
    <AuthShell
      title="Reset your password"
      subtitle="Securely reset your Dawai24 customer account password."
    >
      <div className="space-y-4">
        {step !== "success" && (
          <span className="grid size-11 place-items-center rounded-2xl bg-[#FFF1EF] text-[#FF6B5A]">
            <KeyRound size={21} />
          </span>
        )}
        {body}
        {error && (
          <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700">
            {error}
          </p>
        )}
        {step === "email" && (
          <Link href="/login" className="block text-center text-sm font-semibold text-[#FF6B5A] hover:underline">
            Back to login
          </Link>
        )}
      </div>
    </AuthShell>
  );
}
