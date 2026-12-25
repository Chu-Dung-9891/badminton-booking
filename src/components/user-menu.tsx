import Link from "next/link";
import { Suspense } from "react";
import { logout } from "@/app/actions/auth";
import { getCurrentUser } from "@/lib/dal";
import { MobileNav } from "./mobile-nav";

// Góc phải header: nút Đăng nhập/Đăng ký, hoặc tên người dùng + Đăng xuất.
// Đọc cookie nên phải đặt trong <Suspense>.
export async function UserMenu() {
  const user = await getCurrentUser();

  return (
    <>
      <div className="hidden lg:flex shrink-0 items-center gap-3 text-sm">
        {!user ? (
          <>
            <Link
              href="/dang-nhap"
              className="inline-flex h-11 items-center rounded-[10px] px-4 font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-green-600/30"
            >
              Đăng nhập
            </Link>
            <Link
              href="/dang-ky"
              className="inline-flex h-11 items-center rounded-[10px] bg-green-600 px-5 font-medium text-white transition hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-600/30"
            >
              Đăng ký
            </Link>
          </>
        ) : (
          <>
            {user.role === "ADMIN" && (
              <Link
                href="/admin"
                className="inline-flex h-11 items-center rounded-[10px] px-4 font-medium text-green-700 transition hover:bg-green-50 focus:outline-none focus:ring-2 focus:ring-green-600/30"
              >
                Quản lý
              </Link>
            )}
            <div className="flex items-center gap-2.5">
              <span
                className="grid size-9 place-items-center rounded-full bg-green-100 text-sm font-semibold text-green-700"
                aria-hidden="true"
              >
                {user.name.trim().charAt(0).toUpperCase() || "U"}
              </span>
              <span className="font-medium text-slate-900">{user.name}</span>
            </div>
            <form action={logout}>
              <button
                type="submit"
                className="inline-flex h-11 items-center rounded-[10px] border border-slate-300 bg-white px-4 font-medium text-slate-900 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-green-600/30"
              >
                Đăng xuất
              </button>
            </form>
          </>
        )}
      </div>

      <Suspense fallback={<div className="size-10 lg:hidden" />}>
        <MobileNav user={user ? { name: user.name, role: user.role } : null} />
      </Suspense>
    </>
  );
}
