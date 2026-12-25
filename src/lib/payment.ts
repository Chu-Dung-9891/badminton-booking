// Quy tắc nghiệp vụ thuần cho thanh toán và lịch sử đặt sân (không truy cập CSDL, dễ viết test).

export const PAYMENT_WINDOW_MS = 10 * 60 * 1000; // mã QR giả lập có hiệu lực 10 phút
export const QR_SUBMIT_GRACE_MS = 15 * 1000; // bù thời gian mạng khi bấm "Tôi đã thanh toán"
export const CANCEL_CUTOFF_MS = 2 * 60 * 60 * 1000; // phải hủy trước giờ chơi ít nhất 2 giờ
export const HISTORY_PAGE_SIZE = 10;

export type BookingStatusValue = "PENDING" | "CONFIRMED" | "CANCELLED" | "COMPLETED";
export type PaymentStatusValue = "UNPAID" | "PAID";
export type PaymentMethodValue = "ON_SITE" | "BANK_TRANSFER";

export type PaymentBooking = {
  id: string;
  status: BookingStatusValue;
  paymentStatus: PaymentStatusValue;
  paymentMethod: PaymentMethodValue;
  startTime: Date;
  endTime: Date;
  note: string | null;
};

export type HistoryFilter = "tat-ca" | "sap-toi" | "da-hoan-thanh" | "da-huy";

export const HISTORY_FILTERS: { value: HistoryFilter; label: string }[] = [
  { value: "tat-ca", label: "Tất cả" },
  { value: "sap-toi", label: "Sắp tới" },
  { value: "da-hoan-thanh", label: "Đã hoàn thành" },
  { value: "da-huy", label: "Đã hủy" },
];

export const BOOKING_STATUS_BADGE: Record<BookingStatusValue, { label: string; className: string }> = {
  PENDING: { label: "Chờ xác nhận", className: "bg-amber-50 text-amber-700" },
  CONFIRMED: { label: "Đã xác nhận", className: "bg-green-100 text-green-700" },
  CANCELLED: { label: "Đã hủy", className: "bg-red-50 text-red-600" },
  COMPLETED: { label: "Hoàn thành", className: "bg-slate-100 text-slate-700" },
};

export const PAYMENT_STATUS_BADGE: Record<PaymentStatusValue, { label: string; className: string }> = {
  UNPAID: { label: "Chưa thanh toán", className: "bg-amber-50 text-amber-700" },
  PAID: { label: "Đã thanh toán", className: "bg-blue-50 text-blue-600" },
};

export const PAYMENT_METHOD_LABEL: Record<PaymentMethodValue, string> = {
  ON_SITE: "Trả tại sân",
  BANK_TRANSFER: "Chuyển khoản QR",
};

/** 6 ký tự cuối của mã đặt sân, viết hoa (dùng làm mã đặt và nội dung chuyển khoản). */
export function shortBookingCode(id: string): string {
  return id.slice(-6).toUpperCase();
}

/** Nội dung chuyển khoản giả lập: "CLP <6 ký tự cuối mã đặt>". */
export function transferContent(id: string): string {
  return `CLP ${shortBookingCode(id)}`;
}

/** Lượt đặt còn chờ thanh toán và chưa bị hủy/hoàn thành hay không. */
export function isAwaitingPayment(booking: Pick<PaymentBooking, "status" | "paymentStatus">): boolean {
  return (
    booking.paymentStatus === "UNPAID" &&
    (booking.status === "PENDING" || booking.status === "CONFIRMED")
  );
}

/** Nút "Thanh toán" trong lịch sử: chưa thanh toán và chưa hủy/hoàn thành. */
export function canPay(booking: Pick<PaymentBooking, "status" | "paymentStatus">): boolean {
  return isAwaitingPayment(booking);
}

/** Nút "Hủy đặt": chưa hủy/hoàn thành và còn hơn 2 giờ trước giờ chơi. */
export function canCancel(
  booking: Pick<PaymentBooking, "status" | "startTime">,
  now: Date,
): boolean {
  if (booking.status !== "PENDING" && booking.status !== "CONFIRMED") return false;
  return booking.startTime.getTime() - now.getTime() > CANCEL_CUTOFF_MS;
}

/** Ghi chú đặt sân chứa "loi" -> giả lập thanh toán thất bại (phục vụ demo). */
export function shouldSimulateFailure(note: string | null): boolean {
  return /loi/i.test(note ?? "");
}

/** Mã QR còn trong 10 phút kể từ lúc bắt đầu (cộng thời gian bù khi gửi). */
export function isQrWithinWindow(startedAtMs: number, nowMs: number): boolean {
  if (!Number.isFinite(startedAtMs) || startedAtMs <= 0) return false;
  const elapsed = nowMs - startedAtMs;
  return elapsed >= 0 && elapsed <= PAYMENT_WINDOW_MS + QR_SUBMIT_GRACE_MS;
}

/** 600000 -> "10:00"; hết giờ thì trả "00:00". */
export function formatCountdown(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

/** Đọc tham số ?loc= trên URL, giá trị lạ thì quay về "Tất cả". */
export function parseHistoryFilter(raw: unknown): HistoryFilter {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return HISTORY_FILTERS.some((item) => item.value === value) ? (value as HistoryFilter) : "tat-ca";
}

/** Đọc số trang ?trang=, nhỏ hơn 1 hoặc không phải số thì về trang 1. */
export function parsePage(raw: unknown): number {
  const value = Array.isArray(raw) ? raw[0] : raw;
  const page = Number.parseInt(typeof value === "string" ? value : "", 10);
  return Number.isFinite(page) && page >= 1 ? page : 1;
}

export function matchesHistoryFilter(
  booking: Pick<PaymentBooking, "status" | "endTime">,
  filter: HistoryFilter,
  now: Date,
): boolean {
  switch (filter) {
    case "sap-toi":
      return (
        (booking.status === "PENDING" || booking.status === "CONFIRMED") &&
        booking.endTime.getTime() > now.getTime()
      );
    case "da-hoan-thanh":
      return booking.status === "COMPLETED";
    case "da-huy":
      return booking.status === "CANCELLED";
    default:
      return true;
  }
}

export function paginate<T>(
  items: T[],
  page: number,
  pageSize: number = HISTORY_PAGE_SIZE,
): { items: T[]; page: number; totalPages: number; total: number } {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    page: safePage,
    totalPages,
    total,
  };
}

/** Đường dẫn lịch sử giữ bộ lọc, bỏ ?trang= khi ở trang 1. */
export function historyHref(filter: HistoryFilter, page = 1): string {
  const params = new URLSearchParams({ loc: filter });
  if (page > 1) params.set("trang", String(page));
  return `/lich-su?${params.toString()}`;
}
