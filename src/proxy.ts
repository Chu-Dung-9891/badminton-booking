import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, decryptSession } from "@/lib/session-token";

// Kiểm tra nhanh (chỉ đọc cookie, không truy vấn CSDL) trước khi vào trang.
// Kiểm tra chắc chắn vẫn nằm ở src/lib/dal.ts (requireUser/requireAdmin).

const AUTH_PAGES = ["/dang-nhap", "/dang-ky"];

export async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const session = await decryptSession(req.cookies.get(SESSION_COOKIE)?.value);

  // Khu vực admin: chưa đăng nhập → trang đăng nhập; không phải ADMIN → trang chủ
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (!session) {
      const url = new URL("/dang-nhap", req.nextUrl);
      url.searchParams.set("next", pathname + search);
      return NextResponse.redirect(url);
    }
    if (session.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/?loi=khong-co-quyen", req.nextUrl));
    }
  }

  // Đã đăng nhập thì không cần vào lại trang đăng nhập/đăng ký
  if (session && AUTH_PAGES.includes(pathname)) {
    return NextResponse.redirect(new URL(session.role === "ADMIN" ? "/admin" : "/", req.nextUrl));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/dang-nhap", "/dang-ky"],
};
