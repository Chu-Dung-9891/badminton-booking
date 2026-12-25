import { describe, expect, it } from "vitest";
import { normalizePhone, safeNextPath, validateRegister } from "./auth-validation";

describe("normalizePhone", () => {
  it("bỏ khoảng trắng, dấu chấm, dấu gạch trong số điện thoại", () => {
    expect(normalizePhone("0912 345 678")).toBe("0912345678");
    expect(normalizePhone("0912.345.678")).toBe("0912345678");
    expect(normalizePhone("0912-345-678")).toBe("0912345678");
  });

  it("đổi đầu số +84 thành 0", () => {
    expect(normalizePhone("+84912345678")).toBe("0912345678");
    expect(normalizePhone("+84 912 345 678")).toBe("0912345678");
  });

  it("giữ nguyên số đã chuẩn", () => {
    expect(normalizePhone("0912345678")).toBe("0912345678");
  });
});

describe("validateRegister", () => {
  const validInput = {
    name: "Nguyễn Văn A",
    phone: "0912345678",
    email: "a@example.com",
    password: "matkhau123",
    confirmPassword: "matkhau123",
  };

  it("dữ liệu hợp lệ thì không có lỗi", () => {
    expect(validateRegister(validInput)).toEqual({});
  });

  it("email không bắt buộc", () => {
    expect(validateRegister({ ...validInput, email: "" })).toEqual({});
  });

  it("báo lỗi khi họ tên quá ngắn hoặc quá dài", () => {
    expect(validateRegister({ ...validInput, name: "A" }).name).toBeDefined();
    expect(validateRegister({ ...validInput, name: "A".repeat(101) }).name).toBeDefined();
  });

  it("báo lỗi khi số điện thoại không gồm 10 số bắt đầu bằng 0", () => {
    expect(validateRegister({ ...validInput, phone: "912345678" }).phone).toBeDefined();
    expect(validateRegister({ ...validInput, phone: "091234567" }).phone).toBeDefined();
    expect(validateRegister({ ...validInput, phone: "09123456789" }).phone).toBeDefined();
  });

  it("báo lỗi khi email sai định dạng", () => {
    expect(validateRegister({ ...validInput, email: "khong-phai-email" }).email).toBeDefined();
  });

  it("báo lỗi khi mật khẩu ngắn hơn 8 ký tự hoặc thiếu chữ/số", () => {
    expect(validateRegister({ ...validInput, password: "abc123", confirmPassword: "abc123" }).password).toBeDefined();
    expect(
      validateRegister({ ...validInput, password: "matkhauabc", confirmPassword: "matkhauabc" }).password,
    ).toBeDefined();
    expect(
      validateRegister({ ...validInput, password: "123456789", confirmPassword: "123456789" }).password,
    ).toBeDefined();
  });

  it("báo lỗi khi nhập lại mật khẩu không khớp", () => {
    const errors = validateRegister({ ...validInput, confirmPassword: "matkhau456" });
    expect(errors.confirmPassword).toBe("Mật khẩu nhập lại không khớp.");
  });
});

describe("safeNextPath", () => {
  it("cho phép đường dẫn nội bộ", () => {
    expect(safeNextPath("/lich-su")).toBe("/lich-su");
    expect(safeNextPath("/thanh-toan/abc?x=1")).toBe("/thanh-toan/abc?x=1");
  });

  it("chặn chuyển hướng ra ngoài (open redirect)", () => {
    expect(safeNextPath("https://evil.com")).toBe("/");
    expect(safeNextPath("//evil.com")).toBe("/");
    expect(safeNextPath("/\\evil.com")).toBe("/");
    expect(safeNextPath("javascript:alert(1)")).toBe("/");
  });

  it("dùng fallback khi giá trị không hợp lệ", () => {
    expect(safeNextPath(undefined)).toBe("/");
    expect(safeNextPath(null, "/lich-su")).toBe("/lich-su");
    expect(safeNextPath(123, "/san")).toBe("/san");
  });
});
