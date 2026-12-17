import type { Metadata } from "next";
import { Suspense } from "react";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = { title: "Đăng ký | Đặt sân cầu lông" };

export default function RegisterPage() {
  return (
    <>
      <h1 className="mb-1 text-2xl font-bold">Tạo tài khoản</h1>
      <p className="mb-6 text-sm text-zinc-600 dark:text-zinc-400">Chỉ mất 1 phút để bắt đầu đặt sân.</p>
      <Suspense>
        <RegisterForm />
      </Suspense>
    </>
  );
}
