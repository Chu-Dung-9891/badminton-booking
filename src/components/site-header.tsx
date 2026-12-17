import Link from "next/link";
import { Suspense } from "react";
import { UserMenu } from "./user-menu";

export function SiteHeader() {
  return (
    <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="text-lg font-bold text-emerald-700 dark:text-emerald-400">
          🏸 Đặt sân cầu lông
        </Link>
        <Suspense fallback={<div className="h-9 w-40" />}>
          <UserMenu />
        </Suspense>
      </div>
    </header>
  );
}
