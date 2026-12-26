// Gửi thông báo có lượt đặt sân mới sang n8n (n8n chuyển tiếp tới Telegram của chủ sân).
// Hướng dẫn dựng workflow: docs/n8n/README.md
import { formatDateVN, formatTimeVN, formatVnd } from "./format";

export type BookingForNotify = {
  id: string;
  startTime: Date;
  endTime: Date;
  totalPrice: number;
  note: string | null;
  user: { name: string; phone: string };
  court: { name: string };
};

const TIMEOUT_MS = 10_000;

/** Nội dung JSON gửi sang n8n. Đổi tên trường ở đây thì phải sửa cả workflow trong docs/n8n. */
export function buildBookingPayload(booking: BookingForNotify) {
  return {
    maDat: booking.id,
    khachHang: booking.user.name,
    soDienThoai: booking.user.phone,
    san: booking.court.name,
    ngay: formatDateVN(booking.startTime),
    gioBatDau: formatTimeVN(booking.startTime),
    gioKetThuc: formatTimeVN(booking.endTime),
    tongTien: formatVnd(booking.totalPrice),
    ghiChu: booking.note?.trim() ?? "",
  };
}

/**
 * Báo có lượt đặt sân mới. Không bao giờ ném lỗi, để việc đặt sân không bị ảnh hưởng.
 * Trả về true nếu n8n đã nhận; false nếu chưa cấu hình N8N_WEBHOOK_URL hoặc gửi lỗi.
 *
 * Trong Server Action, gọi sau khi transaction tạo Booking đã xong và trước redirect():
 *   after(() => notifyNewBooking(booking)); // import { after } from "next/server"
 * Khi tạo Booking cần `include: { user: true, court: true }`.
 */
export async function notifyNewBooking(booking: BookingForNotify): Promise<boolean> {
  const url = process.env.N8N_WEBHOOK_URL?.trim();
  if (!url) return false;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Webhook-Secret": process.env.N8N_WEBHOOK_SECRET?.trim() ?? "",
      },
      body: JSON.stringify(buildBookingPayload(booking)),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) {
      console.error(`Gửi thông báo đặt sân ${booking.id} sang n8n thất bại: HTTP ${response.status}`);
      return false;
    }
    return true;
  } catch (error) {
    console.error(`Gửi thông báo đặt sân ${booking.id} sang n8n thất bại:`, error);
    return false;
  }
}
