import Link from "next/link";
import { logout } from "@/app/actions/auth";
import { getCurrentUser } from "@/lib/dal";

// Góc phải header: nút Đăng nhập/Đăng ký, hoặc tên người dùng + Đăng xuất.
// Đọc cookie nên phải đặt trong <Suspense>.
export async function UserMenu() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="flex items-center gap-2 text-sm">
        <Link href="/dang-nhap" className="rounded-lg px-3 py-2 font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800">
          Đăng nhập
        </Link>
        <Link href="/dang-ky" className="rounded-lg bg-emerald-600 px-3 py-2 font-medium text-white hover:bg-emerald-700">
          Đăng ký
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 text-sm">
      {user.role === "ADMIN" && (
        <Link href="/admin" className="rounded-lg px-3 py-2 font-medium text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-zinc-800">
          Quản lý
        </Link>
      )}
      <span className="hidden text-zinc-700 sm:inline dark:text-zinc-300">
        Xin chào, <strong>{user.name}</strong>
      </span>
      <form action={logout}>
        <button type="submit" className="rounded-lg border border-zinc-300 px-3 py-2 font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800">
          Đăng xuất
        </button>
      </form>
    </div>
  );
}
