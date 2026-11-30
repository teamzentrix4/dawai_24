"use client";

import React, { useState } from "react";
import { AlertCircle, CheckCircle2, Eye, EyeOff } from "lucide-react";

/**
 * Validated Input Component with real-time feedback, onBlur validation,
 * red borders on invalid state, green indicators, and helper error text.
 */
export function FormField({
  label,
  name,
  type = "text",
  value,
  onChange,
  onBlur,
  error,
  isValid,
  placeholder,
  required = false,
  disabled = false,
  maxLength,
  autoComplete,
  className = "",
  inputClassName = "",
  hint = "",
  icon = null,
  showSuccess = false,
  ...props
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const inputType = isPassword ? (showPassword ? "text" : "password") : type;

  const hasError = Boolean(error);
  const isSuccessful = showSuccess && isValid && !hasError && value;

  return (
    <div className={`w-full flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label htmlFor={name} className="flex items-center justify-between text-xs sm:text-[13px] font-semibold text-[#171725]">
          <span>
            {label} {required && <span className="text-[#FF4D4F]">*</span>}
          </span>
          {maxLength && (
            <span className="text-[11px] text-[#92929D] font-normal">
              {String(value || "").length}/{maxLength}
            </span>
          )}
        </label>
      )}

      <div className="relative flex items-center w-full">
        {icon && (
          <div className="absolute left-3.5 pointer-events-none text-[#92929D]">
            {icon}
          </div>
        )}

        <input
          id={name}
          name={name}
          type={inputType}
          value={value ?? ""}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          disabled={disabled}
          maxLength={maxLength}
          autoComplete={autoComplete}
          aria-invalid={hasError}
          aria-describedby={hasError ? `${name}-error` : undefined}
          className={`w-full rounded-xl border text-xs sm:text-sm text-[#171725] outline-none transition-all duration-200 placeholder:text-[#92929D] ${
            icon ? "pl-10" : "pl-3.5 sm:pl-4"
          } ${
            isPassword || isSuccessful || hasError ? "pr-10 sm:pr-11" : "pr-3.5 sm:pr-4"
          } ${
            hasError
              ? "border-[#FF4D4F] bg-[#FFF2F0] focus:border-[#FF4D4F] focus:ring-2 focus:ring-[#FF4D4F]/20"
              : isSuccessful
              ? "border-[#52C41A] bg-[#F6FFED] focus:border-[#52C41A] focus:ring-2 focus:ring-[#52C41A]/20"
              : "border-[#E2E8F0] bg-white hover:border-[#CBD5E1] focus:border-[#FF6B5A] focus:ring-2 focus:ring-[#FF6B5A]/20"
          } py-2.5 sm:py-3 ${disabled ? "bg-slate-100 cursor-not-allowed opacity-60" : ""} ${inputClassName}`}
          {...props}
        />

        {/* Right Action Icons: Show/Hide Password or Status Icons */}
        <div className="absolute right-3 flex items-center gap-1.5">
          {isPassword && (
            <button
              type="button"
              tabIndex={-1}
              onClick={() => setShowPassword(!showPassword)}
              className="text-[#92929D] hover:text-[#171725] p-1 transition-colors cursor-pointer"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          )}

          {!isPassword && hasError && (
            <div className="text-[#FF4D4F] pointer-events-none">
              <AlertCircle size={16} />
            </div>
          )}

          {!isPassword && isSuccessful && (
            <div className="text-[#52C41A] pointer-events-none">
              <CheckCircle2 size={16} />
            </div>
          )}
        </div>
      </div>

      {/* Error Message */}
      {hasError ? (
        <p id={`${name}-error`} className="text-[11px] sm:text-xs text-[#FF4D4F] flex items-center gap-1 mt-0.5 animate-in fade-in duration-150">
          <AlertCircle size={12} className="shrink-0" />
          <span>{error}</span>
        </p>
      ) : hint ? (
        <p className="text-[11px] text-[#92929D] mt-0.5">{hint}</p>
      ) : null}
    </div>
  );
}

/**
 * Validated Textarea Component
 */
export function FormTextarea({
  label,
  name,
  value,
  onChange,
  onBlur,
  error,
  placeholder,
  required = false,
  disabled = false,
  rows = 4,
  maxLength,
  className = "",
  hint = "",
  ...props
}) {
  const hasError = Boolean(error);

  return (
    <div className={`w-full flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label htmlFor={name} className="flex items-center justify-between text-xs sm:text-[13px] font-semibold text-[#171725]">
          <span>
            {label} {required && <span className="text-[#FF4D4F]">*</span>}
          </span>
          {maxLength && (
            <span className="text-[11px] text-[#92929D] font-normal">
              {String(value || "").length}/{maxLength}
            </span>
          )}
        </label>
      )}

      <textarea
        id={name}
        name={name}
        rows={rows}
        value={value ?? ""}
        onChange={onChange}
        onBlur={onBlur}
        placeholder={placeholder}
        disabled={disabled}
        maxLength={maxLength}
        aria-invalid={hasError}
        className={`w-full rounded-xl border text-xs sm:text-sm text-[#171725] outline-none transition-all duration-200 placeholder:text-[#92929D] px-3.5 sm:px-4 py-2.5 sm:py-3 resize-y ${
          hasError
            ? "border-[#FF4D4F] bg-[#FFF2F0] focus:border-[#FF4D4F] focus:ring-2 focus:ring-[#FF4D4F]/20"
            : "border-[#E2E8F0] bg-white hover:border-[#CBD5E1] focus:border-[#FF6B5A] focus:ring-2 focus:ring-[#FF6B5A]/20"
        } ${disabled ? "bg-slate-100 cursor-not-allowed opacity-60" : ""}`}
        {...props}
      />

      {hasError ? (
        <p className="text-[11px] sm:text-xs text-[#FF4D4F] flex items-center gap-1 mt-0.5">
          <AlertCircle size={12} className="shrink-0" />
          <span>{error}</span>
        </p>
      ) : hint ? (
        <p className="text-[11px] text-[#92929D] mt-0.5">{hint}</p>
      ) : null}
    </div>
  );
}
