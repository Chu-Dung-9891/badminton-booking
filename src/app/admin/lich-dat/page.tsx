import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import type { BookingStatus } from "@/generated/prisma/client";
import { BookingActions } from "@/components/admin/booking-actions";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/admin/status-badge";
import { getTodayVNDateStr, getVNDayRange, normalizeVNDateStr } from "@/lib/admin-utils";
import { requireAdmin } from "@/lib/dal";
import { formatDateVN, formatTimeRange, formatVnd } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Lịch đặt sân | Quản trị Cầu Lông Pro" };

const STATUS_FILTERS: Array<{ value: "" | BookingStatus; label: string }> = [
  { value: "", label: "Tất cả" },
  { value: "PENDING", label: "Chờ xác nhận" },
  { value: "CONFIRMED", label: "Đã xác nhận" },
  { value: "COMPLETED", label: "Hoàn thành" },
  { value: "CANCELLED", label: "Đã hủy" },
];

function isValidStatus(value?: string): value is BookingStatus {
  return value === "PENDING" || value === "CONFIRMED" || value === "COMPLETED" || value === "CANCELLED";
}

function BookingsSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="h-9 w-52 rounded-[10px] bg-slate-200 animate-pulse" />
      <div className="h-24 rounded-2xl border border-slate-200 bg-white p-4 animate-pulse" />
      <div className="h-80 rounded-2xl border border-slate-200 bg-white p-4 animate-pulse" />
    </div>
  );
}

async function BookingsContent({
  searchParams,
}: {
  searchParams: Promise<{ ngay?: string; trangThai?: string }>;
}) {
  await requireAdmin("/admin/lich-dat");

  const params = await searchParams;
  const todayStr = getTodayVNDateStr();
  const selectedDate = normalizeVNDateStr(params.ngay);
  const selectedStatus = isValidStatus(params.trangThai) ? params.trangThai : "";

  const { start, end } = getVNDayRange(selectedDate);

  const bookings = await prisma.booking.findMany({
    where: {
      startTime: { gte: start, lt: end },
      ...(selectedStatus ? { status: selectedStatus } : {}),
    },
    orderBy: [{ startTime: "asc" }, { createdAt: "desc" }],
    include: {
      user: { select: { id: true, name: true, phone: true } },
      court: { select: { name: true } },
    },
  });

  function buildFilterUrl(nextDate: string, nextStatus: string) {
    const sp = new URLSearchParams();
    if (nextDate) sp.set("ngay", nextDate);
    if (nextStatus) sp.set("trangThai", nextStatus);
    const qs = sp.toString();
    return qs ? `/admin/lich-dat?${qs}` : "/admin/lich-dat";
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl lg:text-[28px] lg:leading-9 font-bold text-slate-900">Lịch đặt sân</h1>
        <p className="mt-1 text-sm text-slate-500">
          Quản lý, xác nhận, thu tiền và cập nhật trạng thái các lượt đặt theo ngày.
        </p>
      </div>

      {/* Bộ lọc ngày & chip trạng thái */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 lg:p-6">
        <form method="get" action="/admin/lich-dat" className="flex flex-wrap items-end gap-3">
          {selectedStatus && <input type="hidden" name="trangThai" value={selectedStatus} />}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="filter-ngay" className="text-xs font-semibold text-slate-700">
              Chọn ngày
            </label>
            <input
              id="filter-ngay"
              type="date"
              name="ngay"
              defaultValue={selectedDate}
              className="h-11 rounded-[10px] border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/30"
            />
          </div>
          <button
            type="submit"
            className="h-11 rounded-[10px] bg-green-600 px-5 text-sm font-medium text-white transition hover:bg-green-700"
          >
            Xem lịch
          </button>
          {selectedDate !== todayStr && (
            <Link
              href={buildFilterUrl(todayStr, selectedStatus)}
              className="inline-flex h-11 items-center rounded-[10px] border border-slate-300 bg-white px-4 text-sm font-medium text-slate-900 transition hover:bg-slate-50"
            >
              Hôm nay
            </Link>
          )}
        </form>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {STATUS_FILTERS.map((chip) => {
            const active = selectedStatus === chip.value;
            return (
              <Link
                key={chip.label}
                href={buildFilterUrl(selectedDate, chip.value)}
                className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-2 text-sm transition ${
                  active
                    ? "bg-green-600 font-medium text-white"
                    : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {chip.label}
              </Link>
            );
          })}
        </div>
      </div>

      {bookings.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Không có lượt đặt sân nào trong ngày {formatDateVN(start)}
          {selectedStatus ? " với trạng thái đã chọn" : ""}.
        </div>
      ) : (
        <>
          {/* Bảng desktop */}
          <div className="hidden lg:block rounded-xl border border-slate-200 bg-white overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Khách hàng</th>
                  <th className="px-4 py-3">Sân</th>
                  <th className="px-4 py-3">Khung giờ</th>
                  <th className="px-4 py-3">Tổng tiền</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3">Thanh toán</th>
                  <th className="px-4 py-3">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking.id} className="border-t border-slate-200 hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/nguoi-dung/${booking.user.id}`}
                        className="font-semibold text-slate-900 hover:text-green-700"
                      >
                        {booking.user.name}
                      </Link>
                      <p className="text-xs text-slate-500">{booking.user.phone}</p>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-700">{booking.court.name}</td>
                    <td className="px-4 py-3 text-slate-700">
                      <p className="font-medium">{formatTimeRange(booking.startTime, booking.endTime)}</p>
                      <p className="text-xs text-slate-500">{formatDateVN(booking.startTime)}</p>
                    </td>
                    <td className="px-4 py-3 font-semibold text-green-700">{formatVnd(booking.totalPrice)}</td>
                    <td className="px-4 py-3">
                      <BookingStatusBadge status={booking.status} />
                    </td>
                    <td className="px-4 py-3">
                      <PaymentStatusBadge status={booking.paymentStatus} />
                    </td>
                    <td className="px-4 py-3">
                      <BookingActions
                        bookingId={booking.id}
                        status={booking.status}
                        paymentStatus={booking.paymentStatus}
                        customerName={booking.user.name}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Danh sách thẻ mobile */}
          <div className="flex flex-col gap-3 lg:hidden">
            {bookings.map((booking) => (
              <div key={booking.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Link
                      href={`/admin/nguoi-dung/${booking.user.id}`}
                      className="text-base font-semibold text-slate-900 hover:text-green-700"
                    >
                      {booking.user.name}
                    </Link>
                    <p className="text-xs text-slate-500">{booking.user.phone}</p>
                  </div>
                  <BookingStatusBadge status={booking.status} />
                </div>

                <div className="mt-3 flex flex-col gap-1.5 text-sm text-slate-700">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Sân:</span>
                    <span className="font-medium">{booking.court.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Giờ:</span>
                    <span>
                      {formatDateVN(booking.startTime)} · {formatTimeRange(booking.startTime, booking.endTime)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Tổng tiền:</span>
                    <span className="font-semibold text-green-700">{formatVnd(booking.totalPrice)}</span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-slate-500">Thanh toán:</span>
                    <PaymentStatusBadge status={booking.paymentStatus} />
                  </div>
                </div>

                <div className="mt-4 border-t border-slate-200 pt-3">
                  <BookingActions
                    bookingId={booking.id}
                    status={booking.status}
                    paymentStatus={booking.paymentStatus}
                    customerName={booking.user.name}
                  />
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function AdminBookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ ngay?: string; trangThai?: string }>;
}) {
  return (
    <Suspense fallback={<BookingsSkeleton />}>
      <BookingsContent searchParams={searchParams} />
    </Suspense>
  );
}
