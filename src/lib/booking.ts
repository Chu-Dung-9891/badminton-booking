// Hàm thuần tính giá và kiểm tra trùng lịch cho việc đặt sân (không truy cập CSDL, dễ viết test).
// Quy ước: khung giá tính theo phút từ 00:00; giờ hiển thị theo múi giờ Asia/Ho_Chi_Minh (UTC+7, không đổi giờ mùa hè).

export type PriceRuleLike = {
  dayOfWeek: number | null; // 0 = Chủ nhật ... 6 = Thứ bảy; null = áp dụng mọi ngày
  startMinute: number; // phút tính từ 00:00, VD 17:00 = 1020
  endMinute: number;
  pricePerHour: number; // VND
};

export type TimeRange = {
  start: Date;
  end: Date;
};

export type CalcPriceResult =
  | { ok: true; totalPrice: number }
  | { ok: false; error: string };

/** Khách được đặt trước tối đa bấy nhiêu ngày. */
export const MAX_DAYS_AHEAD = 30;

const VN_OFFSET_MS = 7 * 60 * 60 * 1000;
const MS_PER_DAY = 24 * 60 * 60 * 1000;
const MINUTES_PER_DAY = 24 * 60;

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

/** 1020 -> "17:00"; 1440 -> "24:00". */
export function formatMinute(minute: number): string {
  return `${pad2(Math.floor(minute / 60))}:${pad2(Math.round(minute % 60))}`;
}

export type HourlySlot = {
  startMinute: number;
  endMinute: number;
  start: Date;
  end: Date;
  pricePerHour: number;
  /** True nếu khung giờ có giá cao hơn mức thấp nhất trong ngày (giờ vàng). */
  isPeak: boolean;
};

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

function parseDateParts(dateStr: string): { year: number; month: number; day: number } | null {
  const match = DATE_RE.exec(dateStr);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

/** Kiểm tra chuỗi ngày dạng "YYYY-MM-DD" có phải ngày hợp lệ trên lịch hay không. */
export function isValidDateString(value: string): boolean {
  return parseDateParts(value) !== null;
}

/** Lấy ngày hiện tại theo múi giờ Việt Nam dạng "YYYY-MM-DD". */
export function getTodayDateStringVN(now: Date = new Date()): string {
  const local = new Date(now.getTime() + VN_OFFSET_MS);
  return `${local.getUTCFullYear()}-${pad2(local.getUTCMonth() + 1)}-${pad2(local.getUTCDate())}`;
}

/** Cộng/trừ số ngày vào chuỗi "YYYY-MM-DD" mà không bị lệch múi giờ. */
export function addDaysToDateString(dateStr: string, days: number): string {
  const parts = parseDateParts(dateStr);
  if (!parts) return dateStr;
  const utc = new Date(Date.UTC(parts.year, parts.month - 1, parts.day + days));
  return `${utc.getUTCFullYear()}-${pad2(utc.getUTCMonth() + 1)}-${pad2(utc.getUTCDate())}`;
}

/** Thứ trong tuần theo chuỗi ngày "YYYY-MM-DD": 0 = Chủ nhật ... 6 = Thứ bảy. */
export function getDayOfWeekVN(dateStr: string): number {
  const parts = parseDateParts(dateStr);
  if (!parts) return -1;
  return new Date(Date.UTC(parts.year, parts.month - 1, parts.day)).getUTCDay();
}

/** Chuyển ngày "YYYY-MM-DD" (giờ Việt Nam) + số phút từ 00:00 thành đối tượng Date (UTC). */
export function vnDateTime(dateStr: string, minuteOfDay: number): Date {
  const parts = parseDateParts(dateStr);
  if (!parts) return new Date(NaN);
  return new Date(
    Date.UTC(parts.year, parts.month - 1, parts.day, 0, minuteOfDay) - VN_OFFSET_MS,
  );
}

/** Khoảng thời gian trọn ngày [00:00, 24:00) theo giờ Việt Nam để truy vấn Booking 1 lần. */
export function getDayRangeVN(dateStr: string): TimeRange {
  return {
    start: vnDateTime(dateStr, 0),
    end: vnDateTime(dateStr, MINUTES_PER_DAY),
  };
}

/** Lấy giá thấp nhất theo giờ trong bảng giá (nếu truyền dateStr sẽ ưu tiên quy tắc theo thứ). */
export function getMinPricePerHour(priceRules: PriceRuleLike[], dateStr?: string): number | null {
  if (priceRules.length === 0) return null;
  if (!dateStr || !isValidDateString(dateStr)) {
    return Math.min(...priceRules.map((rule) => rule.pricePerHour));
  }
  const dayOfWeek = getDayOfWeekVN(dateStr);
  const dayRules = priceRules.filter((rule) => rule.dayOfWeek === dayOfWeek);
  const effective = dayRules.length > 0 ? dayRules : priceRules.filter((rule) => rule.dayOfWeek === null);
  if (effective.length === 0) return null;
  return Math.min(...effective.map((rule) => rule.pricePerHour));
}

/**
 * Dựng danh sách khung 1 giờ đặt được trong ngày `dateStr` (giờ Việt Nam).
 * - Khung đầu tiên bắt đầu đúng giờ mở cửa, kể cả giờ lẻ (mở 05:30 thì có 05:30–06:30, 06:30–07:30...).
 * - Khung vắt qua 2 mức giá (VD giờ vàng từ 17:30) được tính từng phần bằng `calcPrice`.
 * - Phần cuối ca còn dưới 1 giờ thì không tạo khung.
 */
export function buildHourlySlots(priceRules: PriceRuleLike[], dateStr: string): HourlySlot[] {
  if (!isValidDateString(dateStr)) return [];
  const dayOfWeek = getDayOfWeekVN(dateStr);
  const openRanges = priceRules
    .filter((rule) => rule.dayOfWeek === null || rule.dayOfWeek === dayOfWeek)
    .map((rule) => ({ startMinute: rule.startMinute, endMinute: rule.endMinute }))
    .sort((a, b) => a.startMinute - b.startMinute);

  // Gộp các khung giá nối tiếp hoặc chồng nhau thành từng ca mở cửa liên tục
  const shifts: Array<{ startMinute: number; endMinute: number }> = [];
  for (const range of openRanges) {
    const last = shifts.at(-1);
    if (last && range.startMinute <= last.endMinute) {
      last.endMinute = Math.max(last.endMinute, range.endMinute);
    } else {
      shifts.push({ ...range });
    }
  }

  const slots: Array<Omit<HourlySlot, "isPeak">> = [];
  for (const shift of shifts) {
    for (
      let startMinute = shift.startMinute;
      startMinute + 60 <= shift.endMinute;
      startMinute += 60
    ) {
      const endMinute = startMinute + 60;
      const start = vnDateTime(dateStr, startMinute);
      const end = vnDateTime(dateStr, endMinute);
      const price = calcPrice(priceRules, start, end);
      if (!price.ok) continue;
      slots.push({ startMinute, endMinute, start, end, pricePerHour: price.totalPrice });
    }
  }

  const minPrice = Math.min(...slots.map((slot) => slot.pricePerHour));
  return slots.map((slot) => ({ ...slot, isPeak: slot.pricePerHour > minPrice }));
}

/** Khoảng đặt phải ghép từ các khung 1 giờ có trong lịch, để không tạo khoảng hở lẻ giữa các lượt đặt. */
export function isAlignedToSlots(
  slots: Pick<HourlySlot, "startMinute" | "endMinute">[],
  startMinute: number,
  endMinute: number,
): boolean {
  if (endMinute <= startMinute) return false;
  for (let minute = startMinute; minute < endMinute; minute += 60) {
    if (!slots.some((slot) => slot.startMinute === minute && slot.endMinute <= endMinute)) {
      return false;
    }
  }
  return true;
}

/** dayIndex tính từ 1970-01-01 theo giờ Việt Nam -> "dd/mm/yyyy". */
function formatDayIndex(dayIndex: number): string {
  const date = new Date(dayIndex * MS_PER_DAY);
  return `${pad2(date.getUTCDate())}/${pad2(date.getUTCMonth() + 1)}/${date.getUTCFullYear()}`;
}

/**
 * Tính tổng tiền cho một lượt đặt sân theo các khung giá (PriceRule).
 * - Khung giá có `dayOfWeek` cụ thể được ưu tiên hơn khung giá áp dụng mọi ngày (`dayOfWeek: null`).
 * - Lượt đặt vắt qua nhiều khung giá (VD 16:00–18:00) được tính từng phần theo khung tương ứng.
 * - Trả về lỗi tiếng Việt nếu có khoảng thời gian không nằm trong khung giá nào (sân đóng cửa).
 */
export function calcPrice(
  priceRules: PriceRuleLike[],
  startTime: Date,
  endTime: Date,
): CalcPriceResult {
  const startMs = startTime.getTime();
  const endMs = endTime.getTime();
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs)) {
    return { ok: false, error: "Thời gian không hợp lệ." };
  }
  if (endMs <= startMs) {
    return { ok: false, error: "Thời gian kết thúc phải sau thời gian bắt đầu." };
  }

  // Cộng 7 giờ để đổi mốc UTC sang giờ Việt Nam, rồi tách theo từng ngày.
  const startLocalMs = startMs + VN_OFFSET_MS;
  const endLocalMs = endMs + VN_OFFSET_MS;
  const firstDay = Math.floor(startLocalMs / MS_PER_DAY);
  const lastDay = Math.floor((endLocalMs - 1) / MS_PER_DAY);

  let totalPrice = 0;

  for (let dayIndex = firstDay; dayIndex <= lastDay; dayIndex++) {
    const dayStartLocalMs = dayIndex * MS_PER_DAY;
    const segmentStartMinute = Math.max(0, (startLocalMs - dayStartLocalMs) / 60000);
    const segmentEndMinute = Math.min(
      MINUTES_PER_DAY,
      (endLocalMs - dayStartLocalMs) / 60000,
    );
    // 1970-01-01 là Thứ Năm (4). Chủ nhật = 0.
    const dayOfWeek = (((dayIndex + 4) % 7) + 7) % 7;

    const dayRules = priceRules.filter((rule) => rule.dayOfWeek === dayOfWeek);
    const allDayRules = priceRules.filter((rule) => rule.dayOfWeek === null);

    // Cắt đoạn theo các mốc của khung giá để mỗi phần nằm trọn trong một khung.
    const cuts = new Set<number>([segmentStartMinute, segmentEndMinute]);
    for (const rule of [...dayRules, ...allDayRules]) {
      if (rule.startMinute > segmentStartMinute && rule.startMinute < segmentEndMinute) {
        cuts.add(rule.startMinute);
      }
      if (rule.endMinute > segmentStartMinute && rule.endMinute < segmentEndMinute) {
        cuts.add(rule.endMinute);
      }
    }
    const points = [...cuts].sort((a, b) => a - b);

    for (let i = 0; i < points.length - 1; i++) {
      const from = points[i];
      const to = points[i + 1];
      if (to <= from) continue;

      const rule =
        dayRules.find((item) => item.startMinute <= from && item.endMinute >= to) ??
        allDayRules.find((item) => item.startMinute <= from && item.endMinute >= to);

      if (!rule) {
        return {
          ok: false,
          error: `Khung giờ ${formatMinute(from)}–${formatMinute(to)} ngày ${formatDayIndex(dayIndex)} không có giá, sân đóng cửa.`,
        };
      }

      totalPrice += (rule.pricePerHour * (to - from)) / 60;
    }
  }

  return { ok: true, totalPrice: Math.round(totalPrice) };
}

/** Hai khoảng nửa mở [start, end) trùng nhau khi a.start < b.end và a.end > b.start. Chạm mép không tính là trùng. */
export function isOverlap(a: TimeRange, b: TimeRange): boolean {
  return a.start.getTime() < b.end.getTime() && a.end.getTime() > b.start.getTime();
}
