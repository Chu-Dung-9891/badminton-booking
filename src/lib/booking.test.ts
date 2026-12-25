import { describe, expect, it } from "vitest";
import { calcPrice, isOverlap, type PriceRuleLike } from "./booking";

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
