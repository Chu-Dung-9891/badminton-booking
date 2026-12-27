"use client";

import { useState } from "react";

// Ô nhập liệu dùng chung cho form đăng nhập/đăng ký.
// Ô mật khẩu (type="password") có thêm nút con mắt để hiện/ẩn nội dung đã gõ.
export function FormField({
  label,
  name,
  type = "text",
  error,
  defaultValue,
  placeholder,
  autoComplete,
  required,
  hint,
}: {
  label: string;
  name: string;
  type?: string;
  error?: string;
  defaultValue?: string;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
  hint?: string;
}) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";
  const describedBy = error ? `${name}-error` : hint ? `${name}-hint` : undefined;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-xs font-semibold text-slate-700">
        {label}
        {required && <span className="text-red-600"> *</span>}
      </label>
      <div className="relative">
        <input
          id={name}
          name={name}
          type={isPassword && visible ? "text" : type}
          defaultValue={defaultValue}
          placeholder={placeholder}
          autoComplete={autoComplete}
          autoCapitalize={isPassword ? "none" : undefined}
          spellCheck={isPassword ? false : undefined}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          // Ẩn con mắt có sẵn của Edge để không bị hiện hai nút
          className={`h-11 w-full rounded-[10px] border bg-white text-sm text-slate-900 placeholder:text-slate-500 transition focus:outline-none focus:ring-2 focus:ring-green-600/30 focus:border-green-600 [&::-ms-reveal]:hidden ${
            isPassword ? "pl-3 pr-11" : "px-3"
          } ${error ? "border-red-600" : "border-slate-300"}`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={`${visible ? "Ẩn" : "Hiện"} ${label.toLowerCase()}`}
            aria-controls={name}
            className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-[10px] text-slate-500 transition hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600/30"
          >
            <svg
              className="size-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
              <circle cx="12" cy="12" r="3" />
              {visible && <path d="M4 4l16 16" />}
            </svg>
          </button>
        )}
      </div>
      {error ? (
        <p id={`${name}-error`} className="text-sm text-red-600">
          {error}
        </p>
      ) : hint ? (
        <p id={`${name}-hint`} className="text-xs text-slate-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
