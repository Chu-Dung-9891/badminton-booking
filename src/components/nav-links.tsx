"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Trang chủ" },
  { href: "/san", label: "Tìm sân" },
  { href: "/lich-su", label: "Lịch sử đặt" },
];

export function NavLinks() {
  const pathname = usePathname();

  return (
    <nav aria-label="Điều hướng chính" className="flex items-center gap-0.5 sm:gap-1">
      {LINKS.map((link) => {
        const active =
          link.href === "/" ? pathname === "/" : pathname === link.href || pathname.startsWith(`${link.href}/`);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`whitespace-nowrap rounded-[10px] px-2 py-2 text-[13px] transition focus:outline-none focus:ring-2 focus:ring-green-600/30 sm:px-3 sm:text-sm ${
              active ? "font-semibold text-green-700" : "font-medium text-slate-700 hover:bg-slate-50 hover:text-green-700"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
