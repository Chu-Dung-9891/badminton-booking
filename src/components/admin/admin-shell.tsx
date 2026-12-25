"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useState } from "react";
import { logout } from "@/app/actions/auth";

const NAV_ITEMS = [
  { href: "/admin", label: "Tổng quan", icon: "overview" },
  { href: "/admin/lich-dat", label: "Lịch đặt sân", icon: "calendar" },
  { href: "/admin/san", label: "Quản lý sân", icon: "court" },
  { href: "/admin/nguoi-dung", label: "Người dùng", icon: "users" },
] as const;

function NavIcon({ type }: { type: (typeof NAV_ITEMS)[number]["icon"] }) {
  switch (type) {
    case "overview":
      return (
        <svg className="size-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case "calendar":
      return (
        <svg className="size-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
      );
    case "court":
      return (
        <svg className="size-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <rect x="2" y="5" width="20" height="14" rx="2" />
          <path d="M12 5v14M2 12h20" />
        </svg>
      );
    case "users":
      return (
        <svg className="size-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
  }
}

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-1 flex-col gap-1 px-3 py-4" aria-label="Menu quản trị">
      {NAV_ITEMS.map((item) => {
        const isActive =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm font-medium transition ${
              isActive
                ? "bg-green-600 text-white"
                : "text-slate-300 hover:bg-slate-800 hover:text-white"
            }`}
          >
            <NavIcon type={item.icon} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarLogo() {
  return (
    <Link href="/admin" className="flex items-center gap-3 px-5 py-5 border-b border-slate-800">
      <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-green-600 text-sm font-bold text-white">
        CL
      </span>
      <span className="text-base font-bold text-white">Cầu Lông Pro</span>
    </Link>
  );
}

export function AdminShell({
  adminName,
  children,
}: {
  adminName: string;
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();

  const initial = adminName.trim().charAt(0).toUpperCase() || "A";

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = searchQuery.trim();
    if (q) {
      router.push(`/admin/nguoi-dung?q=${encodeURIComponent(q)}`);
    } else {
      router.push("/admin/lich-dat");
    }
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar desktop cố định 256px */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 lg:flex-col bg-slate-900 text-slate-300">
        <SidebarLogo />
        <Suspense fallback={<div className="flex-1 p-4" />}>
          <SidebarNav />
        </Suspense>
        <div className="border-t border-slate-800 p-4">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-[10px] px-3 py-2 text-xs font-medium text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <span>← Về trang khách</span>
          </Link>
        </div>
      </aside>

      {/* Ngăn kéo mobile */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-slate-900 text-slate-300 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pr-3">
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-3 px-5 py-4"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-green-600 text-sm font-bold text-white">
                  CL
                </span>
                <span className="text-base font-bold text-white">Cầu Lông Pro</span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Đóng menu"
                className="grid size-9 place-items-center rounded-[10px] text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
            <Suspense fallback={<div className="flex-1 p-4" />}>
              <SidebarNav onNavigate={() => setMobileOpen(false)} />
            </Suspense>
            <div className="border-t border-slate-800 p-4">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-[10px] px-3 py-2 text-xs font-medium text-slate-400 transition hover:bg-slate-800 hover:text-white"
              >
                <span>← Về trang khách</span>
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* Cột nội dung bên phải */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex h-14 lg:h-[72px] items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Mở menu quản trị"
              className="grid size-10 place-items-center rounded-[10px] border border-slate-200 text-slate-700 hover:bg-slate-50 lg:hidden"
            >
              <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <Link href="/admin" className="flex items-center gap-2 lg:hidden">
              <span className="grid size-8 place-items-center rounded-[10px] bg-green-600 text-xs font-bold text-white">
                CL
              </span>
              <span className="text-sm font-bold text-slate-900">Cầu Lông Pro</span>
            </Link>

            <form onSubmit={handleSearch} className="hidden lg:block">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm khách hàng theo tên hoặc SĐT…"
                aria-label="Tìm kiếm nhanh"
                className="h-11 w-[380px] rounded-[10px] border border-slate-200 bg-slate-100 px-3.5 text-sm text-slate-900 placeholder:text-slate-500 transition focus:border-green-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-600/30"
              />
            </form>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-green-100 text-sm font-semibold text-green-700">
                {initial}
              </span>
              <div className="hidden sm:block text-right lg:text-left">
                <p className="text-sm font-semibold leading-tight text-slate-900">{adminName}</p>
                <p className="text-xs text-slate-500">Quản trị viên</p>
              </div>
            </div>
            <form action={logout}>
              <button
                type="submit"
                className="h-10 lg:h-11 rounded-[10px] border border-slate-300 bg-white px-3.5 text-sm font-medium text-slate-900 transition hover:bg-slate-50"
              >
                Đăng xuất
              </button>
            </form>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
