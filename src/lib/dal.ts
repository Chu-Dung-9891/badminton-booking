import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { prisma } from "./prisma";
import { getSession } from "./session";

// Data Access Layer: mọi chỗ cần biết "ai đang đăng nhập" đều đi qua đây.
// Luôn kiểm tra lại trong CSDL, không tin vai trò ghi trong cookie.

export type CurrentUser = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  role: "CUSTOMER" | "ADMIN";
};

/** Người dùng đang đăng nhập, hoặc null nếu chưa đăng nhập. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await getSession();
  if (!session) return null;

  return prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, name: true, phone: true, email: true, role: true },
  });
});

/** Bắt buộc đăng nhập; chưa đăng nhập thì chuyển sang trang đăng nhập. */
export async function requireUser(next?: string): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(next ? `/dang-nhap?next=${encodeURIComponent(next)}` : "/dang-nhap");
  }
  return user;
}

/** Bắt buộc là chủ sân (ADMIN); khách thường bị đưa về trang chủ. */
export async function requireAdmin(next = "/admin"): Promise<CurrentUser> {
  const user = await requireUser(next);
  if (user.role !== "ADMIN") redirect("/?loi=khong-co-quyen");
  return user;
}
