import {
  BOOKING_STATUS_BADGE,
  PAYMENT_STATUS_BADGE,
  type BookingStatusValue,
  type PaymentStatusValue,
} from "@/lib/payment";

const BADGE_BASE = "inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold";

export function BookingStatusBadge({ status }: { status: BookingStatusValue }) {
  const badge = BOOKING_STATUS_BADGE[status];
  return <span className={`${BADGE_BASE} ${badge.className}`}>{badge.label}</span>;
}

export function PaymentStatusBadge({ status }: { status: PaymentStatusValue }) {
  const badge = PAYMENT_STATUS_BADGE[status];
  return <span className={`${BADGE_BASE} ${badge.className}`}>{badge.label}</span>;
}
