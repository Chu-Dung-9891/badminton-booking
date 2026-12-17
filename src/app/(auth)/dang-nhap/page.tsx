import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = { title: "Đăng nhập | Đặt sân cầu lông" };

export default function LoginPage() {
  return (
    <>
      <h1 className="mb-1 text-2xl font-bold">Đăng nhập</h1>
      <p className="mb-6 text-sm text-zinc-600 dark:text-zinc-400">Đăng nhập để đặt sân và xem lịch đã đặt.</p>
      <Suspense>
        <LoginForm />
      </Suspense>
    </>
  );
}
