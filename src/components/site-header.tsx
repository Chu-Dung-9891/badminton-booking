import Link from "next/link";
import { Suspense } from "react";
import { HideOnAdmin } from "./hide-on-admin";
import { NavLinks } from "./nav-links";
import { UserMenu } from "./user-menu";

export function SiteHeader() {
  return (
    <Suspense fallback={null}>
      <HideOnAdmin>
        <header className="relative border-b border-slate-200 bg-white">
          <div className="mx-auto flex h-14 lg:h-[72px] max-w-[1280px] items-center justify-between gap-2 px-4 lg:px-20">
            <Link
              href="/"
              className="flex shrink-0 items-center gap-2.5 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-green-600/30"
              aria-label="Cầu Lông Pro — Trang chủ"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-green-600 text-sm font-bold text-white">
                CL
              </span>
              <span className="text-base font-bold text-slate-900">Cầu Lông Pro</span>
            </Link>

            <Suspense fallback={<div className="hidden lg:block h-10 w-52 rounded-[10px] bg-slate-50" aria-hidden="true" />}>
              <NavLinks />
            </Suspense>

            <Suspense fallback={<div className="h-10 w-10 lg:w-40" />}>
              <UserMenu />
            </Suspense>
          </div>
        </header>
      </HideOnAdmin>
    </Suspense>
  );
}
