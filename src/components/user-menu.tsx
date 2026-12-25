import Link from "next/link";
import { logout } from "@/app/actions/auth";
import { getCurrentUser } from "@/lib/dal";

// Góc phải header: nút Đăng nhập/Đăng ký, hoặc tên người dùng + Đăng xuất.
// Đọc cookie nên phải đặt trong <Suspense>.
export async function UserMenu() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <Link
          href="/dang-nhap"
          className="inline-flex h-10 items-center rounded-[10px] px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-green-600/30"
        >
          Đăng nhập
        </Link>
        <Link
          href="/dang-ky"
          className="inline-flex h-10 items-center rounded-[10px] bg-green-600 px-3.5 text-sm font-medium text-white transition hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-600/30 sm:px-4"
        >
          Đăng ký
        </Link>
      </div>
    );
  }

  return (
    <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
      {user.role === "ADMIN" && (
        <Link
          href="/admin"
          className="inline-flex h-10 items-center rounded-[10px] px-2.5 text-sm font-medium text-green-700 transition hover:bg-green-50 focus:outline-none focus:ring-2 focus:ring-green-600/30 sm:px-3"
        >
          Quản lý
        </Link>
      )}
      <span className="hidden items-center gap-2 text-sm text-slate-700 sm:flex">
        <span
          className="grid size-9 place-items-center rounded-full bg-green-100 text-sm font-semibold text-green-700"
          aria-hidden="true"
        >
          {user.name.trim().charAt(0).toUpperCase()}
        </span>
        <span>
          Xin chào, <strong className="font-semibold text-slate-900">{user.name}</strong>
        </span>
      </span>
      <form action={logout}>
        <button
          type="submit"
          className="inline-flex h-10 items-center rounded-[10px] border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-green-600/30 sm:px-4"
        >
          Đăng xuất
        </button>
      </form>
    </div>
  );
}
