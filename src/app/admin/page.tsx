import type { Metadata } from "next";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/dal";

export const metadata: Metadata = { title: "Quản lý | Đặt sân cầu lông" };

// Trang tạm cho khu vực admin để kiểm tra phân quyền.
// Dashboard thật làm ở nhánh feature/admin-dashboard và sẽ thay nội dung trang này.
export default function AdminPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10">
      <Suspense fallback={<p>Đang kiểm tra quyền…</p>}>
        <AdminWelcome />
      </Suspense>
    </main>
  );
}

async function AdminWelcome() {
  const admin = await requireAdmin();
  return (
    <div>
      <h1 className="text-2xl font-bold">Khu vực quản lý</h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">
        Xin chào {admin.name}. Chỉ tài khoản chủ sân (ADMIN) mới vào được trang này.
      </p>
    </div>
  );
}
