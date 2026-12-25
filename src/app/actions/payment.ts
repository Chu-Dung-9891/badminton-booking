"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import {
  CANCEL_CUTOFF_MS,
  isAwaitingPayment,
  isQrWithinWindow,
  shouldSimulateFailure,
} from "@/lib/payment";

export type PaymentActionState = { ok: boolean; message: string } | undefined;

const SIMULATED_DELAY_MS = 1500;

function readBookingId(formData: FormData): string {
  const value = formData.get("bookingId");
  return typeof value === "string" ? value.trim() : "";
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Chọn trả tại sân: giữ ON_SITE + UNPAID, chỉ xác nhận lại phương thức. */
export async function chooseOnSite(
  _prevState: PaymentActionState,
  formData: FormData,
): Promise<PaymentActionState> {
  const user = await requireUser();
  const bookingId = readBookingId(formData);
  if (!bookingId) return { ok: false, message: "Thiếu mã đặt sân." };

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    select: { id: true, userId: true, status: true, paymentStatus: true },
  });
  if (!booking || booking.userId !== user.id) {
    return { ok: false, message: "Không tìm thấy lượt đặt sân của bạn." };
  }
  if (booking.paymentStatus === "PAID") {
    return { ok: false, message: "Lượt đặt này đã được thanh toán." };
  }
  if (booking.status === "CANCELLED") {
    return { ok: false, message: "Lượt đặt này đã bị hủy." };
  }
  if (!isAwaitingPayment(booking)) {
    return { ok: false, message: "Lượt đặt này không còn chờ thanh toán." };
  }

  const result = await prisma.booking.updateMany({
    where: {
      id: bookingId,
      userId: user.id,
      paymentStatus: "UNPAID",
      status: { in: ["PENDING", "CONFIRMED"] },
    },
    data: { paymentMethod: "ON_SITE" },
  });
  if (result.count === 0) {
    return { ok: false, message: "Lượt đặt vừa thay đổi, vui lòng tải lại trang và thử lại." };
  }

  revalidatePath(`/thanh-toan/${bookingId}`);
  revalidatePath("/lich-su");
  return { ok: true, message: "Đặt sân thành công, vui lòng thanh toán tại quầy." };
}

/** Giả lập chuyển khoản QR: chờ ~1,5 giây rồi đánh dấu PAID + CONFIRMED. */
export async function simulateBankTransfer(
  _prevState: PaymentActionState,
  formData: FormData,
): Promise<PaymentActionState> {
  const user = await requireUser();
  const bookingId = readBookingId(formData);
  if (!bookingId) return { ok: false, message: "Thiếu mã đặt sân." };

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    select: { id: true, userId: true, status: true, paymentStatus: true, note: true },
  });
  if (!booking || booking.userId !== user.id) {
    return { ok: false, message: "Không tìm thấy lượt đặt sân của bạn." };
  }
  if (booking.paymentStatus === "PAID") {
    return { ok: false, message: "Lượt đặt này đã được thanh toán." };
  }
  if (booking.status === "CANCELLED") {
    return { ok: false, message: "Lượt đặt này đã bị hủy." };
  }
  if (!isAwaitingPayment(booking)) {
    return { ok: false, message: "Lượt đặt này không còn chờ thanh toán." };
  }

  const startedAt = Number(formData.get("qrStartedAt"));
  if (!isQrWithinWindow(startedAt, Date.now())) {
    return { ok: false, message: "Mã QR đã hết hạn, vui lòng tạo mã QR mới." };
  }

  // Giả lập độ trễ xử lý của cổng thanh toán
  await sleep(SIMULATED_DELAY_MS);

  // Ghi chú chứa "loi" để demo trường hợp thanh toán thất bại
  if (shouldSimulateFailure(booking.note)) {
    return { ok: false, message: "Thanh toán thất bại. Vui lòng thử lại." };
  }

  const now = new Date();
  const result = await prisma.booking.updateMany({
    where: {
      id: bookingId,
      userId: user.id,
      paymentStatus: "UNPAID",
      status: { in: ["PENDING", "CONFIRMED"] },
    },
    data: {
      paymentMethod: "BANK_TRANSFER",
      paymentStatus: "PAID",
      paidAt: now,
      status: "CONFIRMED",
    },
  });
  if (result.count === 0) {
    return { ok: false, message: "Lượt đặt vừa thay đổi, vui lòng tải lại trang và thử lại." };
  }

  revalidatePath(`/thanh-toan/${bookingId}`);
  revalidatePath("/lich-su");
  return { ok: true, message: "Thanh toán thành công. Lượt đặt đã được xác nhận." };
}

/** Hủy đặt sân: chỉ chủ lượt đặt, trước giờ chơi ít nhất 2 giờ. */
export async function cancelBooking(
  _prevState: PaymentActionState,
  formData: FormData,
): Promise<PaymentActionState> {
  const user = await requireUser();
  const bookingId = readBookingId(formData);
  if (!bookingId) return { ok: false, message: "Thiếu mã đặt sân." };

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    select: {
      id: true,
      userId: true,
      status: true,
      paymentStatus: true,
      startTime: true,
    },
  });
  if (!booking || booking.userId !== user.id) {
    return { ok: false, message: "Không tìm thấy lượt đặt sân của bạn." };
  }
  if (booking.status === "CANCELLED") {
    return { ok: false, message: "Lượt đặt này đã bị hủy trước đó." };
  }
  if (booking.status === "COMPLETED") {
    return { ok: false, message: "Lượt đặt đã hoàn thành, không thể hủy." };
  }

  const now = new Date();
  if (booking.startTime.getTime() - now.getTime() <= CANCEL_CUTOFF_MS) {
    return { ok: false, message: "Chỉ có thể hủy đặt sân trước giờ chơi ít nhất 2 giờ." };
  }

  const result = await prisma.booking.updateMany({
    where: {
      id: bookingId,
      userId: user.id,
      status: { in: ["PENDING", "CONFIRMED"] },
      startTime: { gt: new Date(now.getTime() + CANCEL_CUTOFF_MS) },
    },
    data: { status: "CANCELLED" },
  });
  if (result.count === 0) {
    return { ok: false, message: "Lượt đặt vừa thay đổi, vui lòng tải lại trang và thử lại." };
  }

  // Không revalidate trong action: với bộ lọc "Sắp tới", lượt đặt vừa hủy sẽ biến mất
  // khỏi danh sách và hộp thoại bị đóng trước khi kịp hiện thông báo "Đã hủy" + nhắc hoàn tiền.
  // Danh sách được làm mới qua router.refresh() khi khách bấm "Đóng".
  return {
    ok: true,
    message:
      booking.paymentStatus === "PAID"
        ? "Đã hủy đặt sân. Khoản phí đã thanh toán sẽ được hoàn trả tại quầy."
        : "Đã hủy đặt sân.",
  };
}
