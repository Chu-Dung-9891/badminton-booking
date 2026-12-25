import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PaymentPanel } from "@/components/payment/payment-panel";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/payment/status-badge";
import { requireUser } from "@/lib/dal";
import { formatDateVN, formatTimeRange, formatTimeVN, formatVnd } from "@/lib/format";
import {
  isAwaitingPayment,
  PAYMENT_METHOD_LABEL,
  shortBookingCode,
  type BookingStatusValue,
  type PaymentMethodValue,
  type PaymentStatusValue,
} from "@/lib/payment";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Thanh toán | Cầu Lông Pro" };

type PaymentPageProps = {
  params: Promise<{ id: string }>;
};

const CARD =
  "rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_4px_16px_rgba(0,0,0,0.07)] lg:p-6";
const PRIMARY_BUTTON =
  "inline-flex h-11 items-center justify-center rounded-[10px] bg-green-600 px-5 text-sm font-medium text-white transition hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-600/30";
const SECONDARY_BUTTON =
  "inline-flex h-11 items-center justify-center rounded-[10px] border border-slate-300 bg-white px-5 text-sm font-medium text-slate-900 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-green-600/30";

function CheckCircleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="m8.5 12.5 2.5 2.5 4.5-5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function InfoIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5" strokeLinecap="round" />
      <path d="M12 7.5h.01" strokeLinecap="round" />
    </svg>
  );
}

export default function PaymentPage({ params }: PaymentPageProps) {
  return (
    <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 lg:px-20 lg:py-8">
      <Suspense fallback={<PaymentSkeleton />}>
        <PaymentContent params={params} />
      </Suspense>
    </main>
  );
}

function PaymentSkeleton() {
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-4 lg:gap-6">
      <span className="sr-only">Đang tải thông tin đặt sân…</span>
      <div className="flex flex-col gap-2">
        <div className="h-9 w-48 animate-pulse rounded-[10px] bg-slate-200" />
        <div className="h-[22px] w-72 max-w-full animate-pulse rounded-[10px] bg-slate-200" />
      </div>
      <div className="grid gap-4 lg:grid-cols-[360px_minmax(0,1fr)] lg:gap-6">
        <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      </div>
    </div>
  );
}

type BookingSummary = {
  id: string;
  courtName: string;
  startTime: Date;
  endTime: Date;
  totalPrice: number;
  status: BookingStatusValue;
  paymentStatus: PaymentStatusValue;
  paymentMethod: PaymentMethodValue;
  paidAt: Date | null;
  note: string | null;
};

async function PaymentContent({ params }: PaymentPageProps) {
  const { id } = await params;
  const user = await requireUser(`/thanh-toan/${id}`);

  const booking = await prisma.booking.findUnique({
    where: { id },
    select: {
      id: true,
      userId: true,
      startTime: true,
      endTime: true,
      totalPrice: true,
      status: true,
      paymentMethod: true,
      paymentStatus: true,
      paidAt: true,
      note: true,
      court: { select: { name: true } },
    },
  });
  if (!booking || booking.userId !== user.id) notFound();

  const summary: BookingSummary = {
    id: booking.id,
    courtName: booking.court.name,
    startTime: booking.startTime,
    endTime: booking.endTime,
    totalPrice: booking.totalPrice,
    status: booking.status,
    paymentStatus: booking.paymentStatus,
    paymentMethod: booking.paymentMethod,
    paidAt: booking.paidAt,
    note: booking.note,
  };

  const awaiting = isAwaitingPayment(summary);

  return (
    <div className="flex flex-col gap-4 lg:gap-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Đặt sân cầu lông</p>
        <h1 className="mt-1 text-2xl font-bold leading-8 text-slate-900 lg:text-[28px] lg:leading-9">Thanh toán</h1>
        <p className="mt-1 text-sm leading-[22px] text-slate-700">
          {awaiting
            ? "Chọn cách thanh toán và hoàn tất để giữ khung giờ đã đặt."
            : "Thông tin lượt đặt sân của bạn."}
        </p>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[360px_minmax(0,1fr)] lg:gap-6">
        <BookingSummaryCard booking={summary} />

        <div className="min-w-0">
          {summary.status === "CANCELLED" ? (
            <CancelledNotice booking={summary} />
          ) : summary.paymentStatus === "PAID" ? (
            <PaidNotice booking={summary} />
          ) : summary.status === "COMPLETED" ? (
            <CompletedNotice />
          ) : awaiting ? (
            <PaymentPanel
              bookingId={summary.id}
              initialMethod={summary.paymentMethod}
              totalPrice={summary.totalPrice}
            />
          ) : (
            <CompletedNotice />
          )}
        </div>
      </div>
    </div>
  );
}

function BookingSummaryCard({ booking }: { booking: BookingSummary }) {
  return (
    <aside aria-labelledby="booking-summary-title" className={`${CARD} flex flex-col gap-4`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Thông tin đặt sân</p>
          <h2 id="booking-summary-title" className="mt-1 text-xl font-semibold text-slate-900">
            {booking.courtName}
          </h2>
        </div>
        <span className="inline-flex items-center whitespace-nowrap rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
          #{shortBookingCode(booking.id)}
        </span>
      </div>

      <dl className="flex flex-col gap-3 border-t border-slate-200 pt-4 text-sm">
        <div className="flex items-start justify-between gap-3">
          <dt className="text-slate-500">Ngày</dt>
          <dd className="text-right font-medium text-slate-900">{formatDateVN(booking.startTime)}</dd>
        </div>
        <div className="flex items-start justify-between gap-3">
          <dt className="text-slate-500">Giờ</dt>
          <dd className="text-right font-medium text-slate-900">{formatTimeRange(booking.startTime, booking.endTime)}</dd>
        </div>
        <div className="flex items-start justify-between gap-3">
          <dt className="text-slate-500">Trạng thái</dt>
          <dd className="text-right">
            <BookingStatusBadge status={booking.status} />
          </dd>
        </div>
        <div className="flex items-start justify-between gap-3">
          <dt className="text-slate-500">Thanh toán</dt>
          <dd className="text-right">
            <PaymentStatusBadge status={booking.paymentStatus} />
          </dd>
        </div>
        {booking.note?.trim() && (
          <div className="flex items-start justify-between gap-3">
            <dt className="shrink-0 text-slate-500">Ghi chú</dt>
            <dd className="text-right text-slate-700">{booking.note}</dd>
          </div>
        )}
      </dl>

      <div className="flex items-center justify-between gap-3 border-t border-slate-200 pt-4">
        <span className="text-sm font-medium text-slate-700">Tổng tiền</span>
        <span className="text-xl font-semibold text-green-700">{formatVnd(booking.totalPrice)}</span>
      </div>

      <p className="text-xs leading-[18px] text-slate-500">
        Vui lòng có mặt đúng giờ và xuất trình mã đặt <span className="font-medium text-slate-700">#{shortBookingCode(booking.id)}</span> khi
        thanh toán tại sân.
      </p>
    </aside>
  );
}

function PaidNotice({ booking }: { booking: BookingSummary }) {
  return (
    <section aria-labelledby="paid-title" className={`${CARD} flex flex-col gap-4`}>
      <div className="flex items-start gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-green-600 text-white">
          <CheckCircleIcon className="size-7" />
        </span>
        <div>
          <h2 id="paid-title" className="text-xl font-semibold text-slate-900">
            Thanh toán thành công
          </h2>
          <p className="mt-1 text-sm leading-[22px] text-slate-700">
            Lượt đặt đã được thanh toán bằng {PAYMENT_METHOD_LABEL[booking.paymentMethod]} và được xác nhận.
            Lượt đặt không thể thanh toán lại.
          </p>
        </div>
      </div>

      <dl className="flex flex-col gap-3 rounded-[10px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-slate-500">Phương thức</dt>
          <dd className="font-medium text-slate-900">{PAYMENT_METHOD_LABEL[booking.paymentMethod]}</dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="text-slate-500">Số tiền</dt>
          <dd className="font-semibold text-green-700">{formatVnd(booking.totalPrice)}</dd>
        </div>
        {booking.paidAt && (
          <div className="flex items-center justify-between gap-3">
            <dt className="text-slate-500">Thời gian thanh toán</dt>
            <dd className="font-medium text-slate-900">
              {formatTimeVN(booking.paidAt)} · {formatDateVN(booking.paidAt)}
            </dd>
          </div>
        )}
      </dl>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Link href="/san" className={SECONDARY_BUTTON}>
          Đặt sân khác
        </Link>
        <Link href="/lich-su" className={PRIMARY_BUTTON}>
          Xem lịch sử đặt
        </Link>
      </div>
    </section>
  );
}

function CancelledNotice({ booking }: { booking: BookingSummary }) {
  return (
    <section aria-labelledby="cancelled-title" className="flex flex-col gap-4 rounded-2xl border border-red-600/20 bg-red-50 p-4 lg:p-6">
      <div className="flex items-start gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-white text-red-600">
          <InfoIcon className="size-7" />
        </span>
        <div>
          <h2 id="cancelled-title" className="text-xl font-semibold text-red-600">
            Lượt đặt đã bị hủy
          </h2>
          <p className="mt-1 text-sm leading-[22px] text-slate-700">
            Lượt đặt sân này đã bị hủy nên không thể thanh toán. Khung giờ đã được mở lại cho người khác.
            {booking.paymentStatus === "PAID" &&
              " Khoản phí đã thanh toán sẽ được hoàn trả tại quầy khi bạn tới hoặc liên hệ chủ sân."}
          </p>
        </div>
      </div>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Link href="/lich-su" className={SECONDARY_BUTTON}>
          Xem lịch sử đặt
        </Link>
        <Link href="/san" className={PRIMARY_BUTTON}>
          Đặt sân khác
        </Link>
      </div>
    </section>
  );
}

function CompletedNotice() {
  return (
    <section aria-labelledby="closed-title" className={`${CARD} flex flex-col gap-4`}>
      <div className="flex items-start gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-700">
          <InfoIcon className="size-7" />
        </span>
        <div>
          <h2 id="closed-title" className="text-xl font-semibold text-slate-900">
            Lượt đặt không còn chờ thanh toán
          </h2>
          <p className="mt-1 text-sm leading-[22px] text-slate-700">
            Lượt đặt sân này đã kết thúc hoặc không còn ở trạng thái có thể thanh toán trực tuyến. Vui lòng
            thanh toán tại quầy nếu bạn chưa trả phí.
          </p>
        </div>
      </div>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Link href="/san" className={SECONDARY_BUTTON}>
          Đặt sân khác
        </Link>
        <Link href="/lich-su" className={PRIMARY_BUTTON}>
          Xem lịch sử đặt
        </Link>
      </div>
    </section>
  );
}
