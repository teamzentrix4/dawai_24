"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, LoaderCircle, LockKeyhole, ShieldCheck, AlertCircle } from "lucide-react";
import AuthShell from "@/components/Forms/AuthShell";
import { validateEmail } from "@/lib/validation";

export default function Login() {
  const submittingRef = useRef(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [touched, setTouched] = useState({ email: false, password: false });
  const [next, setNext] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setNext(params.get("next") || "");
    if (params.get("created")) setMessage("Account created successfully. Please log in.");
  }, []);

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    if (field === "email") {
      setEmailError(validateEmail(email).error);
    } else if (field === "password") {
      setPasswordError(!password ? "Password is required" : "");
    }
  };

  const handleEmailChange = (val) => {
    setEmail(val);
    setError("");
    if (touched.email) {
      setEmailError(validateEmail(val).error);
    }
  };

  const handlePasswordChange = (val) => {
    setPassword(val);
    setError("");
    if (touched.password) {
      setPasswordError(!val ? "Password is required" : "");
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    if (submittingRef.current || busy) return;

    // Validate both fields
    const eErr = validateEmail(email).error;
    const pErr = !password ? "Password is required" : "";

    setTouched({ email: true, password: true });
    setEmailError(eErr);
    setPasswordError(pErr);

    if (eErr || pErr) return;

    submittingRef.current = true;
    setBusy(true);
    setError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Incorrect email or password.");
      
      const destination = data.role === "ADMIN" 
        ? "/admin" 
        : (next.startsWith("/") && !next.startsWith("//") ? next : "/account");
      
      window.location.replace(destination);
      return;
    } catch (err) {
      setError(err.message);
      submittingRef.current = false;
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Welcome Back"
      subtitle="Customers and administrators can securely login from this page."
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        {message && (
          <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
            {message}
          </p>
        )}
        {error && (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
            {error}
          </p>
        )}

        <div className="rounded-xl bg-slate-50 px-3 py-2 text-center text-[11px] text-slate-500">
          <ShieldCheck size={13} className="mr-1 inline text-emerald-600" />
          Use your registered email address to sign in.
        </div>

        {/* Email field */}
        <div>
          <label className="block text-xs font-bold text-[#171725] mb-1">
            Email address <span className="text-[#FF4D4F]">*</span>
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => handleEmailChange(e.target.value)}
            onBlur={() => handleBlur("email")}
            required
            autoComplete="email"
            className={`input ${touched.email && emailError ? "!border-[#FF4D4F] !bg-[#FFF2F0]" : ""}`}
            placeholder="name@example.com"
          />
          {touched.email && emailError && (
            <p className="text-[11px] text-[#FF4D4F] flex items-center gap-1 mt-1">
              <AlertCircle size={12} className="shrink-0" />
              <span>{emailError}</span>
            </p>
          )}
        </div>

        {/* Password field */}
        <div>
          <label className="block text-xs font-bold text-[#171725] mb-1">
            Password <span className="text-[#FF4D4F]">*</span>
          </label>
          <div className="relative">
            <input
              type={show ? "text" : "password"}
              value={password}
              onChange={(e) => handlePasswordChange(e.target.value)}
              onBlur={() => handleBlur("password")}
              required
              autoComplete="current-password"
              className={`input !pr-11 ${touched.password && passwordError ? "!border-[#FF4D4F] !bg-[#FFF2F0]" : ""}`}
              placeholder="Enter your password"
            />
            <button
              type="button"
              tabIndex={-1}
              onClick={() => setShow(!show)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[#171725] p-1 cursor-pointer"
              aria-label={show ? "Hide password" : "Show password"}
            >
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {touched.password && passwordError && (
            <p className="text-[11px] text-[#FF4D4F] flex items-center gap-1 mt-1">
              <AlertCircle size={12} className="shrink-0" />
              <span>{passwordError}</span>
            </p>
          )}
        </div>

        <div className="flex justify-end">
          <Link href="/forgot-password" className="text-xs font-semibold text-[#FF6B5A] hover:underline">
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={busy}
          className="btn btn-primary w-full py-3 text-[14px] font-bold disabled:cursor-wait disabled:opacity-70 transition-transform active:scale-[0.99] cursor-pointer"
        >
          {busy ? (
            <>
              <LoaderCircle size={17} className="animate-spin" />
              Logging in...
            </>
          ) : (
            <>
              <LockKeyhole size={17} />
              Login securely
            </>
          )}
        </button>

        <p className="pt-2 text-center text-[13px] text-[#696974]">
          New customer?{" "}
          <Link href="/signup" className="font-bold text-[#FF6B5A] hover:underline">
            Create account
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
