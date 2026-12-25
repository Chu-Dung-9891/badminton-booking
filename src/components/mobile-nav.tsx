"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { logout } from "@/app/actions/auth";
import { GUEST_NAV_LINKS } from "./nav-links";

type MobileUser = {
  name: string;
  role: "CUSTOMER" | "ADMIN";
} | null;

export function MobileNav({ user }: { user: MobileUser }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? "Đóng menu" : "Mở menu"}
        className="grid size-10 place-items-center rounded-[10px] border border-slate-200 text-slate-700 hover:bg-slate-50"
      >
        {open ? (
          <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        ) : (
          <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        )}
      </button>

      {open && (
        <div className="absolute inset-x-0 top-14 z-50 border-b border-slate-200 bg-white px-4 py-4 shadow-[0_4px_16px_rgba(0,0,0,0.07)]">
          <nav className="flex flex-col gap-1" aria-label="Menu di động">
            {GUEST_NAV_LINKS.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`flex h-11 items-center rounded-[10px] px-3 text-sm transition ${
                    isActive
                      ? "bg-green-50 font-semibold text-green-700"
                      : "font-medium text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-3 border-t border-slate-200 pt-3">
            {user ? (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between px-3 py-1">
                  <div className="flex items-center gap-2.5">
                    <span className="grid size-8 place-items-center rounded-full bg-green-100 text-xs font-semibold text-green-700">
                      {user.name.trim().charAt(0).toUpperCase() || "U"}
                    </span>
                    <span className="text-sm font-semibold text-slate-900">{user.name}</span>
                  </div>
                  {user.role === "ADMIN" && (
                    <Link
                      href="/admin"
                      onClick={() => setOpen(false)}
                      className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700"
                    >
                      Quản lý
                    </Link>
                  )}
                </div>
                <form action={logout}>
                  <button
                    type="submit"
                    className="h-11 w-full rounded-[10px] border border-slate-300 bg-white text-sm font-medium text-slate-900 hover:bg-slate-50"
                  >
                    Đăng xuất
                  </button>
                </form>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <Link
                  href="/dang-nhap"
                  onClick={() => setOpen(false)}
                  className="flex h-11 w-full items-center justify-center rounded-[10px] border border-slate-300 bg-white text-sm font-medium text-slate-900 hover:bg-slate-50"
                >
                  Đăng nhập
                </Link>
                <Link
                  href="/dang-ky"
                  onClick={() => setOpen(false)}
                  className="flex h-11 w-full items-center justify-center rounded-[10px] bg-green-600 text-sm font-medium text-white hover:bg-green-700"
                >
                  Đăng ký
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
