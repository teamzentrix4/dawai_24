"use client";

import { useState } from "react";
import { MapPin, Trash2, AlertCircle } from "lucide-react";
import Breadcrumbs from "@/components/Common/Breadcrumbs";
import { useStore } from "@/lib/store";
import { validateFullName, validatePhone, validateAddress, validateCityState, validatePinCode } from "@/lib/validation";

export default function Addresses() {
  const { addresses, saveAddress, deleteAddress, toast, ready } = useStore();
  const blank = { name: "", phone: "", address: "", city: "", pin: "" };
  const [f, setF] = useState(blank);
  const [err, setErr] = useState({});
  const [touched, setTouched] = useState({});
  const [busy, setBusy] = useState(false);

  const validateField = (field, val) => {
    switch (field) {
      case "name":
        return validateFullName(val).error;
      case "phone":
        return validatePhone(val).error;
      case "address":
        return validateAddress(val, "Street Address").error;
      case "city":
        return validateCityState(val, "City").error;
      case "pin":
        return validatePinCode(val).error;
      default:
        return null;
    }
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErr((prev) => ({ ...prev, [field]: validateField(field, f[field]) }));
  };

  const handleChange = (field, val) => {
    const nextVal = field === "phone" || field === "pin" ? val.replace(/\D/g, "") : val;
    setF((prev) => ({ ...prev, [field]: nextVal }));
    if (touched[field]) {
      setErr((prev) => ({ ...prev, [field]: validateField(field, nextVal) }));
    }
  };

  const add = async (e) => {
    e.preventDefault();
    if (busy) return;

    const v = {
      name: validateField("name", f.name),
      phone: validateField("phone", f.phone),
      address: validateField("address", f.address),
      city: validateField("city", f.city),
      pin: validateField("pin", f.pin),
    };

    setTouched({ name: true, phone: true, address: true, city: true, pin: true });
    setErr(v);

    if (Object.values(v).some(Boolean)) return;

    setBusy(true);
    try {
      const saved = await saveAddress({
        name: f.name.trim(),
        phone: f.phone.trim(),
        address: f.address.trim(),
        city: f.city.trim(),
        pin: f.pin.trim(),
      });
      if (saved) {
        setF(blank);
        setTouched({});
        setErr({});
        toast("Address saved successfully", "success");
      }
    } catch {
      toast("Failed to save address. Please try again.", "error");
    } finally {
      setBusy(false);
    }
  };

  const inp = (k, label, extra = {}) => (
    <div>
      <label htmlFor={`ad-${k}`} className="text-xs sm:text-[13px] font-semibold text-[#171725] block mb-1">
        {label} <span className="text-[#FF4D4F]">*</span>
      </label>
      <input
        id={`ad-${k}`}
        className={`input ${touched[k] && err[k] ? "!border-[#FF4D4F] !bg-[#FFF2F0]" : ""}`}
        value={f[k]}
        onChange={(e) => handleChange(k, e.target.value)}
        onBlur={() => handleBlur(k)}
        {...extra}
      />
      {touched[k] && err[k] && (
        <p className="text-[11px] text-[#FF4D4F] flex items-center gap-1 mt-1">
          <AlertCircle size={12} className="shrink-0" />
          <span>{err[k]}</span>
        </p>
      )}
    </div>
  );

  return (
    <>
      <Breadcrumbs items={[{ label: "My Account", href: "/account" }, { label: "Saved Addresses" }]} />
      <div className="container-x max-w-4xl grid md:grid-cols-2 gap-6 items-start pb-16">
        <div>
          <h1 className="text-2xl font-bold mb-4">Saved addresses</h1>
          {!ready ? (
            <p className="text-slate-500">Loading…</p>
          ) : addresses.length === 0 ? (
            <p className="card p-6 text-sm text-slate-500">No addresses saved yet.</p>
          ) : (
            <ul className="space-y-3">
              {addresses.map((a) => (
                <li key={a.id} className="card p-4 flex gap-3 text-sm">
                  <MapPin className="text-brand-700 shrink-0" size={18} />
                  <div className="flex-1">
                    <b>{a.name}</b> · {a.phone}
                    <br />
                    {a.address}, {a.city} – {a.pin}
                  </div>
                  <button
                    aria-label="Delete address"
                    onClick={async () => {
                      await deleteAddress(a.id);
                      toast("Address removed", "info");
                    }}
                    className="text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 size={16} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <form onSubmit={add} className="card p-5 space-y-3" noValidate>
          <h2 className="font-bold text-lg">Add new address</h2>
          {inp("name", "Full name", { placeholder: "e.g. Rahul Sharma" })}
          {inp("phone", "Mobile number", { inputMode: "numeric", maxLength: 10, placeholder: "10-digit mobile" })}
          {inp("address", "Flat, House no., Building, Street", { placeholder: "House/Flat number, Street name" })}
          <div className="grid grid-cols-2 gap-3">
            {inp("city", "City", { placeholder: "e.g. Mumbai" })}
            {inp("pin", "PIN code", { inputMode: "numeric", maxLength: 6, placeholder: "6-digit PIN" })}
          </div>
          <button type="submit" disabled={busy} className="btn btn-primary w-full disabled:opacity-60 cursor-pointer">
            {busy ? "Saving..." : "Save address"}
          </button>
        </form>
      </div>
    </>
  );
}
