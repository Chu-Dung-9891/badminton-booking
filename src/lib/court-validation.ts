// Hàm dùng chung cho quản lý sân (định dạng tiền/giờ, lọc trạng thái, tóm tắt bảng giá, kiểm tra form).

export type CourtStatusFilter = "tat-ca" | "hoat-dong" | "bao-tri";

export type PriceRuleItem = {
  dayOfWeek: number | null;
  startMinute: number;
  endMinute: number;
  pricePerHour: number;
};

export type PriceRuleDraft = {
  dayOfWeek: string; // "" = mọi ngày, "0" = Chủ nhật ... "6" = Thứ bảy
  startMinute: string;
  endMinute: string;
  pricePerHour: string;
};

export type PriceRuleErrors = Partial<
  Record<"dayOfWeek" | "startMinute" | "endMinute" | "pricePerHour" | "overlap", string>
>;

export type CourtFormErrors = {
  name?: string;
  description?: string;
  prices?: string;
  priceRules?: Record<number, PriceRuleErrors>;
};

export type CourtFormValues = {
  name: string;
  description: string;
  isActive: boolean;
  prices: PriceRuleDraft[];
};

export type CourtFormState =
  | {
      errors?: CourtFormErrors;
      message?: string;
      values?: CourtFormValues;
    }
  | undefined;

export type ValidatedCourtInput = {
  name: string;
  description: string | null;
  isActive: boolean;
  prices: PriceRuleItem[];
};

export type PriceSummaryEntry = {
  label: string;
  timeRange: string | null;
};

export type CourtPriceSummary = {
  regular: PriceSummaryEntry;
  peak: PriceSummaryEntry;
};

// Mốc thời gian đặt sân: 05:00–23:00 theo bước 30 phút
export const OPEN_MINUTE = 5 * 60;
export const CLOSE_MINUTE = 23 * 60;
export const TIME_STEP_MINUTE = 30;
// Mốc bắt đầu giờ vàng (17:00), khớp dữ liệu mẫu trong prisma/seed.ts
export const GOLDEN_HOUR_START_MINUTE = 17 * 60;
export const TIME_ZONE = "Asia/Ho_Chi_Minh";

export const TIME_OPTIONS: { value: number; label: string }[] = (() => {
  const options: { value: number; label: string }[] = [];
  for (let minute = OPEN_MINUTE; minute <= CLOSE_MINUTE; minute += TIME_STEP_MINUTE) {
    const hours = Math.floor(minute / 60);
    const mins = minute % 60;
    options.push({
      value: minute,
      label: `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`,
    });
  }
  return options;
})();

export const DAY_OF_WEEK_OPTIONS: { value: string; label: string }[] = [
  { value: "", label: "Mọi ngày" },
  { value: "1", label: "Thứ hai" },
  { value: "2", label: "Thứ ba" },
  { value: "3", label: "Thứ tư" },
  { value: "4", label: "Thứ năm" },
  { value: "5", label: "Thứ sáu" },
  { value: "6", label: "Thứ bảy" },
  { value: "0", label: "Chủ nhật" },
];

export const DEFAULT_COURT_FORM_VALUES: CourtFormValues = {
  name: "",
  description: "",
  isActive: true,
  prices: [
    {
      dayOfWeek: "",
      startMinute: String(5 * 60),
      endMinute: String(17 * 60),
      pricePerHour: "80000",
    },
    {
      dayOfWeek: "",
      startMinute: String(17 * 60),
      endMinute: String(22 * 60),
      pricePerHour: "120000",
    },
  ],
};

const currencyFormatter = new Intl.NumberFormat("vi-VN");

/** Định dạng tiền VND theo design system, VD: 80000 -> "80.000đ". */
export function formatCurrency(amount: number): string {
  return `${currencyFormatter.format(amount)}đ`;
}

/** Chuyển số phút tính từ 00:00 sang chuỗi HH:mm, VD: 1020 -> "17:00". */
export function formatMinute(minute: number): string {
  const hours = Math.floor(minute / 60);
  const mins = minute % 60;
  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
}

/** Chuẩn hóa tham số lọc trạng thái từ searchParams. */
export function parseCourtStatusFilter(raw: unknown): CourtStatusFilter {
  if (raw === "hoat-dong" || raw === "bao-tri") return raw;
  return "tat-ca";
}

/** Tạo URL trang danh sách sân giữ nguyên từ khóa tìm kiếm và trạng thái lọc. */
export function buildCourtListHref(q: string, status: CourtStatusFilter): string {
  const params = new URLSearchParams();
  const trimmed = q.trim();
  if (trimmed) params.set("q", trimmed);
  if (status !== "tat-ca") params.set("trang-thai", status);
  const queryString = params.toString();
  return queryString ? `/admin/san?${queryString}` : "/admin/san";
}

/** Lấy khoảng thời gian đầu tháng đến đầu tháng sau theo múi giờ Asia/Ho_Chi_Minh. */
export function getCurrentMonthRange(now: Date = new Date()): {
  start: Date;
  end: Date;
  label: string;
} {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
  }).formatToParts(now);

  const year = Number(parts.find((part) => part.type === "year")?.value);
  const month = Number(parts.find((part) => part.type === "month")?.value);
  const monthText = String(month).padStart(2, "0");

  const nextYear = month === 12 ? year + 1 : year;
  const nextMonthText = String(month === 12 ? 1 : month + 1).padStart(2, "0");

  return {
    start: new Date(`${year}-${monthText}-01T00:00:00+07:00`),
    end: new Date(`${nextYear}-${nextMonthText}-01T00:00:00+07:00`),
    label: `Tháng ${month}/${year}`,
  };
}

function summarizeRuleGroup(rules: PriceRuleItem[]): PriceSummaryEntry {
  if (rules.length === 0) {
    return { label: "Chưa thiết lập", timeRange: null };
  }

  const prices = rules.map((rule) => rule.pricePerHour);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const label =
    minPrice === maxPrice
      ? formatCurrency(minPrice)
      : `${formatCurrency(minPrice)} – ${formatCurrency(maxPrice)}`;

  const minStart = Math.min(...rules.map((rule) => rule.startMinute));
  const maxEnd = Math.max(...rules.map((rule) => rule.endMinute));
  const timeRange = `${formatMinute(minStart)}–${formatMinute(maxEnd)}`;

  return { label, timeRange };
}

/** Tách bảng giá của sân thành "Giá thường" (< 17:00) và "Giá giờ vàng" (>= 17:00). */
export function summarizeCourtPrices(prices: PriceRuleItem[]): CourtPriceSummary {
  const allDayRules = prices.filter((rule) => rule.dayOfWeek === null);
  const source = allDayRules.length > 0 ? allDayRules : prices;

  const regularRules = source.filter((rule) => rule.startMinute < GOLDEN_HOUR_START_MINUTE);
  const peakRules = source.filter((rule) => rule.startMinute >= GOLDEN_HOUR_START_MINUTE);

  return {
    regular: summarizeRuleGroup(regularRules),
    peak: summarizeRuleGroup(peakRules),
  };
}

/** Lấy nhãn tiếng Việt cho dayOfWeek (null = Mọi ngày, 0 = Chủ nhật ... 6 = Thứ bảy). */
export function getDayOfWeekLabel(dayOfWeek: number | null): string {
  const key = dayOfWeek === null ? "" : String(dayOfWeek);
  return DAY_OF_WEEK_OPTIONS.find((option) => option.value === key)?.label ?? "Không xác định";
}

/** Phân tích JSON danh sách khung giá từ FormData. Trả về null nếu dữ liệu không hợp lệ. */
export function parsePriceRulesJson(raw: unknown): PriceRuleDraft[] | null {
  if (typeof raw !== "string") return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!Array.isArray(parsed)) return null;

  const drafts: PriceRuleDraft[] = [];
  for (const item of parsed) {
    if (typeof item !== "object" || item === null) return null;
    const record = item as Record<string, unknown>;
    drafts.push({
      dayOfWeek: typeof record.dayOfWeek === "string" ? record.dayOfWeek.trim() : "",
      startMinute: typeof record.startMinute === "string" ? record.startMinute.trim() : "",
      endMinute: typeof record.endMinute === "string" ? record.endMinute.trim() : "",
      pricePerHour: typeof record.pricePerHour === "string" ? record.pricePerHour.trim() : "",
    });
  }
  return drafts;
}

function parseMinuteValue(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const value = Number(raw);
  if (
    !Number.isInteger(value) ||
    value < OPEN_MINUTE ||
    value > CLOSE_MINUTE ||
    value % TIME_STEP_MINUTE !== 0
  ) {
    return null;
  }
  return value;
}

function parseDayOfWeekValue(raw: string): { valid: boolean; value: number | null } {
  if (raw === "") return { valid: true, value: null };
  if (!/^[0-6]$/.test(raw)) return { valid: false, value: null };
  return { valid: true, value: Number(raw) };
}

function parsePricePerHourValue(raw: string): number | null {
  // Cho phép người dùng gõ "80.000", "80,000" hoặc "80000"
  const normalized = raw.replace(/[\s.,]/g, "");
  if (!/^\d+$/.test(normalized)) return null;
  const value = Number(normalized);
  if (!Number.isSafeInteger(value) || value <= 0 || value > 100_000_000) return null;
  return value;
}

/**
 * Kiểm tra dữ liệu form thêm/sửa sân (dùng chung cho cả client và server).
 * - Tên sân bắt buộc (2–100 ký tự)
 * - Mô tả tối đa 500 ký tự
 * - Ít nhất 1 khung giá; giờ bắt đầu < kết thúc (05:00–23:00, bước 30 phút); giá > 0
 * - Các khung giá cùng ngày không được chồng giờ nhau
 */
export function validateCourtForm(values: CourtFormValues): {
  errors: CourtFormErrors;
  parsed?: ValidatedCourtInput;
} {
  const errors: CourtFormErrors = {};
  const name = values.name.trim();
  const description = values.description.trim();

  if (!name) {
    errors.name = "Vui lòng nhập tên sân.";
  } else if (name.length < 2) {
    errors.name = "Tên sân cần ít nhất 2 ký tự.";
  } else if (name.length > 100) {
    errors.name = "Tên sân tối đa 100 ký tự.";
  }

  if (description.length > 500) {
    errors.description = "Mô tả tối đa 500 ký tự.";
  }

  const priceRuleErrors: Record<number, PriceRuleErrors> = {};
  const validRules: { index: number; rule: PriceRuleItem }[] = [];

  const setRuleError = (index: number, field: keyof PriceRuleErrors, message: string) => {
    priceRuleErrors[index] = {
      ...priceRuleErrors[index],
      [field]: message,
    };
  };

  if (values.prices.length === 0) {
    errors.prices = "Vui lòng thêm ít nhất 1 khung giá.";
  } else {
    values.prices.forEach((draft, index) => {
      const dayParsed = parseDayOfWeekValue(draft.dayOfWeek.trim());
      const startMinute = parseMinuteValue(draft.startMinute.trim());
      const endMinute = parseMinuteValue(draft.endMinute.trim());
      const pricePerHour = parsePricePerHourValue(draft.pricePerHour.trim());

      let rowValid = true;

      if (!dayParsed.valid) {
        setRuleError(index, "dayOfWeek", "Ngày áp dụng không hợp lệ.");
        rowValid = false;
      }

      if (startMinute === null) {
        setRuleError(index, "startMinute", "Chọn giờ bắt đầu từ 05:00 đến 23:00 (mốc 30 phút).");
        rowValid = false;
      }

      if (endMinute === null) {
        setRuleError(index, "endMinute", "Chọn giờ kết thúc từ 05:00 đến 23:00 (mốc 30 phút).");
        rowValid = false;
      }

      if (startMinute !== null && endMinute !== null && startMinute >= endMinute) {
        setRuleError(index, "endMinute", "Giờ kết thúc phải sau giờ bắt đầu.");
        rowValid = false;
      }

      if (pricePerHour === null) {
        setRuleError(index, "pricePerHour", "Giá/giờ phải là số nguyên lớn hơn 0.");
        rowValid = false;
      }

      if (rowValid && startMinute !== null && endMinute !== null && pricePerHour !== null) {
        validRules.push({
          index,
          rule: {
            dayOfWeek: dayParsed.value,
            startMinute,
            endMinute,
            pricePerHour,
          },
        });
      }
    });

    // Kiểm tra các khung giờ cùng ngày không chồng nhau
    for (let i = 0; i < validRules.length; i += 1) {
      for (let j = i + 1; j < validRules.length; j += 1) {
        const first = validRules[i];
        const second = validRules[j];
        if (first.rule.dayOfWeek !== second.rule.dayOfWeek) continue;

        const overlaps =
          first.rule.startMinute < second.rule.endMinute &&
          second.rule.startMinute < first.rule.endMinute;

        if (overlaps) {
          const dayLabel = getDayOfWeekLabel(first.rule.dayOfWeek);
          if (!priceRuleErrors[first.index]?.overlap) {
            setRuleError(
              first.index,
              "overlap",
              `Khung giờ bị chồng với khung giá ${second.index + 1} (${dayLabel}).`,
            );
          }
          if (!priceRuleErrors[second.index]?.overlap) {
            setRuleError(
              second.index,
              "overlap",
              `Khung giờ bị chồng với khung giá ${first.index + 1} (${dayLabel}).`,
            );
          }
        }
      }
    }
  }

  if (Object.keys(priceRuleErrors).length > 0) {
    errors.priceRules = priceRuleErrors;
  }

  const hasErrors = Boolean(
    errors.name || errors.description || errors.prices || errors.priceRules,
  );

  if (hasErrors) {
    return { errors };
  }

  return {
    errors: {},
    parsed: {
      name,
      description: description || null,
      isActive: values.isActive,
      prices: validRules.map((item) => item.rule),
    },
  };
}
