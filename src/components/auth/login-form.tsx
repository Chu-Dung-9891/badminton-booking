"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { login } from "@/app/actions/auth";
import { FormField } from "./form-field";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined);
  const next = useSearchParams().get("next") ?? "";

  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <input type="hidden" name="next" value={next} />
      {state?.message && (
        <p role="alert" className="rounded-[10px] bg-red-50 px-3 py-2 text-sm text-red-600">
          {state.message}
        </p>
      )}
      <FormField
        label="Số điện thoại"
        name="phone"
        type="tel"
        autoComplete="tel"
        placeholder="0901234567"
        defaultValue={state?.values?.phone}
        required
      />
      <FormField label="Mật khẩu" name="password" type="password" autoComplete="current-password" required />
      <button
        type="submit"
        disabled={pending}
        className="h-11 rounded-[10px] bg-green-600 font-medium text-sm text-white transition hover:bg-green-700 disabled:opacity-50"
      >
        {pending ? "Đang đăng nhập…" : "Đăng nhập"}
      </button>
      <p className="text-center text-sm text-slate-500">
        Chưa có tài khoản?{" "}
        <Link
          href={next ? `/dang-ky?next=${encodeURIComponent(next)}` : "/dang-ky"}
          className="font-medium text-green-700 hover:underline"
        >
          Đăng ký
        </Link>
      </p>
    </form>
  );
}
