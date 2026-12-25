"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export const GUEST_NAV_LINKS = [
  { href: "/", label: "Trang chủ" },
  { href: "/san", label: "Tìm sân" },
  { href: "/lich-su", label: "Lịch sử đặt" },
] as const;

export function NavLinks() {
  const pathname = usePathname();

  return (
    <nav className="hidden lg:flex items-center gap-1" aria-label="Điều hướng chính">
      {GUEST_NAV_LINKS.map((item) => {
        const isActive =
          item.href === "/"
            ? pathname === "/"
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={`whitespace-nowrap rounded-[10px] px-3 py-2 text-sm transition focus:outline-none focus:ring-2 focus:ring-green-600/30 ${
              isActive
                ? "font-semibold text-green-700"
                : "font-medium text-slate-700 hover:bg-slate-50 hover:text-green-700"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
