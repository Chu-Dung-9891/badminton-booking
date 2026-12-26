import { describe, expect, it } from "vitest";
import {
  addDaysToDateString,
  buildHourlySlots,
  calcPrice,
  formatMinute,
  getDayOfWeekVN,
  getDayRangeVN,
  getMinPricePerHour,
  getTodayDateStringVN,
  isAlignedToSlots,
  isOverlap,
  isValidDateString,
  vnDateTime,
  type PriceRuleLike,
} from "./booking";

// Tạo mốc thời gian theo giờ Việt Nam (UTC+7) để test không phụ thuộc múi giờ máy chạy.
function vnTime(year: number, month: number, day: number, hour: number, minute = 0): Date {
  return new Date(Date.UTC(year, month - 1, day, hour - 7, minute));
}

// Bảng giá mẫu giống prisma/seed.ts: 05:00–17:00 giá 80.000đ/giờ, 17:00–22:00 giá 120.000đ/giờ.
const PRICE_RULES: PriceRuleLike[] = [
  { dayOfWeek: null, startMinute: 5 * 60, endMinute: 17 * 60, pricePerHour: 80_000 },
  { dayOfWeek: null, startMinute: 17 * 60, endMinute: 22 * 60, pricePerHour: 120_000 },
];

describe("calcPrice", () => {
  it("tính giá thường trong khung 05:00–17:00", () => {
    const result = calcPrice(PRICE_RULES, vnTime(2026, 12, 21, 9), vnTime(2026, 12, 21, 11));
    expect(result).toEqual({ ok: true, totalPrice: 160_000 });
  });

  it("tính giá giờ vàng trong khung 17:00–22:00", () => {
    const result = calcPrice(PRICE_RULES, vnTime(2026, 12, 21, 18), vnTime(2026, 12, 21, 20));
    expect(result).toEqual({ ok: true, totalPrice: 240_000 });
  });

  it("tính từng phần khi lượt đặt vắt qua 2 khung giá (16:00–18:00)", () => {
    const result = calcPrice(PRICE_RULES, vnTime(2026, 12, 21, 16), vnTime(2026, 12, 21, 18));
    expect(result).toEqual({ ok: true, totalPrice: 200_000 });
  });

  it("tính đúng khi vắt qua 2 khung giá với nhiều giờ (15:00–19:00)", () => {
    const result = calcPrice(PRICE_RULES, vnTime(2026, 12, 21, 15), vnTime(2026, 12, 21, 19));
    // 2 giờ giá thường (160.000đ) + 2 giờ giờ vàng (240.000đ)
    expect(result).toEqual({ ok: true, totalPrice: 400_000 });
  });

  it("ưu tiên khung giá theo thứ trong tuần hơn khung giá mọi ngày", () => {
    const rules: PriceRuleLike[] = [
      ...PRICE_RULES,
      // Thứ Hai (dayOfWeek = 1) có giá riêng 150.000đ/giờ cho giờ vàng
      { dayOfWeek: 1, startMinute: 17 * 60, endMinute: 22 * 60, pricePerHour: 150_000 },
    ];
    // 21/12/2026 là Thứ Hai
    const monday = calcPrice(rules, vnTime(2026, 12, 21, 17), vnTime(2026, 12, 21, 18));
    expect(monday).toEqual({ ok: true, totalPrice: 150_000 });

    // 20/12/2026 là Chủ nhật → dùng khung giá mọi ngày 120.000đ/giờ
    const sunday = calcPrice(rules, vnTime(2026, 12, 20, 17), vnTime(2026, 12, 20, 18));
    expect(sunday).toEqual({ ok: true, totalPrice: 120_000 });
  });

  it("báo lỗi tiếng Việt khi khung giờ không có giá (sân đóng cửa)", () => {
    const result = calcPrice(PRICE_RULES, vnTime(2026, 12, 21, 22), vnTime(2026, 12, 21, 23));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain("22:00–23:00");
      expect(result.error).toContain("không có giá");
      expect(result.error).toContain("sân đóng cửa");
    }
  });

  it("báo lỗi khi lượt đặt lấn sang giờ đóng cửa (21:00–23:00)", () => {
    const result = calcPrice(PRICE_RULES, vnTime(2026, 12, 21, 21), vnTime(2026, 12, 21, 23));
    expect(result.ok).toBe(false);
  });

  it("báo lỗi khi chỉ có giá theo thứ nhưng đặt vào ngày khác", () => {
    const rules: PriceRuleLike[] = [
      { dayOfWeek: 1, startMinute: 5 * 60, endMinute: 22 * 60, pricePerHour: 100_000 },
    ];
    // Chủ nhật không có khung giá nào
    const result = calcPrice(rules, vnTime(2026, 12, 20, 9), vnTime(2026, 12, 20, 10));
    expect(result.ok).toBe(false);
  });

  it("báo lỗi khi thời gian kết thúc không sau thời gian bắt đầu", () => {
    const result = calcPrice(PRICE_RULES, vnTime(2026, 12, 21, 10), vnTime(2026, 12, 21, 10));
    expect(result).toEqual({ ok: false, error: "Thời gian kết thúc phải sau thời gian bắt đầu." });
  });

  it("tính đúng theo múi giờ Việt Nam dù mốc giờ UTC khác ngày", () => {
    // 17:00 UTC ngày 21/12 = 00:00 ngày 22/12 giờ Việt Nam (ngoài giờ mở cửa)
    const result = calcPrice(PRICE_RULES, new Date("2026-12-21T17:00:00.000Z"), new Date("2026-12-21T18:00:00.000Z"));
    expect(result.ok).toBe(false);
    // 02:00 UTC ngày 21/12 = 09:00 giờ Việt Nam (giá thường)
    const morning = calcPrice(PRICE_RULES, new Date("2026-12-21T02:00:00.000Z"), new Date("2026-12-21T03:00:00.000Z"));
    expect(morning).toEqual({ ok: true, totalPrice: 80_000 });
  });
});

describe("isOverlap", () => {
  const slot = (startHour: number, endHour: number) => ({
    start: vnTime(2026, 12, 21, startHour),
    end: vnTime(2026, 12, 21, endHour),
  });

  it("trùng nhau khi khoảng này nằm trong khoảng kia", () => {
    expect(isOverlap(slot(17, 19), slot(18, 20))).toBe(true);
    expect(isOverlap(slot(18, 20), slot(17, 19))).toBe(true);
  });

  it("trùng nhau khi một khoảng chứa khoảng còn lại", () => {
    expect(isOverlap(slot(17, 20), slot(18, 19))).toBe(true);
    expect(isOverlap(slot(17, 19), slot(17, 19))).toBe(true);
  });

  it("chạm mép không tính là trùng", () => {
    expect(isOverlap(slot(17, 19), slot(19, 21))).toBe(false);
    expect(isOverlap(slot(19, 21), slot(17, 19))).toBe(false);
  });

  it("không trùng khi hai khoảng cách nhau", () => {
    expect(isOverlap(slot(17, 19), slot(20, 22))).toBe(false);
  });
});

describe("tiện ích ngày giờ Việt Nam và khung giờ", () => {
  it("kiểm tra ngày hợp lệ dạng YYYY-MM-DD", () => {
    expect(isValidDateString("2026-12-21")).toBe(true);
    expect(isValidDateString("2026-02-29")).toBe(false);
    expect(isValidDateString("21/12/2026")).toBe(false);
    expect(isValidDateString("")).toBe(false);
  });

  it("tính ngày hiện tại theo giờ Việt Nam dù UTC đang ở hôm trước", () => {
    // 20:00 UTC ngày 20/12 = 03:00 sáng ngày 21/12 giờ Việt Nam
    expect(getTodayDateStringVN(new Date("2026-12-20T20:00:00.000Z"))).toBe("2026-12-21");
  });

  it("cộng trừ ngày và lấy thứ trong tuần đúng", () => {
    expect(addDaysToDateString("2026-12-30", 3)).toBe("2027-01-02");
    expect(getDayOfWeekVN("2026-12-20")).toBe(0); // Chủ nhật
    expect(getDayOfWeekVN("2026-12-21")).toBe(1); // Thứ Hai
  });

  it("đổi ngày + phút sang UTC đúng và tạo khoảng trọn ngày", () => {
    expect(vnDateTime("2026-12-21", 17 * 60).toISOString()).toBe("2026-12-21T10:00:00.000Z");
    const range = getDayRangeVN("2026-12-21");
    expect(range.start.toISOString()).toBe("2026-12-20T17:00:00.000Z");
    expect(range.end.toISOString()).toBe("2026-12-21T17:00:00.000Z");
    expect(formatMinute(1020)).toBe("17:00");
  });

  it("dựng khung 1 giờ từ bảng giá mẫu và đánh dấu giờ vàng", () => {
    const slots = buildHourlySlots(PRICE_RULES, "2026-12-21");
    expect(slots).toHaveLength(17); // 05:00 đến 22:00
    expect(slots[0].startMinute).toBe(5 * 60);
    expect(slots[0].pricePerHour).toBe(80_000);
    expect(slots[0].isPeak).toBe(false);
    expect(slots[12].startMinute).toBe(17 * 60);
    expect(slots[12].pricePerHour).toBe(120_000);
    expect(slots[12].isPeak).toBe(true);
    expect(slots[16].endMinute).toBe(22 * 60);
  });

  it("giờ vàng bắt đầu lẻ 30 phút: khung vắt qua 2 mức giá không bị mất và tính từng phần", () => {
    const rules: PriceRuleLike[] = [
      { dayOfWeek: null, startMinute: 5 * 60, endMinute: 17 * 60 + 30, pricePerHour: 80_000 },
      { dayOfWeek: null, startMinute: 17 * 60 + 30, endMinute: 22 * 60, pricePerHour: 120_000 },
    ];
    const slots = buildHourlySlots(rules, "2026-12-21");
    expect(slots).toHaveLength(17);
    expect(slots.find((slot) => slot.startMinute === 17 * 60)?.pricePerHour).toBe(100_000);
  });

  it("sân mở cửa lúc 05:30 thì khung đầu tiên là 05:30–06:30, phần cuối dưới 1 giờ bị bỏ", () => {
    const slots = buildHourlySlots(
      [{ dayOfWeek: null, startMinute: 5 * 60 + 30, endMinute: 8 * 60, pricePerHour: 80_000 }],
      "2026-12-21",
    );
    expect(slots.map((slot) => formatMinute(slot.startMinute))).toEqual(["05:30", "06:30"]);
  });

  it("sân nghỉ giữa ngày thì mỗi ca có khung riêng, không có khung trong giờ nghỉ", () => {
    const slots = buildHourlySlots(
      [
        { dayOfWeek: null, startMinute: 14 * 60 + 30, endMinute: 16 * 60 + 30, pricePerHour: 80_000 },
        { dayOfWeek: null, startMinute: 9 * 60, endMinute: 11 * 60, pricePerHour: 80_000 },
      ],
      "2026-12-21",
    );
    expect(slots.map((slot) => formatMinute(slot.startMinute))).toEqual([
      "09:00",
      "10:00",
      "14:30",
      "15:30",
    ]);
  });

  it("giá riêng theo thứ chỉ thay phần giờ của nó, giờ khác vẫn dùng giá mọi ngày", () => {
    const rules: PriceRuleLike[] = [
      ...PRICE_RULES,
      { dayOfWeek: 1, startMinute: 7 * 60 + 30, endMinute: 10 * 60, pricePerHour: 100_000 },
    ];
    const monday = buildHourlySlots(rules, "2026-12-21");
    expect(monday).toHaveLength(17);
    expect(monday.find((slot) => slot.startMinute === 7 * 60)?.pricePerHour).toBe(90_000);
    const sunday = buildHourlySlots(rules, "2026-12-20");
    expect(sunday.find((slot) => slot.startMinute === 7 * 60)?.pricePerHour).toBe(80_000);
  });

  it("chỉ nhận khoảng đặt ghép từ các khung có trong lịch", () => {
    const slots = buildHourlySlots(
      [{ dayOfWeek: null, startMinute: 5 * 60 + 30, endMinute: 9 * 60 + 30, pricePerHour: 80_000 }],
      "2026-12-21",
    );
    expect(isAlignedToSlots(slots, 5 * 60 + 30, 7 * 60 + 30)).toBe(true);
    expect(isAlignedToSlots(slots, 6 * 60, 7 * 60)).toBe(false);
    expect(isAlignedToSlots(slots, 8 * 60 + 30, 10 * 60 + 30)).toBe(false);
    expect(isAlignedToSlots(slots, 5 * 60 + 30, 7 * 60)).toBe(false);
  });

  it("lấy giá thấp nhất từ bảng giá, ưu tiên quy tắc theo thứ khi có", () => {
    expect(getMinPricePerHour(PRICE_RULES)).toBe(80_000);
    const rules: PriceRuleLike[] = [
      ...PRICE_RULES,
      { dayOfWeek: 1, startMinute: 5 * 60, endMinute: 22 * 60, pricePerHour: 100_000 },
    ];
    expect(getMinPricePerHour(rules, "2026-12-21")).toBe(100_000);
    expect(getMinPricePerHour(rules, "2026-12-20")).toBe(80_000);
  });
});
