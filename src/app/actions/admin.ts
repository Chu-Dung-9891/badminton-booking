"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export type AdminActionResult = {
  ok: boolean;
  message?: string;
  error?: string;
};

async function getBookingOrError(bookingId: string) {
  if (!bookingId) {
    return { error: "Thiếu mã lượt đặt sân." } as const;
  }
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    select: { id: true, status: true, paymentStatus: true },
  });
  if (!booking) {
    return { error: "Không tìm thấy lượt đặt sân này." } as const;
  }
  return { booking } as const;
}

function revalidateAdminBookingPaths() {
  revalidatePath("/admin/lich-dat");
  revalidatePath("/admin");
}

export async function confirmBooking(bookingId: string): Promise<AdminActionResult> {
  await requireAdmin("/admin/lich-dat");
  const found = await getBookingOrError(bookingId);
  if ("error" in found) return { ok: false, error: found.error };

  if (found.booking.status !== "PENDING") {
    return { ok: false, error: "Chỉ có thể xác nhận lượt đặt đang ở trạng thái Chờ xác nhận." };
  }

  await prisma.booking.update({
    where: { id: bookingId },
    data: { status: "CONFIRMED" },
  });

  revalidateAdminBookingPaths();
  return { ok: true, message: "Đã xác nhận lượt đặt sân." };
}

export async function markBookingPaid(bookingId: string): Promise<AdminActionResult> {
  await requireAdmin("/admin/lich-dat");
  const found = await getBookingOrError(bookingId);
  if ("error" in found) return { ok: false, error: found.error };

  if (found.booking.status === "CANCELLED") {
    return { ok: false, error: "Không thể thu tiền cho lượt đặt đã hủy." };
  }
  if (found.booking.paymentStatus === "PAID") {
    return { ok: false, error: "Lượt đặt này đã được thanh toán trước đó." };
  }

  await prisma.booking.update({
    where: { id: bookingId },
    data: { paymentStatus: "PAID", paidAt: new Date() },
  });

  revalidateAdminBookingPaths();
  return { ok: true, message: "Đã cập nhật trạng thái Đã thanh toán." };
}

export async function completeBooking(bookingId: string): Promise<AdminActionResult> {
  await requireAdmin("/admin/lich-dat");
  const found = await getBookingOrError(bookingId);
  if ("error" in found) return { ok: false, error: found.error };

  if (found.booking.status === "CANCELLED") {
    return { ok: false, error: "Không thể hoàn thành lượt đặt đã hủy." };
  }
  if (found.booking.status === "COMPLETED") {
    return { ok: false, error: "Lượt đặt này đã hoàn thành trước đó." };
  }

  await prisma.booking.update({
    where: { id: bookingId },
    data: { status: "COMPLETED" },
  });

  revalidateAdminBookingPaths();
  return { ok: true, message: "Đã đánh dấu hoàn thành lượt đặt." };
}

export async function cancelBooking(bookingId: string): Promise<AdminActionResult> {
  await requireAdmin("/admin/lich-dat");
  const found = await getBookingOrError(bookingId);
  if ("error" in found) return { ok: false, error: found.error };

  if (found.booking.status === "CANCELLED") {
    return { ok: false, error: "Lượt đặt này đã được hủy trước đó." };
  }
  if (found.booking.status === "COMPLETED") {
    return { ok: false, error: "Không thể hủy lượt đặt đã hoàn thành." };
  }

  await prisma.booking.update({
    where: { id: bookingId },
    data: { status: "CANCELLED" },
  });

  revalidateAdminBookingPaths();
  return { ok: true, message: "Đã hủy lượt đặt sân." };
}
