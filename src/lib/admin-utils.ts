const VN_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Trả về chuỗi YYYY-MM-DD hiện tại theo múi giờ Asia/Ho_Chi_Minh. */
export function getTodayVNDateStr(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/** Kiểm tra chuỗi ngày YYYY-MM-DD hợp lệ; nếu không hợp lệ trả về hôm nay theo giờ VN. */
export function normalizeVNDateStr(input?: string): string {
  if (input && /^\d{4}-\d{2}-\d{2}$/.test(input)) {
    const parsed = new Date(`${input}T00:00:00+07:00`);
    if (!Number.isNaN(parsed.getTime())) {
      return input;
    }
  }
  return getTodayVNDateStr();
}

/** Khoảng [start, end) trong UTC cho một ngày YYYY-MM-DD theo giờ Asia/Ho_Chi_Minh. */
export function getVNDayRange(dateStr: string): { start: Date; end: Date } {
  const start = new Date(`${dateStr}T00:00:00+07:00`);
  const end = new Date(start.getTime() + DAY_MS);
  return { start, end };
}

/** Cộng/trừ số ngày trên chuỗi YYYY-MM-DD theo giờ VN. */
export function shiftVNDateStr(dateStr: string, deltaDays: number): string {
  const start = new Date(`${dateStr}T00:00:00+07:00`);
  const shifted = new Date(start.getTime() + deltaDays * DAY_MS + VN_OFFSET_MS);
  return shifted.toISOString().slice(0, 10);
}

/** Thứ trong tuần (0 = Chủ nhật .. 6 = Thứ bảy) của chuỗi YYYY-MM-DD theo giờ VN. */
export function getVNDayOfWeek(dateStr: string): number {
  const vnTime = new Date(`${dateStr}T12:00:00+07:00`).getTime() + VN_OFFSET_MS;
  return new Date(vnTime).getUTCDay();
}

/** Khoảng [start, end) của tháng hiện tại và tháng trước theo giờ Asia/Ho_Chi_Minh. */
export function getVNMonthRanges(todayStr: string): {
  currentStart: Date;
  currentEnd: Date;
  prevStart: Date;
  prevEnd: Date;
} {
  const [yearStr, monthStr] = todayStr.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr); // 1..12

  const pad = (n: number) => String(n).padStart(2, "0");
  const currentStart = new Date(`${year}-${pad(month)}-01T00:00:00+07:00`);

  const nextYear = month === 12 ? year + 1 : year;
  const nextMonth = month === 12 ? 1 : month + 1;
  const currentEnd = new Date(`${nextYear}-${pad(nextMonth)}-01T00:00:00+07:00`);

  const prevYear = month === 1 ? year - 1 : year;
  const prevMonth = month === 1 ? 12 : month - 1;
  const prevStart = new Date(`${prevYear}-${pad(prevMonth)}-01T00:00:00+07:00`);

  return { currentStart, currentEnd, prevStart, prevEnd: currentStart };
}

/** Tính phần trăm thay đổi (làm tròn 1 chữ số thập phân nếu cần). */
export function calcPercentDelta(current: number, previous: number): number | null {
  if (previous === 0) {
    return current === 0 ? 0 : null;
  }
  return Math.round(((current - previous) / previous) * 100);
}
