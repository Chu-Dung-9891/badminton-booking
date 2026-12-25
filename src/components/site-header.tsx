import Link from "next/link";
import { Suspense } from "react";
import { NavLinks } from "./nav-links";
import { UserMenu } from "./user-menu";

export function SiteHeader() {
  return (
    <header className="h-[72px] border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-2 px-4 lg:px-20">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-green-600/30"
          aria-label="Cầu Lông Pro — Trang chủ"
        >
          <span className="grid size-9 place-items-center rounded-[10px] bg-green-600 text-sm font-bold text-white">CL</span>
          <span className="hidden font-bold text-slate-900 sm:inline">Cầu Lông Pro</span>
        </Link>

        <Suspense fallback={<div className="h-10 w-52 rounded-[10px] bg-slate-50" aria-hidden="true" />}>
          <NavLinks />
        </Suspense>

        <Suspense fallback={<div className="h-9 w-24" />}>
          <UserMenu />
        </Suspense>
      </div>
    </header>
  );
}
