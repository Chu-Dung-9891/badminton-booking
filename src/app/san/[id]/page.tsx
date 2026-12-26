import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { SlotPicker, type SerializableSlot } from "@/components/booking/slot-picker";
import {
  addDaysToDateString,
  buildHourlySlots,
  getDayOfWeekVN,
  getDayRangeVN,
  getTodayDateStringVN,
  isOverlap,
  isValidDateString,
  MAX_DAYS_AHEAD,
} from "@/lib/booking";
import { getCurrentUser } from "@/lib/dal";
import { formatDateVN } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Chi tiết sân & chọn giờ | Cầu Lông Pro",
  description: "Xem lịch trống và chọn khung giờ đặt sân cầu lông.",
};

type CourtDetailPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ngay?: string | string[] }>;
};

const WEEKDAY_SHORT = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"] as const;

function readParam(value: string | string[] | undefined): string {
  if (typeof value === "string") return value.trim();
  if (Array.isArray(value) && typeof value[0] === "string") return value[0].trim();
  return "";
}

function formatDayMonth(dateStr: string): string {
  const [, month, day] = dateStr.split("-");
  return `${day}/${month}`;
}

async function CourtDetailContent({ params, searchParams }: CourtDetailPageProps) {
  await connection();
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const now = new Date();
  const today = getTodayDateStringVN(now);

  const rawDate = readParam(query.ngay);
  const dateStr = isValidDateString(rawDate) ? rawDate : today;
  const tooFar = dateStr > addDaysToDateString(today, MAX_DAYS_AHEAD);
  const dayRange = getDayRangeVN(dateStr);

  const [court, user, bookings] = await Promise.all([
    prisma.court.findUnique({
      where: { id },
      include: { prices: true },
    }),
    getCurrentUser(),
    prisma.booking.findMany({
      where: {
        courtId: id,
        status: { not: "CANCELLED" },
        startTime: { lt: dayRange.end },
        endTime: { gt: dayRange.start },
      },
      select: { startTime: true, endTime: true },
    }),
  ]);

  if (!court) notFound();

  const hourlySlots = buildHourlySlots(court.prices, dateStr);
  const serializableSlots: SerializableSlot[] = hourlySlots.map((slot) => {
    const isBooked = bookings.some((booking) =>
      isOverlap(
        { start: slot.start, end: slot.end },
        { start: booking.startTime, end: booking.endTime },
      ),
    );
    const isPast = slot.start.getTime() <= now.getTime();
    const status: SerializableSlot["status"] = !court.isActive
      ? "maintenance"
      : isBooked
        ? "booked"
        : isPast
          ? "past"
          : tooFar
            ? "too-far"
            : "available";

    return {
      startMinute: slot.startMinute,
      endMinute: slot.endMinute,
      pricePerHour: slot.pricePerHour,
      isPeak: slot.isPeak,
      status,
    };
  });

  const priceRules = court.prices.map((rule) => ({
    dayOfWeek: rule.dayOfWeek,
    startMinute: rule.startMinute,
    endMinute: rule.endMinute,
    pricePerHour: rule.pricePerHour,
  }));

  const nextSevenDays = Array.from({ length: 7 }, (_, i) => {
    const value = addDaysToDateString(today, i);
    const weekday = WEEKDAY_SHORT[getDayOfWeekVN(value)] ?? "";
    return {
      value,
      label: i === 0 ? "Hôm nay" : weekday,
      dayMonth: formatDayMonth(value),
    };
  });

  const currentUrl = `/san/${court.id}?ngay=${dateStr}`;
  const loginHref = `/dang-nhap?next=${encodeURIComponent(currentUrl)}`;

  return (
    <div className="flex flex-col gap-5 lg:gap-6">
      <div className="flex flex-col gap-3">
        <Link
          href={`/san?ngay=${dateStr}`}
          className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-green-700 hover:underline focus:outline-none focus:ring-2 focus:ring-green-600/30 rounded-[6px]"
        >
          <span aria-hidden="true">←</span> Quay lại tìm sân
        </Link>

        <div className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-4 lg:p-6">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl leading-8 font-bold text-slate-900 lg:text-[28px] lg:leading-9">
              {court.name}
            </h1>
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                court.isActive
                  ? "bg-green-100 text-green-700"
                  : "bg-amber-50 text-amber-700"
              }`}
            >
              {court.isActive ? "Hoạt động" : "Bảo trì"}
            </span>
          </div>
          <p className="text-sm leading-[22px] text-slate-700">
            {court.description?.trim() || "Sân thảm tiêu chuẩn, đèn chiếu sáng đều, thoáng mát."}
          </p>
        </div>
      </div>

      {!court.isActive && (
        <div
          role="alert"
          className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700"
        >
          Sân này hiện đang tạm bảo trì và chưa nhận đặt lịch mới.
        </div>
      )}

      {tooFar && (
        <div
          role="alert"
          className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700"
        >
          Chỉ được đặt trước tối đa {MAX_DAYS_AHEAD} ngày. Vui lòng chọn ngày gần hơn.
        </div>
      )}

      {/* Thanh chọn 7 ngày tới — cuộn ngang trên mobile, không xuống dòng */}
      <nav aria-label="Chọn ngày trong 7 ngày tới" className="-mx-4 overflow-x-auto px-4 lg:mx-0 lg:px-0">
        <div className="flex min-w-max gap-2">
          {nextSevenDays.map((day) => {
            const active = day.value === dateStr;
            return (
              <Link
                key={day.value}
                href={`/san/${court.id}?ngay=${day.value}`}
                aria-current={active ? "date" : undefined}
                className={`flex min-w-[78px] shrink-0 flex-col items-center rounded-full border px-3.5 py-2 text-center transition focus:outline-none focus:ring-2 focus:ring-green-600/30 ${
                  active
                    ? "border-green-600 bg-green-600 text-white"
                    : "border-slate-300 bg-white text-slate-700 hover:border-green-600 hover:text-green-700"
                }`}
              >
                <span className="text-xs font-semibold whitespace-nowrap">{day.label}</span>
                <span
                  className={`text-xs whitespace-nowrap ${
                    active ? "text-green-50" : "text-slate-500"
                  }`}
                >
                  {day.dayMonth}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>

      <SlotPicker
        key={`${court.id}-${dateStr}`}
        courtId={court.id}
        courtName={court.name}
        dateStr={dateStr}
        dateDisplay={formatDateVN(dayRange.start)}
        slots={serializableSlots}
        priceRules={priceRules}
        isLoggedIn={Boolean(user)}
        loginHref={loginHref}
        courtActive={court.isActive}
      />
    </div>
  );
}

function CourtDetailSkeleton() {
  return (
    <div className="flex flex-col gap-5" aria-hidden="true">
      <div className="h-28 rounded-2xl border border-slate-200 bg-white" />
      <div className="flex gap-2 overflow-hidden">
        {[1, 2, 3, 4, 5, 6, 7].map((item) => (
          <div key={item} className="h-14 w-20 shrink-0 rounded-full bg-slate-100" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="h-96 rounded-2xl border border-slate-200 bg-white lg:col-span-8" />
        <div className="h-64 rounded-2xl border border-slate-200 bg-white lg:col-span-4" />
      </div>
    </div>
  );
}

export default function CourtDetailPage({ params, searchParams }: CourtDetailPageProps) {
  return (
    <main className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col px-4 py-6 lg:px-20 lg:py-8">
      <Suspense fallback={<CourtDetailSkeleton />}>
        <CourtDetailContent params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
