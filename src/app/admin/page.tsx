import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/admin/status-badge";
import {
  calcPercentDelta,
  getTodayVNDateStr,
  getVNDayOfWeek,
  getVNDayRange,
  getVNMonthRanges,
  shiftVNDateStr,
} from "@/lib/admin-utils";
import { requireAdmin } from "@/lib/dal";
import { formatDateVN, formatTimeRange, formatVnd } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Tổng quan | Quản trị Cầu Lông Pro" };

function sumOpenMinutesForDay(
  courts: Array<{
    prices: Array<{ dayOfWeek: number | null; startMinute: number; endMinute: number }>;
  }>,
  dow: number,
): number {
  let totalMinutes = 0;
  for (const court of courts) {
    // Ưu tiên rule theo đúng thứ; nếu sân không có rule riêng cho thứ đó thì lấy rule mặc định (dayOfWeek = null)
    const specific = court.prices.filter((p) => p.dayOfWeek === dow);
    const rules = specific.length > 0 ? specific : court.prices.filter((p) => p.dayOfWeek === null);
    for (const r of rules) {
      if (r.endMinute > r.startMinute) {
        totalMinutes += r.endMinute - r.startMinute;
      }
    }
  }
  return totalMinutes;
}

function DeltaBadge({ delta, compareLabel }: { delta: number | null; compareLabel: string }) {
  if (delta === null) {
    return <span className="text-xs font-medium text-slate-500">Mới {compareLabel}</span>;
  }
  if (delta > 0) {
    return (
      <span className="text-xs font-semibold text-green-700">
        ↑ +{delta}% <span className="font-normal text-slate-500">{compareLabel}</span>
      </span>
    );
  }
  if (delta < 0) {
    return (
      <span className="text-xs font-semibold text-red-600">
        ↓ {delta}% <span className="font-normal text-slate-500">{compareLabel}</span>
      </span>
    );
  }
  return (
    <span className="text-xs font-medium text-slate-500">
      0% {compareLabel}
    </span>
  );
}

function OverviewSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="h-9 w-48 rounded-[10px] bg-slate-200 animate-pulse" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-32 rounded-2xl border border-slate-200 bg-white p-4 lg:p-6 animate-pulse" />
        ))}
      </div>
      <div className="h-72 rounded-2xl border border-slate-200 bg-white p-4 lg:p-6 animate-pulse" />
    </div>
  );
}

async function OverviewContent() {
  await requireAdmin("/admin");

  const todayStr = getTodayVNDateStr();
  const yesterdayStr = shiftVNDateStr(todayStr, -1);
  const sevenDaysAgoStr = shiftVNDateStr(todayStr, -6);

  const todayRange = getVNDayRange(todayStr);
  const yesterdayRange = getVNDayRange(yesterdayStr);
  const sevenDaysRange = {
    start: getVNDayRange(sevenDaysAgoStr).start,
    end: todayRange.end,
  };
  const monthRanges = getVNMonthRanges(todayStr);

  const revenueFilter = {
    OR: [{ paymentStatus: "PAID" as const }, { status: "COMPLETED" as const }],
  };

  const [
    todayRevenueAgg,
    yesterdayRevenueAgg,
    monthRevenueAgg,
    prevMonthRevenueAgg,
    todayBookingCount,
    yesterdayBookingCount,
    activeCourts,
    todayAndYesterdayBookings,
    sevenDayRevenueBookings,
    recentBookings,
  ] = await Promise.all([
    prisma.booking.aggregate({
      where: { ...revenueFilter, startTime: { gte: todayRange.start, lt: todayRange.end } },
      _sum: { totalPrice: true },
    }),
    prisma.booking.aggregate({
      where: { ...revenueFilter, startTime: { gte: yesterdayRange.start, lt: yesterdayRange.end } },
      _sum: { totalPrice: true },
    }),
    prisma.booking.aggregate({
      where: { ...revenueFilter, startTime: { gte: monthRanges.currentStart, lt: monthRanges.currentEnd } },
      _sum: { totalPrice: true },
    }),
    prisma.booking.aggregate({
      where: { ...revenueFilter, startTime: { gte: monthRanges.prevStart, lt: monthRanges.prevEnd } },
      _sum: { totalPrice: true },
    }),
    prisma.booking.count({
      where: {
        status: { not: "CANCELLED" },
        startTime: { gte: todayRange.start, lt: todayRange.end },
      },
    }),
    prisma.booking.count({
      where: {
        status: { not: "CANCELLED" },
        startTime: { gte: yesterdayRange.start, lt: yesterdayRange.end },
      },
    }),
    prisma.court.findMany({
      where: { isActive: true },
      select: {
        id: true,
        prices: { select: { dayOfWeek: true, startMinute: true, endMinute: true } },
      },
    }),
    prisma.booking.findMany({
      where: {
        status: { not: "CANCELLED" },
        startTime: { gte: yesterdayRange.start, lt: todayRange.end },
      },
      select: { startTime: true, endTime: true },
    }),
    prisma.booking.findMany({
      where: {
        ...revenueFilter,
        startTime: { gte: sevenDaysRange.start, lt: sevenDaysRange.end },
      },
      select: { startTime: true, totalPrice: true },
    }),
    prisma.booking.findMany({
      take: 8,
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { id: true, name: true, phone: true } },
        court: { select: { name: true } },
      },
    }),
  ]);

  const todayRevenue = todayRevenueAgg._sum.totalPrice ?? 0;
  const yesterdayRevenue = yesterdayRevenueAgg._sum.totalPrice ?? 0;
  const monthRevenue = monthRevenueAgg._sum.totalPrice ?? 0;
  const prevMonthRevenue = prevMonthRevenueAgg._sum.totalPrice ?? 0;

  // Tính tỉ lệ lấp sân hôm nay & hôm qua
  let todayBookedMinutes = 0;
  let yesterdayBookedMinutes = 0;
  for (const b of todayAndYesterdayBookings) {
    const mins = Math.max(0, (b.endTime.getTime() - b.startTime.getTime()) / 60000);
    if (b.startTime >= todayRange.start && b.startTime < todayRange.end) {
      todayBookedMinutes += mins;
    } else if (b.startTime >= yesterdayRange.start && b.startTime < yesterdayRange.end) {
      yesterdayBookedMinutes += mins;
    }
  }

  const todayOpenMinutes = sumOpenMinutesForDay(activeCourts, getVNDayOfWeek(todayStr));
  const yesterdayOpenMinutes = sumOpenMinutesForDay(activeCourts, getVNDayOfWeek(yesterdayStr));

  const todayOccupancy =
    todayOpenMinutes > 0 ? Math.min(100, Math.round((todayBookedMinutes / todayOpenMinutes) * 100)) : 0;
  const yesterdayOccupancy =
    yesterdayOpenMinutes > 0
      ? Math.min(100, Math.round((yesterdayBookedMinutes / yesterdayOpenMinutes) * 100))
      : 0;

  // Gom nhóm doanh thu 7 ngày theo ngày VN
  const dayBuckets = Array.from({ length: 7 }, (_, i) => {
    const dateStr = shiftVNDateStr(sevenDaysAgoStr, i);
    const [, m, d] = dateStr.split("-");
    return { dateStr, label: `${d}/${m}`, total: 0 };
  });
  const bucketMap = new Map(dayBuckets.map((b) => [b.dateStr, b]));
  for (const b of sevenDayRevenueBookings) {
    const key = getTodayVNDateStr(b.startTime);
    const bucket = bucketMap.get(key);
    if (bucket) {
      bucket.total += b.totalPrice;
    }
  }
  const maxDayRevenue = Math.max(...dayBuckets.map((b) => b.total), 1);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl lg:text-[28px] lg:leading-9 font-bold text-slate-900">Tổng quan</h1>
          <p className="mt-1 text-sm text-slate-500">
            Theo dõi doanh thu, lượt đặt sân và công suất hoạt động hôm nay ({formatDateVN(new Date())}).
          </p>
        </div>
        <Link
          href="/admin/lich-dat"
          className="inline-flex h-11 items-center justify-center rounded-[10px] bg-green-600 px-5 text-sm font-medium text-white transition hover:bg-green-700 w-full sm:w-auto"
        >
          Xem lịch đặt sân
        </Link>
      </div>

      {/* 4 thẻ số liệu (2x2 trên mobile, 4 cột trên desktop) */}
      <section aria-label="Thống kê nhanh" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 lg:p-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Doanh thu hôm nay</p>
          <p className="mt-2 text-[28px] leading-9 lg:text-[32px] lg:leading-10 font-bold text-slate-900">
            {formatVnd(todayRevenue)}
          </p>
          <div className="mt-2">
            <DeltaBadge delta={calcPercentDelta(todayRevenue, yesterdayRevenue)} compareLabel="so với hôm qua" />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 lg:p-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Doanh thu tháng này</p>
          <p className="mt-2 text-[28px] leading-9 lg:text-[32px] lg:leading-10 font-bold text-slate-900">
            {formatVnd(monthRevenue)}
          </p>
          <div className="mt-2">
            <DeltaBadge delta={calcPercentDelta(monthRevenue, prevMonthRevenue)} compareLabel="so với tháng trước" />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 lg:p-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Lượt đặt hôm nay</p>
          <p className="mt-2 text-[28px] leading-9 lg:text-[32px] lg:leading-10 font-bold text-slate-900">
            {todayBookingCount}
          </p>
          <div className="mt-2">
            <DeltaBadge delta={calcPercentDelta(todayBookingCount, yesterdayBookingCount)} compareLabel="so với hôm qua" />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 lg:p-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Tỉ lệ lấp sân</p>
          <p className="mt-2 text-[28px] leading-9 lg:text-[32px] lg:leading-10 font-bold text-slate-900">
            {todayOccupancy}%
          </p>
          <div className="mt-2">
            <DeltaBadge delta={calcPercentDelta(todayOccupancy, yesterdayOccupancy)} compareLabel="so với hôm qua" />
          </div>
        </div>
      </section>

      {/* Biểu đồ cột doanh thu 7 ngày */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 lg:p-6">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Doanh thu 7 ngày gần nhất</h2>
            <p className="text-xs text-slate-500">Tính trên các lượt đã thanh toán hoặc đã hoàn thành</p>
          </div>
        </div>

        <div className="mt-6 flex h-52 items-end gap-2 lg:gap-4 pt-6">
          {dayBuckets.map((day) => {
            const heightPercent = day.total > 0 ? Math.max(8, Math.round((day.total / maxDayRevenue) * 100)) : 4;
            return (
              <div key={day.dateStr} className="flex flex-1 flex-col items-center gap-2 h-full justify-end">
                <span className="text-[11px] font-medium text-slate-500 truncate max-w-full">
                  {day.total > 0 ? formatVnd(day.total) : "0đ"}
                </span>
                <div className="flex w-full max-w-[48px] flex-1 items-end">
                  <div
                    title={`${day.label}: ${formatVnd(day.total)}`}
                    style={{ height: `${heightPercent}%` }}
                    className={`w-full rounded-t-[10px] transition-all ${
                      day.total > 0 ? "bg-green-600 hover:bg-green-700" : "bg-slate-200"
                    }`}
                  />
                </div>
                <span className="text-xs font-medium text-slate-700">{day.label}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* 8 lượt đặt gần nhất */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-900">Lượt đặt gần đây</h2>
          <Link href="/admin/lich-dat" className="text-sm font-medium text-green-700 hover:underline">
            Xem tất cả →
          </Link>
        </div>

        {recentBookings.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
            Chưa có lượt đặt sân nào.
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
                    <th className="px-4 py-3">Ngày & Giờ</th>
                    <th className="px-4 py-3">Tổng tiền</th>
                    <th className="px-4 py-3">Trạng thái</th>
                    <th className="px-4 py-3">Thanh toán</th>
                  </tr>
                </thead>
                <tbody>
                  {recentBookings.map((booking) => (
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
                        <p>{formatDateVN(booking.startTime)}</p>
                        <p className="text-xs text-slate-500">{formatTimeRange(booking.startTime, booking.endTime)}</p>
                      </td>
                      <td className="px-4 py-3 font-semibold text-green-700">{formatVnd(booking.totalPrice)}</td>
                      <td className="px-4 py-3">
                        <BookingStatusBadge status={booking.status} />
                      </td>
                      <td className="px-4 py-3">
                        <PaymentStatusBadge status={booking.paymentStatus} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Danh sách thẻ mobile */}
            <div className="flex flex-col gap-3 lg:hidden">
              {recentBookings.map((booking) => (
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
                  <div className="mt-3 grid grid-cols-2 gap-2 text-sm text-slate-700">
                    <div>
                      <span className="text-xs text-slate-500">Sân: </span>
                      <span className="font-medium">{booking.court.name}</span>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500">Tổng: </span>
                      <span className="font-semibold text-green-700">{formatVnd(booking.totalPrice)}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-xs text-slate-500">Thời gian: </span>
                      <span>
                        {formatDateVN(booking.startTime)} · {formatTimeRange(booking.startTime, booking.endTime)}
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3">
                    <PaymentStatusBadge status={booking.paymentStatus} />
                    <Link href="/admin/lich-dat" className="text-xs font-medium text-green-700 hover:underline">
                      Quản lý →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<OverviewSkeleton />}>
      <OverviewContent />
    </Suspense>
  );
}
