import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CancelBookingButton } from "@/components/payment/cancel-booking-button";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/payment/status-badge";
import { requireUser } from "@/lib/dal";
import { formatDateVN, formatTimeRange, formatVnd } from "@/lib/format";
import {
  canCancel,
  canPay,
  HISTORY_FILTERS,
  historyHref,
  matchesHistoryFilter,
  paginate,
  parseHistoryFilter,
  parsePage,
  shortBookingCode,
  type BookingStatusValue,
  type HistoryFilter,
  type PaymentMethodValue,
  type PaymentStatusValue,
} from "@/lib/payment";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Lịch sử đặt sân | Cầu Lông Pro" };

type HistoryPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

type HistoryBooking = {
  id: string;
  startTime: Date;
  endTime: Date;
  totalPrice: number;
  status: BookingStatusValue;
  paymentMethod: PaymentMethodValue;
  paymentStatus: PaymentStatusValue;
  note: string | null;
  court: { name: string };
};

const PRIMARY_BUTTON =
  "inline-flex h-11 items-center justify-center rounded-[10px] bg-green-600 px-5 text-sm font-medium text-white transition hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-600/30";
const PRIMARY_SMALL_BUTTON =
  "inline-flex h-11 items-center justify-center whitespace-nowrap rounded-[10px] bg-green-600 px-4 text-sm font-medium text-white transition hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-600/30 lg:h-10";
const SECONDARY_SMALL_BUTTON =
  "inline-flex h-11 items-center justify-center whitespace-nowrap rounded-[10px] border border-slate-300 bg-white px-4 text-sm font-medium text-slate-900 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-green-600/30 lg:h-10";
const CHIP_BASE =
  "inline-flex items-center rounded-full px-3.5 py-2 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-green-600/30";

export default function HistoryPage({ searchParams }: HistoryPageProps) {
  return (
    <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 lg:px-20 lg:py-8">
      <Suspense fallback={<HistorySkeleton />}>
        <HistoryContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

function HistorySkeleton() {
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-4 lg:gap-6">
      <span className="sr-only">Đang tải lịch sử đặt sân…</span>
      <div className="flex flex-col gap-2">
        <div className="h-9 w-56 animate-pulse rounded-[10px] bg-slate-200" />
        <div className="h-[22px] w-80 max-w-full animate-pulse rounded-[10px] bg-slate-200" />
      </div>
      <div className="flex gap-2 overflow-hidden">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="h-10 w-24 shrink-0 animate-pulse rounded-full bg-slate-200" />
        ))}
      </div>
      <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white" />
    </div>
  );
}

async function HistoryContent({ searchParams }: HistoryPageProps) {
  const user = await requireUser("/lich-su");
  const params = await searchParams;
  const filter = parseHistoryFilter(params.loc);
  const requestedPage = parsePage(params.trang);

  const bookings = await prisma.booking.findMany({
    where: { userId: user.id },
    select: {
      id: true,
      startTime: true,
      endTime: true,
      totalPrice: true,
      status: true,
      paymentMethod: true,
      paymentStatus: true,
      note: true,
      court: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const now = new Date();
  const filtered = bookings.filter((booking) => matchesHistoryFilter(booking, filter, now));
  const { items, page, totalPages, total } = paginate(filtered, requestedPage);
  const hasAnyBooking = bookings.length > 0;

  return (
    <div className="flex flex-col gap-4 lg:gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Tài khoản của bạn</p>
          <h1 className="mt-1 text-2xl font-bold leading-8 text-slate-900 lg:text-[28px] lg:leading-9">Lịch sử đặt sân</h1>
          <p className="mt-1 text-sm leading-[22px] text-slate-700">
            Theo dõi các lượt đặt sân, thanh toán và hủy đặt khi cần.
          </p>
        </div>
        <Link href="/san" className={`${PRIMARY_BUTTON} w-full sm:w-auto`}>
          Đặt sân mới
        </Link>
      </div>

      {!hasAnyBooking ? (
        <EmptyHistory />
      ) : (
        <>
          <div
            className="flex gap-2 overflow-x-auto pb-1 lg:flex-wrap lg:overflow-visible"
            role="navigation"
            aria-label="Lọc lịch sử đặt sân"
          >
            {HISTORY_FILTERS.map((item) => {
              const active = item.value === filter;
              return (
                <Link
                  key={item.value}
                  href={historyHref(item.value)}
                  aria-current={active ? "page" : undefined}
                  className={`${CHIP_BASE} shrink-0 ${
                    active
                      ? "bg-green-600 text-white"
                      : "border border-slate-300 bg-white text-slate-700 hover:border-green-600 hover:text-green-700"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          {total === 0 ? (
            <EmptyFilter filter={filter} />
          ) : (
            <>
              <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white lg:block">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[920px] border-collapse text-left text-sm">
                    <thead className="border-b border-slate-200 bg-slate-100">
                      <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        <th scope="col" className="px-4 py-3">Mã đặt</th>
                        <th scope="col" className="px-4 py-3">Sân</th>
                        <th scope="col" className="px-4 py-3">Ngày</th>
                        <th scope="col" className="px-4 py-3">Giờ</th>
                        <th scope="col" className="px-4 py-3 text-right">Tổng tiền</th>
                        <th scope="col" className="px-4 py-3">Trạng thái</th>
                        <th scope="col" className="px-4 py-3">Thanh toán</th>
                        <th scope="col" className="px-4 py-3 text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {items.map((booking) => {
                        const payable = canPay(booking);
                        const cancellable = canCancel(booking, now);
                        return (
                          <tr key={booking.id} className="align-middle hover:bg-slate-50">
                            <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-900">
                              #{shortBookingCode(booking.id)}
                            </td>
                            <td className="px-4 py-3 font-medium text-slate-900">{booking.court.name}</td>
                            <td className="whitespace-nowrap px-4 py-3 text-slate-700">{formatDateVN(booking.startTime)}</td>
                            <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                              {formatTimeRange(booking.startTime, booking.endTime)}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-slate-900">
                              {formatVnd(booking.totalPrice)}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3">
                              <BookingStatusBadge status={booking.status} />
                            </td>
                            <td className="whitespace-nowrap px-4 py-3">
                              <PaymentStatusBadge status={booking.paymentStatus} />
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex flex-wrap items-center justify-end gap-2">
                                {payable && (
                                  <Link href={`/thanh-toan/${booking.id}`} className={PRIMARY_SMALL_BUTTON}>
                                    Thanh toán
                                  </Link>
                                )}
                                <CancelBookingButton
                                  bookingId={booking.id}
                                  courtName={booking.court.name}
                                  timeLabel={`${formatTimeRange(booking.startTime, booking.endTime)} ngày ${formatDateVN(booking.startTime)}`}
                                  paid={booking.paymentStatus === "PAID"}
                                  canCancel={cancellable}
                                />
                                {!payable && (
                                  <Link href={`/thanh-toan/${booking.id}`} className={SECONDARY_SMALL_BUTTON}>
                                    Xem
                                  </Link>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <HistoryFooter
                  filter={filter}
                  page={page}
                  totalPages={totalPages}
                  total={total}
                  className="border-t border-slate-200 px-4 py-3"
                />
              </div>

              <div className="flex flex-col gap-4 lg:hidden">
                {items.map((booking) => (
                  <HistoryBookingCard key={booking.id} booking={booking} now={now} />
                ))}
                <HistoryFooter
                  filter={filter}
                  page={page}
                  totalPages={totalPages}
                  total={total}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-3"
                />
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

function HistoryBookingCard({ booking, now }: { booking: HistoryBooking; now: Date }) {
  const payable = canPay(booking);
  const cancellable = canCancel(booking, now);

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_4px_16px_rgba(0,0,0,0.07)]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">#{shortBookingCode(booking.id)}</p>
          <h2 className="mt-1 break-words text-base font-semibold text-slate-900">{booking.court.name}</h2>
        </div>
        <BookingStatusBadge status={booking.status} />
      </div>

      <dl className="mt-4 flex flex-col gap-3 border-t border-slate-200 pt-4 text-sm">
        <div className="flex items-start justify-between gap-3">
          <dt className="text-slate-500">Ngày · Giờ</dt>
          <dd className="text-right font-medium text-slate-900">
            {formatDateVN(booking.startTime)} · {formatTimeRange(booking.startTime, booking.endTime)}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="text-slate-500">Tổng tiền</dt>
          <dd className="font-semibold text-green-700">{formatVnd(booking.totalPrice)}</dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="text-slate-500">Thanh toán</dt>
          <dd>
            <PaymentStatusBadge status={booking.paymentStatus} />
          </dd>
        </div>
      </dl>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-4">
        {payable && (
          <Link href={`/thanh-toan/${booking.id}`} className={`${PRIMARY_SMALL_BUTTON} flex-1`}>
            Thanh toán
          </Link>
        )}
        <CancelBookingButton
          bookingId={booking.id}
          courtName={booking.court.name}
          timeLabel={`${formatTimeRange(booking.startTime, booking.endTime)} ngày ${formatDateVN(booking.startTime)}`}
          paid={booking.paymentStatus === "PAID"}
          canCancel={cancellable}
          className="flex-1"
        />
        {!payable && (
          <Link href={`/thanh-toan/${booking.id}`} className={`${SECONDARY_SMALL_BUTTON} flex-1`}>
            Xem
          </Link>
        )}
      </div>
    </article>
  );
}

function HistoryFooter({
  filter,
  page,
  totalPages,
  total,
  className,
}: {
  filter: HistoryFilter;
  page: number;
  totalPages: number;
  total: number;
  className: string;
}) {
  return (
    <div className={`flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between ${className}`}>
      <p className="text-xs leading-[18px] text-slate-500">
        Tổng cộng {total} lượt đặt · Trang {page} / {totalPages}
      </p>
      {totalPages > 1 && <Pagination filter={filter} page={page} totalPages={totalPages} />}
    </div>
  );
}

function EmptyHistory() {
  return (
    <section aria-labelledby="empty-history-title" className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-10 text-center lg:px-6 lg:py-12">
      <span className="mx-auto grid size-14 place-items-center rounded-full bg-green-50 text-green-700">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-7" aria-hidden="true">
          <rect x="4" y="5" width="16" height="16" rx="2" />
          <path d="M8 3v4M16 3v4M4 10h16" strokeLinecap="round" />
        </svg>
      </span>
      <h2 id="empty-history-title" className="mt-4 text-xl font-semibold text-slate-900">
        Bạn chưa đặt sân nào
      </h2>
      <p className="mx-auto mt-1 max-w-md text-sm leading-[22px] text-slate-500">
        Các lượt đặt sân của bạn sẽ xuất hiện tại đây để bạn theo dõi trạng thái và thanh toán.
      </p>
      <Link href="/san" className={`${PRIMARY_BUTTON} mt-5`}>
        Đặt sân ngay
      </Link>
    </section>
  );
}

function EmptyFilter({ filter }: { filter: HistoryFilter }) {
  const label = HISTORY_FILTERS.find((item) => item.value === filter)?.label ?? "Tất cả";
  return (
    <section aria-labelledby="empty-filter-title" className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-8 text-center lg:px-6 lg:py-10">
      <h2 id="empty-filter-title" className="text-xl font-semibold text-slate-900">
        Không có lượt đặt nào trong mục “{label}”
      </h2>
      <p className="mx-auto mt-1 max-w-md text-sm leading-[22px] text-slate-500">
        Thử chọn bộ lọc khác để xem các lượt đặt sân còn lại của bạn.
      </p>
      <Link href="/lich-su" className={`${SECONDARY_SMALL_BUTTON} mt-5`}>
        Xem tất cả lượt đặt
      </Link>
    </section>
  );
}

function Pagination({
  filter,
  page,
  totalPages,
}: {
  filter: HistoryFilter;
  page: number;
  totalPages: number;
}) {
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);
  const navButton =
    "inline-flex h-9 min-w-9 items-center justify-center rounded-[10px] border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-green-600/30";
  const disabledButton =
    "inline-flex h-9 min-w-9 items-center justify-center rounded-[10px] border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-400";

  return (
    <nav aria-label="Phân trang lịch sử đặt sân" className="flex flex-wrap items-center gap-2">
      {page > 1 ? (
        <Link href={historyHref(filter, page - 1)} className={navButton} rel="prev">
          Trước
        </Link>
      ) : (
        <span className={disabledButton} aria-disabled="true">
          Trước
        </span>
      )}

      {pages.map((item) => {
        const active = item === page;
        return (
          <Link
            key={item}
            href={historyHref(filter, item)}
            aria-current={active ? "page" : undefined}
            aria-label={`Trang ${item}`}
            className={
              active
                ? "inline-flex h-9 min-w-9 items-center justify-center rounded-[10px] bg-green-600 px-3 text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-green-600/30"
                : navButton
            }
          >
            {item}
          </Link>
        );
      })}

      {page < totalPages ? (
        <Link href={historyHref(filter, page + 1)} className={navButton} rel="next">
          Sau
        </Link>
      ) : (
        <span className={disabledButton} aria-disabled="true">
          Sau
        </span>
      )}
    </nav>
  );
}
