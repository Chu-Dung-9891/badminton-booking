// Kiểm tra dữ liệu form đăng ký/đăng nhập (dùng phía server).

export type FieldErrors = Partial<
  Record<"name" | "phone" | "email" | "password" | "confirmPassword", string>
>;

export type AuthFormState =
  | { errors?: FieldErrors; message?: string; values?: Record<string, string> }
  | undefined;

const PHONE_REGEX = /^0\d{9}$/; // số di động VN: 10 số, bắt đầu bằng 0
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizePhone(raw: string): string {
  return raw.replace(/[\s.-]/g, "").replace(/^\+84/, "0");
}

export function validateRegister(input: {
  name: string;
  phone: string;
  email: string;
  password: string;
  confirmPassword: string;
}): FieldErrors {
  const errors: FieldErrors = {};
  if (input.name.length < 2) errors.name = "Vui lòng nhập họ tên (ít nhất 2 ký tự).";
  if (input.name.length > 100) errors.name = "Họ tên quá dài.";
  if (!PHONE_REGEX.test(input.phone)) errors.phone = "Số điện thoại phải gồm 10 số, bắt đầu bằng 0.";
  if (input.email && !EMAIL_REGEX.test(input.email)) errors.email = "Email không hợp lệ.";
  if (input.password.length < 8) errors.password = "Mật khẩu cần ít nhất 8 ký tự.";
  else if (!/[A-Za-z]/.test(input.password) || !/\d/.test(input.password))
    errors.password = "Mật khẩu cần có cả chữ và số.";
  if (input.confirmPassword !== input.password)
    errors.confirmPassword = "Mật khẩu nhập lại không khớp.";
  return errors;
}

/** Chỉ cho phép chuyển hướng về đường dẫn nội bộ, tránh open redirect. */
export function safeNextPath(next: unknown, fallback = "/"): string {
  if (typeof next !== "string") return fallback;
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  return next;
}
