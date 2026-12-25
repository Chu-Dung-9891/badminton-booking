"use server";

import { redirect } from "next/navigation";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword } from "@/lib/password";
import { createSession, deleteSession } from "@/lib/session";
import {
  normalizePhone,
  safeNextPath,
  validateRegister,
  type AuthFormState,
  type FieldErrors,
} from "@/lib/auth-validation";

function field(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

async function findDuplicates(phone: string, email: string): Promise<FieldErrors | null> {
  const existing = await prisma.user.findFirst({
    where: { OR: [{ phone }, ...(email ? [{ email }] : [])] },
    select: { phone: true, email: true },
  });
  if (!existing) return null;
  if (existing.phone === phone) return { phone: "Số điện thoại này đã được đăng ký." };
  return { email: "Email này đã được đăng ký." };
}

export async function register(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const input = {
    name: field(formData, "name"),
    phone: normalizePhone(field(formData, "phone")),
    email: field(formData, "email").toLowerCase(),
    password: String(formData.get("password") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
  };
  const values = { name: input.name, phone: input.phone, email: input.email };

  const errors = validateRegister(input);
  if (Object.keys(errors).length > 0) return { errors, values };

  const duplicateErrors = await findDuplicates(input.phone, input.email);
  if (duplicateErrors) return { errors: duplicateErrors, values };

  let user;
  try {
    user = await prisma.user.create({
      data: {
        name: input.name,
        phone: input.phone,
        email: input.email || null,
        passwordHash: await hashPassword(input.password),
        // Đăng ký công khai luôn là khách; tài khoản ADMIN tạo bằng seed hoặc do admin cấp
        role: "CUSTOMER",
      },
      select: { id: true, role: true },
    });
  } catch (e) {
    // Hai người đăng ký cùng lúc cùng SĐT/email: CSDL chặn bằng ràng buộc unique
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      const errors = await findDuplicates(input.phone, input.email);
      return { errors: errors ?? { phone: "Số điện thoại này đã được đăng ký." }, values };
    }
    throw e;
  }

  await createSession({ userId: user.id, role: user.role });
  redirect(safeNextPath(formData.get("next")));
}

export async function login(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const phone = normalizePhone(field(formData, "phone"));
  const password = String(formData.get("password") ?? "");
  const values = { phone };

  if (!phone || !password) {
    return { message: "Vui lòng nhập số điện thoại và mật khẩu.", values };
  }

  const user = await prisma.user.findUnique({
    where: { phone },
    select: { id: true, role: true, passwordHash: true },
  });
  // Cùng một thông báo cho cả "sai SĐT" và "sai mật khẩu" để không lộ SĐT nào đã đăng ký
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return { message: "Số điện thoại hoặc mật khẩu không đúng.", values };
  }

  await createSession({ userId: user.id, role: user.role });
  const fallback = user.role === "ADMIN" ? "/admin" : "/";
  redirect(safeNextPath(formData.get("next"), fallback));
}

export async function logout() {
  await deleteSession();
  redirect("/dang-nhap");
}
