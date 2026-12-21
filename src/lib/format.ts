// Định dạng tiền, ngày giờ dùng chung cho khu vực thanh toán và lịch sử đặt sân.
// Mọi mốc thời gian hiển thị theo múi giờ Việt Nam (Asia/Ho_Chi_Minh).

const TIME_ZONE = "Asia/Ho_Chi_Minh";

const dateFormatter = new Intl.DateTimeFormat("vi-VN", {
  timeZone: TIME_ZONE,
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

const timeFormatter = new Intl.DateTimeFormat("vi-VN", {
  timeZone: TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** 320000 -> "320.000đ" */
export function formatVnd(amount: number): string {
  return `${new Intl.NumberFormat("vi-VN").format(amount)}đ`;
}

/** 17/12/2026 */
export function formatDateVN(value: Date): string {
  return dateFormatter.format(value);
}

/** 17:00 */
export function formatTimeVN(value: Date): string {
  return timeFormatter.format(value);
}

/** 17:00 – 19:00 */
export function formatTimeRange(start: Date, end: Date): string {
  return `${formatTimeVN(start)} – ${formatTimeVN(end)}`;
}
