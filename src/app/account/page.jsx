"use client";

import { useEffect, useState } from "react";
import { LoaderCircle, ShieldCheck, AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { validateFullName, validateEmail } from "@/lib/validation";

export default function Account() {
  const router = useRouter();
  const { user, ready, login, toast } = useStore();
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (ready && !user) router.replace("/login?next=/account");
  }, [ready, user, router]);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
      });
    }
  }, [user]);

  if (!ready || !user) return null;

  const validateField = (field, val) => {
    switch (field) {
      case "name":
        return validateFullName(val).error;
      case "email":
        return val && val.trim() ? validateEmail(val).error : null;
      default:
        return null;
    }
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors((prev) => ({ ...prev, [field]: validateField(field, form[field]) }));
  };

  const change = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    if (touched[key]) {
      setErrors((current) => ({ ...current, [key]: validateField(key, value) }));
    }
  };

  const save = async (event) => {
    event.preventDefault();
    if (saving) return;

    const nextErrors = {
      name: validateField("name", form.name),
      email: validateField("email", form.email),
    };

    setTouched({ name: true, email: true });
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    setSaving(true);
    try {
      const response = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.name.trim(), email: form.email.trim() }),
      });
      const data = await response.json();
      if (!response.ok) return toast(data.error || "Profile could not be updated", "error");
      login(data);
      toast("Your details were saved successfully", "success");
    } catch {
      toast("Failed to update profile", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="max-w-[760px] pb-16">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[.15em] text-[#FF6B5A]">Account details</p>
        <h2 className="mt-2 text-3xl font-black tracking-tight text-[#171725]">Fill Details</h2>
        <p className="mt-2 text-sm text-slate-500">Keep your profile details current for deliveries and orders.</p>
      </div>

      <form onSubmit={save} noValidate className="space-y-5">
        <div>
          <label className="block text-sm font-bold text-[#171725] mb-1.5">
            Full Name <span className="text-[#FF4D4F]">*</span>
          </label>
          <input
            value={form.name}
            onChange={(e) => change("name", e.target.value)}
            onBlur={() => handleBlur("name")}
            maxLength={50}
            className={`input h-12 ${touched.name && errors.name ? "!border-[#FF4D4F] !bg-[#FFF2F0]" : ""}`}
            placeholder="Your full name"
          />
          {touched.name && errors.name && (
            <p className="text-[11px] text-[#FF4D4F] flex items-center gap-1 mt-1">
              <AlertCircle size={12} className="shrink-0" />
              <span>{errors.name}</span>
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-bold text-[#171725] mb-1.5">
            Email ID
          </label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => change("email", e.target.value)}
            onBlur={() => handleBlur("email")}
            maxLength={254}
            className={`input h-12 ${touched.email && errors.email ? "!border-[#FF4D4F] !bg-[#FFF2F0]" : ""}`}
            placeholder="name@example.com"
          />
          {touched.email && errors.email && (
            <p className="text-[11px] text-[#FF4D4F] flex items-center gap-1 mt-1">
              <AlertCircle size={12} className="shrink-0" />
              <span>{errors.email}</span>
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-bold text-[#171725] mb-1.5">Primary mobile number</label>
          <input disabled value={`+91 ${form.phone}`} className="input h-12 cursor-not-allowed bg-slate-50 text-slate-500" />
          <span className="mt-1.5 flex items-center gap-1 text-xs font-medium text-emerald-700">
            <ShieldCheck size={14} /> Verified mobile number
          </span>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="btn btn-primary rounded-lg px-6 py-3 disabled:cursor-wait disabled:opacity-70 cursor-pointer"
          >
            {saving ? (
              <>
                <LoaderCircle size={16} className="animate-spin" />
                Saving details...
              </>
            ) : (
              "Save Details"
            )}
          </button>
        </div>
      </form>
    </section>
  );
}
