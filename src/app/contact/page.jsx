"use client";

import { useState } from "react";
import { Mail, MapPin, Phone, MessageSquare, Clock, ShieldCheck, CheckCircle2, AlertCircle } from "lucide-react";
import Breadcrumbs from "@/components/Common/Breadcrumbs";
import { useStore } from "@/lib/store";
import { validateFullName, validateEmail, validatePhone, validateMessage } from "@/lib/validation";

export default function Contact() {
  const { toast } = useStore();
  const [f, setF] = useState({ name: "", email: "", phone: "", message: "" });
  const [err, setErr] = useState({});
  const [touched, setTouched] = useState({});
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const validateField = (field, val) => {
    switch (field) {
      case "name":
        return validateFullName(val).error;
      case "email":
        return validateEmail(val).error;
      case "phone":
        return val && val.trim() ? validatePhone(val).error : null;
      case "message":
        return validateMessage(val, 10, 2000, "Inquiry message").error;
      default:
        return null;
    }
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErr((prev) => ({ ...prev, [field]: validateField(field, f[field]) }));
  };

  const handleChange = (field, val) => {
    setF((prev) => ({ ...prev, [field]: val }));
    if (touched[field]) {
      setErr((prev) => ({ ...prev, [field]: validateField(field, val) }));
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;

    const v = {
      name: validateField("name", f.name),
      email: validateField("email", f.email),
      phone: validateField("phone", f.phone),
      message: validateField("message", f.message),
    };

    setTouched({ name: true, email: true, phone: true, message: true });
    setErr(v);

    if (Object.values(v).some(Boolean)) return;

    setBusy(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(f)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Message could not be submitted");
      setSent(true);
      toast("Thank you! Your message has been received.", "success");
    } catch (error) {
      toast(error.message, "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Breadcrumbs items={[{ label: "Contact Us" }]} />
      <div className="container-x max-w-4xl pb-16 space-y-8">
        
        <div>
          <h1 className="text-3xl font-black text-[#171725] tracking-tight">Contact Us</h1>
          <p className="text-[14px] text-[#696974] mt-1">
            Have questions about substitute medicines, order delivery, or prescriptions? We&apos;re here to help.
          </p>
        </div>

        <div className="grid md:grid-cols-[1fr_360px] gap-8 items-start">
          
          {/* Contact Form Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#ECEEF2] shadow-xs">
            {sent ? (
              <div className="text-center py-8 space-y-3">
                <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 size={32} />
                </div>
                <h3 className="font-extrabold text-xl text-[#171725]">Message Received</h3>
                <p className="text-[14px] text-[#696974] max-w-sm mx-auto">
                  Thank you, <b>{f.name}</b>. A member of our support team will get in touch with you at <b>{f.email}</b>.
                </p>
                <button
                  onClick={() => {
                    setSent(false);
                    setF({ name: "", email: "", phone: "", message: "" });
                  }}
                  className="btn btn-outline text-[13px] mt-2"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-4" noValidate>
                <div>
                  <label htmlFor="cn" className="text-[12px] font-bold text-[#171725] block mb-1">
                    Your Full Name <span className="text-[#FF4D4F]">*</span>
                  </label>
                  <input
                    id="cn"
                    className={`input ${touched.name && err.name ? "!border-[#FF4D4F] !bg-[#FFF2F0]" : ""}`}
                    placeholder="e.g. Vikram Malhotra"
                    value={f.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    onBlur={() => handleBlur("name")}
                  />
                  {touched.name && err.name && (
                    <p className="text-[11px] text-[#FF4D4F] flex items-center gap-1 mt-1">
                      <AlertCircle size={12} className="shrink-0" />
                      <span>{err.name}</span>
                    </p>
                  )}
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="ce" className="text-[12px] font-bold text-[#171725] block mb-1">
                      Email Address <span className="text-[#FF4D4F]">*</span>
                    </label>
                    <input
                      id="ce"
                      type="email"
                      className={`input ${touched.email && err.email ? "!border-[#FF4D4F] !bg-[#FFF2F0]" : ""}`}
                      placeholder="vikram@example.com"
                      value={f.email}
                      onChange={(e) => handleChange("email", e.target.value)}
                      onBlur={() => handleBlur("email")}
                    />
                    {touched.email && err.email && (
                      <p className="text-[11px] text-[#FF4D4F] flex items-center gap-1 mt-1">
                        <AlertCircle size={12} className="shrink-0" />
                        <span>{err.email}</span>
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="cp" className="text-[12px] font-bold text-[#171725] block mb-1">
                      Mobile Number (Optional)
                    </label>
                    <input
                      id="cp"
                      className={`input ${touched.phone && err.phone ? "!border-[#FF4D4F] !bg-[#FFF2F0]" : ""}`}
                      placeholder="10-digit mobile"
                      maxLength={10}
                      value={f.phone}
                      onChange={(e) => handleChange("phone", e.target.value.replace(/\D/g, ""))}
                      onBlur={() => handleBlur("phone")}
                    />
                    {touched.phone && err.phone && (
                      <p className="text-[11px] text-[#FF4D4F] flex items-center gap-1 mt-1">
                        <AlertCircle size={12} className="shrink-0" />
                        <span>{err.phone}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="cm" className="text-[12px] font-bold text-[#171725] block mb-1">
                    How can we help? <span className="text-[#FF4D4F]">*</span>
                  </label>
                  <textarea
                    id="cm"
                    rows={4}
                    className={`input ${touched.message && err.message ? "!border-[#FF4D4F] !bg-[#FFF2F0]" : ""}`}
                    placeholder="Ask about active salts, order tracking, prescription verification..."
                    value={f.message}
                    onChange={(e) => handleChange("message", e.target.value)}
                    onBlur={() => handleBlur("message")}
                  />
                  {touched.message && err.message && (
                    <p className="text-[11px] text-[#FF4D4F] flex items-center gap-1 mt-1">
                      <AlertCircle size={12} className="shrink-0" />
                      <span>{err.message}</span>
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="btn btn-primary w-full py-3 text-[14px] font-bold tracking-wide disabled:opacity-60 cursor-pointer"
                >
                  {busy ? "Submitting..." : "Submit Inquiry"}
                </button>
              </form>
            )}
          </div>

          {/* Contact Details Card */}
          <aside className="space-y-4">
            <div className="bg-white rounded-3xl p-6 border border-[#ECEEF2] shadow-xs space-y-5 text-[13px]">
              <h2 className="font-extrabold text-[15px] text-[#171725] border-b border-[#F0F2F5] pb-2.5">
                Davai24 Headquarters
              </h2>
              
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-[#FFF1EF] text-[#FF6B5A] flex items-center justify-center shrink-0">
                    <MapPin size={16} />
                  </div>
                  <div>
                    <p className="font-bold text-[#171725]">Registered Office</p>
                    <p className="text-[#696974] mt-0.5 leading-snug">
                      A-11, Amity Rd, A Block, C Block, Sector 125, Noida, Uttar Pradesh 201313
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                    <Phone size={16} />
                  </div>
                  <div>
                    <p className="font-bold text-[#171725]">Customer Support Helpline</p>
                    <p className="text-[#696974] mt-0.5">+91 96069 73757</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <Mail size={16} />
                  </div>
                  <div>
                    <p className="font-bold text-[#171725]">Email Inquiries</p>
                    <p className="text-[#696974] mt-0.5">care@davai24.in</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                    <Clock size={16} />
                  </div>
                  <div>
                    <p className="font-bold text-[#171725]">Working Hours</p>
                    <p className="text-[#696974] mt-0.5">Monday to Sunday: 8:00 AM – 10:00 PM IST</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-[#FAFBFD] rounded-3xl p-5 border border-[#ECEEF2] text-[12px] text-[#696974] flex items-center gap-3">
              <ShieldCheck size={20} className="text-emerald-600 shrink-0" />
              <span>All medical and substitute medicine queries are answered under pharmacist guidance.</span>
            </div>
          </aside>

        </div>
      </div>
    </>
  );
}
