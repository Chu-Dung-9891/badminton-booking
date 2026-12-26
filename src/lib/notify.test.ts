import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildBookingPayload, notifyNewBooking, type BookingForNotify } from "./notify";

// 18:00–20:00 ngày 21/12/2026 theo giờ Việt Nam (UTC+7)
const BOOKING: BookingForNotify = {
  id: "booking-1",
  startTime: new Date("2026-12-21T11:00:00Z"),
  endTime: new Date("2026-12-21T13:00:00Z"),
  totalPrice: 240_000,
  note: " Cần thuê 2 vợt ",
  user: { name: "Nguyễn Văn A", phone: "0912345678" },
  court: { name: "Sân 1" },
};

const fetchMock = vi.fn();

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("N8N_WEBHOOK_URL", "http://n8n.test/webhook/dat-san-moi");
  vi.stubEnv("N8N_WEBHOOK_SECRET", "khoa-thu");
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("buildBookingPayload", () => {
  it("định dạng ngày giờ Việt Nam và tiền", () => {
    expect(buildBookingPayload(BOOKING)).toEqual({
      maDat: "booking-1",
      khachHang: "Nguyễn Văn A",
      soDienThoai: "0912345678",
      san: "Sân 1",
      ngay: "21/12/2026",
      gioBatDau: "18:00",
      gioKetThuc: "20:00",
      tongTien: "240.000đ",
      ghiChu: "Cần thuê 2 vợt",
    });
  });

  it("để ghi chú rỗng khi khách không nhập", () => {
    expect(buildBookingPayload({ ...BOOKING, note: null }).ghiChu).toBe("");
  });
});

describe("notifyNewBooking", () => {
  it("bỏ qua khi chưa cấu hình N8N_WEBHOOK_URL", async () => {
    vi.stubEnv("N8N_WEBHOOK_URL", "");
    expect(await notifyNewBooking(BOOKING)).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("gửi POST JSON kèm khoá bí mật", async () => {
    fetchMock.mockResolvedValue(new Response("{}", { status: 200 }));
    expect(await notifyNewBooking(BOOKING)).toBe(true);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://n8n.test/webhook/dat-san-moi");
    expect(init.method).toBe("POST");
    expect(init.headers["X-Webhook-Secret"]).toBe("khoa-thu");
    expect(JSON.parse(init.body)).toEqual(buildBookingPayload(BOOKING));
  });

  it("không ném lỗi khi n8n trả về lỗi", async () => {
    fetchMock.mockResolvedValue(new Response("", { status: 500 }));
    expect(await notifyNewBooking(BOOKING)).toBe(false);
    expect(console.error).toHaveBeenCalled();
  });

  it("không ném lỗi khi không kết nối được n8n", async () => {
    fetchMock.mockRejectedValue(new Error("ECONNREFUSED"));
    expect(await notifyNewBooking(BOOKING)).toBe(false);
    expect(console.error).toHaveBeenCalled();
  });
});
