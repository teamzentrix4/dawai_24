"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Eye, EyeOff, KeyRound, LoaderCircle } from "lucide-react";
import AuthShell from "@/components/Forms/AuthShell";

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
  const [step, setStep] = useState("email"), [email, setEmail] = useState(""), [otp, setOtp] = useState(Array(6).fill("")), [token, setToken] = useState(""), [password, setPassword] = useState(""), [confirm, setConfirm] = useState(""), [error, setError] = useState(""), [busy, setBusy] = useState(false), [cooldown, setCooldown] = useState(0), [show, setShow] = useState(false); const refs = useRef([]);
  useEffect(() => { if (!cooldown) return; const timer = setInterval(() => setCooldown(x => x - 1), 1000); return () => clearInterval(timer); }, [cooldown]);
  const send = async () => { const value = email.trim().toLowerCase(); if (!/^\S+@\S+\.\S+$/.test(value)) return setError("Enter a valid registered email address."); setBusy(true); setError(""); try { await request("/api/auth/password-reset/request", { email: value }); setEmail(value); setCooldown(60); setStep("otp"); } catch (e) { setError(e.message); } finally { setBusy(false); } };
  const verify = async () => { setBusy(true); setError(""); try { const result = await request("/api/auth/password-reset/verify", { email, otp: otp.join("") }); setToken(result.resetToken); setStep("password"); } catch (e) { setError(e.message); } finally { setBusy(false); } };
  const reset = async () => { if (password !== confirm) return setError("Passwords do not match."); setBusy(true); setError(""); try { await request("/api/auth/password-reset/reset", { email, resetToken: token, password, confirmPassword: confirm }); setStep("success"); setTimeout(() => { window.location.href = "/login"; }, 2200); } catch (e) { setError(e.message); } finally { setBusy(false); } };
  const otpChange = (index, value) => { const digits = value.replace(/\D/g, ""); if (!digits) { setOtp(x => x.map((v, i) => i === index ? "" : v)); return; } const next = [...otp]; digits.slice(0, 6 - index).split("").forEach((d, i) => { next[index + i] = d; }); setOtp(next); refs.current[Math.min(5, index + digits.length)]?.focus(); };
  const body = step === "email" ? <><p className="text-sm text-slate-600">Enter your registered email address and we&apos;ll send you a verification code.</p><label className="block text-xs font-bold">Registered email address<input type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} className="input mt-1" placeholder="name@example.com" /></label><button onClick={send} disabled={busy} className="btn btn-primary w-full">{busy ? <><LoaderCircle size={17} className="animate-spin"/>Sending...</> : "Send OTP"}</button></> : step === "otp" ? <><p className="text-sm text-slate-600">Enter the 6-digit verification code sent to <b>{email}</b>.</p><div className="flex justify-between gap-2">{otp.map((value, i) => <input key={i} ref={el => refs.current[i] = el} inputMode="numeric" autoComplete={i === 0 ? "one-time-code" : "off"} maxLength={6} value={value} onChange={e => otpChange(i, e.target.value)} onKeyDown={e => { if (e.key === "Backspace" && !otp[i] && i) refs.current[i - 1]?.focus(); }} className="input h-12 w-11 px-0 text-center text-lg font-bold" aria-label={`Digit ${i + 1}`} />)}</div><button onClick={verify} disabled={busy || otp.join("").length !== 6} className="btn btn-primary w-full">{busy ? <><LoaderCircle size={17} className="animate-spin"/>Verifying...</> : "Verify OTP"}</button><div className="flex justify-between text-xs font-semibold"><button onClick={() => { setStep("email"); setOtp(Array(6).fill("")); setError(""); }} className="text-slate-500">Change email</button><button onClick={send} disabled={cooldown > 0 || busy} className="text-[#FF6B5A] disabled:text-slate-400">{cooldown ? `Resend in ${cooldown}s` : "Resend OTP"}</button></div></> : step === "password" ? <><p className="text-sm text-slate-600">Use at least 8 characters including uppercase, lowercase, a number, and a special character.</p><Password label="New password" value={password} setValue={setPassword} show={show} setShow={setShow}/><Password label="Confirm new password" value={confirm} setValue={setConfirm} show={show} setShow={setShow}/><button onClick={reset} disabled={busy} className="btn btn-primary w-full">{busy ? <><LoaderCircle size={17} className="animate-spin"/>Resetting...</> : "Reset Password"}</button></> : <div className="space-y-3 text-center"><CheckCircle2 className="mx-auto text-emerald-600" size={40}/><h2 className="text-lg font-bold">Password reset successful</h2><p className="text-sm text-slate-600">Redirecting you to login…</p></div>;
  return <AuthShell title="Reset your password" subtitle="Securely reset your Dawai24 customer account password."><div className="space-y-4">{step !== "success" && <span className="grid size-11 place-items-center rounded-2xl bg-[#FFF1EF] text-[#FF6B5A]"><KeyRound size={21}/></span>}{body}{error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700">{error}</p>}{step === "email" && <Link href="/login" className="block text-center text-sm font-semibold text-[#FF6B5A]">Back to login</Link>}</div></AuthShell>;
}
function Password({ label, value, setValue, show, setShow }) { return <label className="block text-xs font-bold">{label}<span className="relative mt-1 block"><input type={show ? "text" : "password"} autoComplete="new-password" value={value} onChange={e => setValue(e.target.value)} className="input pr-11"/><button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-3 text-slate-500" aria-label="Show or hide password">{show ? <EyeOff size={18}/> : <Eye size={18}/>}</button></span></label>; }
