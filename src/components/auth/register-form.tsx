"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { register } from "@/app/actions/auth";
import { FormField } from "./form-field";

export function RegisterForm() {
  const [state, action, pending] = useActionState(register, undefined);
  const next = useSearchParams().get("next") ?? "";
  const errors = state?.errors ?? {};
  const values = state?.values ?? {};

  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <input type="hidden" name="next" value={next} />
      {state?.message && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {state.message}
        </p>
      )}
      <FormField label="Họ tên" name="name" autoComplete="name" placeholder="Nguyễn Văn A" defaultValue={values.name} error={errors.name} required />
      <FormField
        label="Số điện thoại"
        name="phone"
        type="tel"
        autoComplete="tel"
        placeholder="0901234567"
        defaultValue={values.phone}
        error={errors.phone}
        hint="Dùng để đăng nhập và để chủ sân liên hệ."
        required
      />
      <FormField label="Email" name="email" type="email" autoComplete="email" placeholder="ban@email.com" defaultValue={values.email} error={errors.email} hint="Không bắt buộc." />
      <FormField
        label="Mật khẩu"
        name="password"
        type="password"
        autoComplete="new-password"
        error={errors.password}
        hint="Ít nhất 8 ký tự, có cả chữ và số."
        required
      />
      <FormField label="Nhập lại mật khẩu" name="confirmPassword" type="password" autoComplete="new-password" error={errors.confirmPassword} required />
      <button
        type="submit"
        disabled={pending}
        className="h-11 rounded-lg bg-emerald-600 font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
      >
        {pending ? "Đang tạo tài khoản…" : "Đăng ký"}
      </button>
      <p className="text-center text-sm text-zinc-600 dark:text-zinc-400">
        Đã có tài khoản?{" "}
        <Link
          href={next ? `/dang-nhap?next=${encodeURIComponent(next)}` : "/dang-nhap"}
          className="font-medium text-emerald-600 hover:underline"
        >
          Đăng nhập
        </Link>
      </p>
    </form>
  );
}
