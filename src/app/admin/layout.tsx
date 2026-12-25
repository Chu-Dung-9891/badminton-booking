import { Suspense } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { requireAdmin } from "@/lib/dal";

function AdminLayoutFallback() {
  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 bg-slate-900" />
      <div className="flex flex-1 flex-col lg:pl-64">
        <div className="h-14 lg:h-[72px] border-b border-slate-200 bg-white" />
        <main className="flex-1 p-4 lg:p-8">
          <p className="text-sm text-slate-500">Đang tải khu vực quản trị…</p>
        </main>
      </div>
    </div>
  );
}

async function AdminAuthGuard({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return <AdminShell adminName={admin.name}>{children}</AdminShell>;
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<AdminLayoutFallback />}>
      <AdminAuthGuard>{children}</AdminAuthGuard>
    </Suspense>
  );
}
