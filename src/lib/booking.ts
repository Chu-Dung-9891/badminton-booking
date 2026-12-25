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

const VN_OFFSET_MS = 7 * 60 * 60 * 1000;
const MS_PER_DAY = 24 * 60 * 60 * 1000;
const MINUTES_PER_DAY = 24 * 60;

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

/** 1020 -> "17:00"; 1440 -> "24:00". */
function formatMinute(minute: number): string {
  return `${pad2(Math.floor(minute / 60))}:${pad2(Math.round(minute % 60))}`;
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
