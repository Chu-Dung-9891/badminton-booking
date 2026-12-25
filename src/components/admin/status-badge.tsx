import type { BookingStatus, PaymentStatus, Role } from "@/generated/prisma/client";

const BOOKING_STATUS_MAP: Record<BookingStatus, { label: string; className: string }> = {
  PENDING: { label: "Chờ xác nhận", className: "bg-amber-50 text-amber-700" },
  CONFIRMED: { label: "Đã xác nhận", className: "bg-green-100 text-green-700" },
  CANCELLED: { label: "Đã hủy", className: "bg-red-50 text-red-600" },
  COMPLETED: { label: "Hoàn thành", className: "bg-slate-100 text-slate-700" },
};

const PAYMENT_STATUS_MAP: Record<PaymentStatus, { label: string; className: string }> = {
  UNPAID: { label: "Chưa thanh toán", className: "bg-amber-50 text-amber-700" },
  PAID: { label: "Đã thanh toán", className: "bg-blue-50 text-blue-600" },
};

const ROLE_MAP: Record<Role, { label: string; className: string }> = {
  CUSTOMER: { label: "Khách hàng", className: "bg-slate-100 text-slate-700" },
  ADMIN: { label: "Quản trị viên", className: "bg-blue-50 text-blue-600" },
};

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  const info = BOOKING_STATUS_MAP[status];
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${info.className}`}>
      {info.label}
    </span>
  );
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const info = PAYMENT_STATUS_MAP[status];
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${info.className}`}>
      {info.label}
    </span>
  );
}

export function RoleBadge({ role }: { role: Role }) {
  const info = ROLE_MAP[role];
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${info.className}`}>
      {info.label}
    </span>
  );
}
