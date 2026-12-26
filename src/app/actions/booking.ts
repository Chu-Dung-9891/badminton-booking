"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import {
  addDaysToDateString,
  buildHourlySlots,
  calcPrice,
  getTodayDateStringVN,
  isAlignedToSlots,
  isValidDateString,
  MAX_DAYS_AHEAD,
  vnDateTime,
} from "@/lib/booking";
import { requireUser } from "@/lib/dal";
import { notifyNewBooking } from "@/lib/notify";
import { prisma } from "@/lib/prisma";

export type CreateBookingState = { error?: string } | undefined;

const MAX_BOOKING_HOURS = 4;
const MAX_NOTE_LENGTH = 300;
const MINUTES_PER_DAY = 24 * 60;

function readString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function parseMinute(formData: FormData, key: string): number | null {
  const raw = readString(formData, key);
  if (!raw || !/^\d+$/.test(raw)) return null;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 0 || value > MINUTES_PER_DAY) {
    return null;
  }
  return value;
}

/**
 * Tạo lượt đặt sân mới với khoá giao dịch theo sân (`pg_advisory_xact_lock`)
 * để chống hai người đặt trùng khung giờ khi bấm cùng lúc.
 */
export async function createBooking(
  _prevState: CreateBookingState,
  formData: FormData,
): Promise<CreateBookingState> {
  const courtId = readString(formData, "courtId");
  const dateStr = readString(formData, "date");
  const returnPath =
    courtId && isValidDateString(dateStr) ? `/san/${courtId}?ngay=${dateStr}` : "/san";

  const user = await requireUser(returnPath);

  if (!courtId) {
    return { error: "Thiếu thông tin sân cần đặt." };
  }
  if (!isValidDateString(dateStr)) {
    return { error: "Ngày đặt sân không hợp lệ." };
  }

  const startMinute = parseMinute(formData, "startMinute");
  const endMinute = parseMinute(formData, "endMinute");
  if (startMinute === null || endMinute === null || endMinute <= startMinute) {
    return { error: "Khung giờ đặt không hợp lệ." };
  }

  const durationHours = (endMinute - startMinute) / 60;
  if (!Number.isInteger(durationHours) || durationHours > MAX_BOOKING_HOURS) {
    return { error: `Mỗi lượt đặt phải từ 1 đến ${MAX_BOOKING_HOURS} giờ liên tiếp.` };
  }

  const now = new Date();
  const today = getTodayDateStringVN(now);
  const maxDate = addDaysToDateString(today, MAX_DAYS_AHEAD);
  if (dateStr > maxDate) {
    return { error: `Chỉ được đặt trước tối đa ${MAX_DAYS_AHEAD} ngày.` };
  }

  const startTime = vnDateTime(dateStr, startMinute);
  const endTime = vnDateTime(dateStr, endMinute);
  if (startTime.getTime() <= now.getTime()) {
    return { error: "Không thể đặt khung giờ đã qua." };
  }

  const note = readString(formData, "note");
  if (note.length > MAX_NOTE_LENGTH) {
    return { error: `Ghi chú tối đa ${MAX_NOTE_LENGTH} ký tự.` };
  }

  const txResult = await prisma.$transaction(async (tx) => {
    // Khoá giao dịch theo sân: các yêu cầu đồng thời cùng sân sẽ xếp hàng tuần tự cho đến khi COMMIT/ROLLBACK
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${courtId}))`;

    const court = await tx.court.findUnique({
      where: { id: courtId },
      include: { prices: true },
    });
    if (!court) {
      return { ok: false as const, error: "Không tìm thấy sân." };
    }
    if (!court.isActive) {
      return { ok: false as const, error: "Sân hiện đang tạm bảo trì, vui lòng chọn sân khác." };
    }

    // Luôn tính lại giá ở server, không tin giá gửi từ trình duyệt
    const priceResult = calcPrice(court.prices, startTime, endTime);
    if (!priceResult.ok) {
      return { ok: false as const, error: priceResult.error };
    }

    if (!isAlignedToSlots(buildHourlySlots(court.prices, dateStr), startMinute, endMinute)) {
      return { ok: false as const, error: "Khung giờ đặt không hợp lệ." };
    }

    const conflict = await tx.booking.findFirst({
      where: {
        courtId,
        status: { not: "CANCELLED" },
        startTime: { lt: endTime },
        endTime: { gt: startTime },
      },
      select: { id: true },
    });
    if (conflict) {
      return {
        ok: false as const,
        conflict: true as const,
        error: "Khung giờ này vừa có người đặt, vui lòng chọn giờ khác",
      };
    }

    const booking = await tx.booking.create({
      data: {
        courtId,
        userId: user.id,
        startTime,
        endTime,
        totalPrice: priceResult.totalPrice,
        status: "PENDING",
        paymentMethod: "ON_SITE",
        paymentStatus: "UNPAID",
        note: note || null,
      },
      include: {
        user: { select: { name: true, phone: true } },
        court: { select: { name: true } },
      },
    });

    return { ok: true as const, booking };
  });

  if (!txResult.ok) {
    if ("conflict" in txResult && txResult.conflict) {
      revalidatePath(`/san/${courtId}`);
      revalidatePath("/san");
    }
    return { error: txResult.error };
  }

  // Gửi thông báo sang n8n sau khi đã trả kết quả cho khách; lỗi n8n không làm hỏng việc đặt sân
  after(() => notifyNewBooking(txResult.booking));

  revalidatePath(`/san/${courtId}`);
  revalidatePath("/san");
  revalidatePath("/lich-su");
  redirect(`/thanh-toan/${txResult.booking.id}`);
}
