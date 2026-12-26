import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { CourtCard } from "@/components/booking/court-card";
import {
  addDaysToDateString,
  buildHourlySlots,
  formatMinute,
  getDayRangeVN,
  getTodayDateStringVN,
  isOverlap,
  isValidDateString,
  MAX_DAYS_AHEAD,
  type TimeRange,
} from "@/lib/booking";
import { CLOSE_MINUTE, OPEN_MINUTE } from "@/lib/court-validation";
import { formatDateVN, formatVnd } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Tìm sân trống | Cầu Lông Pro",
  description: "Lọc sân cầu lông còn trống theo ngày và khung giờ.",
};

type SearchCourtsPageProps = {
  searchParams: Promise<{
    ngay?: string | string[];
    tu?: string | string[];
    den?: string | string[];
  }>;
};

// 05:00 – 23:00, khớp giờ mở cửa mà chủ sân được phép đặt trong trang quản lý sân
const HOUR_OPTIONS = Array.from(
  { length: (CLOSE_MINUTE - OPEN_MINUTE) / 60 + 1 },
  (_, i) => OPEN_MINUTE + i * 60,
);

function readParam(value: string | string[] | undefined): string {
  if (typeof value === "string") return value.trim();
  if (Array.isArray(value) && typeof value[0] === "string") return value[0].trim();
  return "";
}

/** Chuyển chuỗi giờ dạng "HH:MM" (bội số của 60 phút) sang số phút từ 00:00. */
function parseHourParam(raw: string): number | null {
  if (!raw) return null;
  const match = /^(\d{1,2}):(\d{2})$/.exec(raw);
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour < 0 || hour > 24 || minute !== 0) return null;
  if (hour === 24 && minute !== 0) return null;
  return hour * 60;
}

async function SearchCourtsContent({ searchParams }: SearchCourtsPageProps) {
  await connection();
  const params = await searchParams;
  const now = new Date();
  const today = getTodayDateStringVN(now);

  const rawDate = readParam(params.ngay);
  const dateStr = isValidDateString(rawDate) ? rawDate : today;
  const maxDate = addDaysToDateString(today, MAX_DAYS_AHEAD);
  const tooFar = dateStr > maxDate;
  const rawFrom = readParam(params.tu);
  const rawTo = readParam(params.den);
  const fromMinute = parseHourParam(rawFrom);
  const toMinute = parseHourParam(rawTo);

  const invalidRange =
    fromMinute !== null && toMinute !== null && toMinute <= fromMinute;

  const dayRange = getDayRangeVN(dateStr);

  // Truy vấn tất cả sân hoạt động và toàn bộ Booking của ngày trong 1 lần gọi mỗi bảng
  const [courts, bookings] = await Promise.all([
    prisma.court.findMany({
      where: { isActive: true },
      include: { prices: true },
      orderBy: { name: "asc" },
    }),
    prisma.booking.findMany({
      where: {
        status: { not: "CANCELLED" },
        startTime: { lt: dayRange.end },
        endTime: { gt: dayRange.start },
      },
      select: { courtId: true, startTime: true, endTime: true },
    }),
  ]);

  const bookingsByCourt = new Map<string, TimeRange[]>();
  for (const booking of bookings) {
    const list = bookingsByCourt.get(booking.courtId) ?? [];
    list.push({ start: booking.startTime, end: booking.endTime });
    bookingsByCourt.set(booking.courtId, list);
  }

  const availableCourts = invalidRange || tooFar
    ? []
    : courts
        .map((court) => {
          const allSlots = buildHourlySlots(court.prices, dateStr);
          const courtBookings = bookingsByCourt.get(court.id) ?? [];

          const filteredSlots = allSlots.filter((slot) => {
            if (fromMinute !== null && slot.startMinute < fromMinute) return false;
            if (toMinute !== null && slot.endMinute > toMinute) return false;
            return true;
          });

          const freeSlots = filteredSlots.filter(
            (slot) =>
              slot.start.getTime() > now.getTime() &&
              !courtBookings.some((booking) =>
                isOverlap({ start: slot.start, end: slot.end }, booking),
              ),
          );

          const regularSlots = allSlots.filter((slot) => !slot.isPeak);
          const peakSlots = allSlots.filter((slot) => slot.isPeak);
          const regularPrice =
            regularSlots.length > 0
              ? Math.min(...regularSlots.map((slot) => slot.pricePerHour))
              : allSlots.length > 0
                ? Math.min(...allSlots.map((slot) => slot.pricePerHour))
                : null;
          const peakPrice =
            peakSlots.length > 0
              ? Math.max(...peakSlots.map((slot) => slot.pricePerHour))
              : null;

          return {
            court,
            freeCount: freeSlots.length,
            regularPrice,
            peakPrice,
            minPrice:
              allSlots.length > 0
                ? Math.min(...allSlots.map((slot) => slot.pricePerHour))
                : null,
          };
        })
        .filter((item) => item.freeCount > 0);

  const nextDay = addDaysToDateString(dateStr, 1);
  const hasFilter = rawFrom !== "" || rawTo !== "" || dateStr !== today;

  return (
    <div className="flex flex-col gap-6">
      <form
        action="/san"
        method="get"
        className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_4px_16px_rgba(0,0,0,0.07)] lg:grid-cols-12 lg:items-end lg:p-6"
      >
        <div className="flex flex-col gap-1.5 lg:col-span-4">
          <label htmlFor="search-date" className="text-xs font-semibold text-slate-700">
            Ngày chơi
          </label>
          <input
            id="search-date"
            name="ngay"
            type="date"
            defaultValue={dateStr}
            max={maxDate}
            className="h-11 w-full rounded-[10px] border border-slate-300 bg-white px-3 text-sm text-slate-900 transition focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/30"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 lg:col-span-5">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="search-from" className="text-xs font-semibold text-slate-700">
              Từ giờ
            </label>
            <select
              id="search-from"
              name="tu"
              defaultValue={fromMinute !== null ? formatMinute(fromMinute) : ""}
              className="h-11 w-full rounded-[10px] border border-slate-300 bg-white px-3 text-sm text-slate-900 transition focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/30"
            >
              <option value="">Tất cả</option>
              {HOUR_OPTIONS.slice(0, -1).map((minute) => {
                const label = formatMinute(minute);
                return (
                  <option key={minute} value={label}>
                    {label}
                  </option>
                );
              })}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="search-to" className="text-xs font-semibold text-slate-700">
              Đến giờ
            </label>
            <select
              id="search-to"
              name="den"
              defaultValue={toMinute !== null ? formatMinute(toMinute) : ""}
              className="h-11 w-full rounded-[10px] border border-slate-300 bg-white px-3 text-sm text-slate-900 transition focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/30"
            >
              <option value="">Tất cả</option>
              {HOUR_OPTIONS.slice(1).map((minute) => {
                const label = formatMinute(minute);
                return (
                  <option key={minute} value={label}>
                    {label}
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row lg:col-span-3">
          <button
            type="submit"
            className="h-11 w-full cursor-pointer rounded-[10px] bg-green-600 px-5 text-sm font-medium text-white transition hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-600/30"
          >
            Lọc
          </button>
          {hasFilter && (
            <Link
              href="/san"
              className="inline-flex h-11 w-full items-center justify-center rounded-[10px] border border-slate-300 bg-white px-4 text-sm font-medium text-slate-900 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-green-600/30 sm:w-auto lg:shrink-0"
            >
              Đặt lại
            </Link>
          )}
        </div>
      </form>

      {invalidRange ? (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-600"
        >
          Giờ kết thúc phải sau giờ bắt đầu. Vui lòng chọn lại khung giờ lọc.
        </div>
      ) : tooFar ? (
        <div
          role="alert"
          className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700"
        >
          Chỉ được đặt trước tối đa {MAX_DAYS_AHEAD} ngày. Vui lòng chọn ngày từ{" "}
          {formatDateVN(getDayRangeVN(maxDate).start)} trở về trước.
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm leading-[22px] text-slate-700">
              Tìm thấy{" "}
              <span className="font-semibold text-slate-900">{availableCourts.length}</span> sân
              trống ngày{" "}
              <span className="font-semibold text-slate-900">
                {formatDateVN(dayRange.start)}
              </span>
              {fromMinute !== null || toMinute !== null ? (
                <>
                  {" "}
                  trong khung{" "}
                  <span className="font-semibold text-slate-900">
                    {fromMinute !== null ? formatMinute(fromMinute) : "00:00"} –{" "}
                    {toMinute !== null ? formatMinute(toMinute) : "24:00"}
                  </span>
                </>
              ) : null}
            </p>
            <p className="inline-flex items-center gap-1.5 text-xs leading-[18px] text-slate-500">
              <span className="size-2 rounded-full bg-amber-500" aria-hidden="true" />
              Chấm vàng là khung giờ vàng
            </p>
          </div>

          {availableCourts.length === 0 ? (
            <div className="flex flex-col items-center gap-4 rounded-2xl border border-slate-200 bg-white p-8 text-center">
              <div className="grid size-12 place-items-center rounded-full bg-amber-50 text-amber-700">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="size-6"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 8v4" strokeLinecap="round" />
                  <path d="M12 16h.01" strokeLinecap="round" />
                </svg>
              </div>
              <div className="flex flex-col gap-1">
                <h2 className="text-base font-semibold text-slate-900">
                  Không còn sân trống, thử ngày khác
                </h2>
                <p className="text-sm text-slate-500">
                  Thử mở rộng khung giờ tìm kiếm hoặc chuyển sang ngày kế tiếp.
                </p>
              </div>
              <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                <Link
                  href={`/san?ngay=${nextDay}`}
                  className="inline-flex h-11 w-full items-center justify-center rounded-[10px] bg-green-600 px-5 text-sm font-medium text-white transition hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-600/30 sm:w-auto"
                >
                  Xem ngày mai
                </Link>
                <Link
                  href="/"
                  className="inline-flex h-11 w-full items-center justify-center rounded-[10px] border border-slate-300 bg-white px-5 text-sm font-medium text-slate-900 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-green-600/30 sm:w-auto"
                >
                  Về trang chủ
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {availableCourts.map(({ court, freeCount, regularPrice, peakPrice, minPrice }) => (
                <CourtCard
                  key={court.id}
                  id={court.id}
                  name={court.name}
                  description={court.description}
                  minPrice={minPrice}
                  href={`/san/${court.id}?ngay=${dateStr}`}
                  badgeText={`Còn ${freeCount} giờ trống`}
                  ctaLabel="Chọn giờ"
                >
                  <div className="flex flex-col gap-1.5 rounded-xl bg-slate-50 p-3 text-xs leading-[18px]">
                    {regularPrice !== null && (
                      <div className="flex items-center justify-between gap-2 text-slate-700">
                        <span>Giá thường</span>
                        <span className="font-semibold text-slate-900">
                          {formatVnd(regularPrice)}/giờ
                        </span>
                      </div>
                    )}
                    {peakPrice !== null && (
                      <div className="flex items-center justify-between gap-2 text-amber-700">
                        <span className="inline-flex items-center gap-1.5">
                          <span className="size-2 rounded-full bg-amber-500" aria-hidden="true" />
                          Giờ vàng
                        </span>
                        <span className="font-semibold">{formatVnd(peakPrice)}/giờ</span>
                      </div>
                    )}
                  </div>
                </CourtCard>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function SearchCourtsSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-hidden="true">
      <div className="h-44 rounded-2xl border border-slate-200 bg-white lg:h-[108px]" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="h-80 rounded-2xl border border-slate-200 bg-white"
          />
        ))}
      </div>
    </div>
  );
}

export default function SearchCourtsPage({ searchParams }: SearchCourtsPageProps) {
  return (
    <main className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col gap-4 px-4 py-6 lg:gap-6 lg:px-20 lg:py-8">
      <div>
        <h1 className="text-2xl leading-8 font-bold text-slate-900 lg:text-[28px] lg:leading-9">
          Tìm sân trống
        </h1>
        <p className="mt-1 text-sm leading-[22px] text-slate-500">
          Lọc theo ngày và khung giờ để xem các sân còn lịch trống.
        </p>
      </div>

      <Suspense fallback={<SearchCourtsSkeleton />}>
        <SearchCourtsContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
