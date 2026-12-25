import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import type { Prisma } from "@/generated/prisma/client";
import { CourtFilters } from "@/components/court/court-filters";
import { CourtList } from "@/components/court/court-list";
import {
  getCurrentMonthRange,
  parseCourtStatusFilter,
} from "@/lib/court-validation";
import { requireAdmin } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Quản lý sân | Cầu Lông Pro",
};

type AdminCourtsPageProps = {
  searchParams: Promise<{
    q?: string | string[];
    "trang-thai"?: string | string[];
  }>;
};

function readParam(value: string | string[] | undefined): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value) && typeof value[0] === "string") return value[0];
  return "";
}

export default function AdminCourtsPage({ searchParams }: AdminCourtsPageProps) {
  return (
    <main className="w-full flex-1 bg-slate-50 p-4 text-slate-900 lg:p-8">
      <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-4 lg:gap-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl leading-8 font-bold text-slate-900 lg:text-[28px] lg:leading-9">
              Quản lý sân
            </h1>
            <p className="mt-1 text-sm leading-[22px] text-slate-500">
              Theo dõi danh sách sân, bảng giá theo khung giờ và trạng thái hoạt động.
            </p>
          </div>
          <Link
            href="/admin/san/them"
            className="inline-flex h-11 w-full shrink-0 items-center justify-center rounded-[10px] bg-green-600 px-5 text-sm font-medium text-white hover:bg-green-700 focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/30 lg:w-auto"
          >
            + Thêm sân
          </Link>
        </div>

        <Suspense fallback={<CourtListSkeleton />}>
          <CourtsContent searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

async function CourtsContent({ searchParams }: AdminCourtsPageProps) {
  await requireAdmin("/admin/san");

  const params = await searchParams;
  const query = readParam(params.q).trim();
  const status = parseCourtStatusFilter(readParam(params["trang-thai"]));
  const { start: monthStart, end: monthEnd, label: monthLabel } = getCurrentMonthRange();

  const where: Prisma.CourtWhereInput = {};
  if (query) {
    where.name = { contains: query, mode: "insensitive" };
  }
  if (status === "hoat-dong") {
    where.isActive = true;
  } else if (status === "bao-tri") {
    where.isActive = false;
  }

  // Truy vấn danh sách sân kèm bảng giá, số lượng sân theo trạng thái và lượt đặt bằng groupBy (tránh N+1)
  const [courts, statusGroups, monthlyBookingGroups, totalBookingGroups] = await Promise.all([
    prisma.court.findMany({
      where,
      orderBy: { name: "asc" },
      include: {
        prices: {
          orderBy: [{ dayOfWeek: "asc" }, { startMinute: "asc" }],
          select: {
            dayOfWeek: true,
            startMinute: true,
            endMinute: true,
            pricePerHour: true,
          },
        },
      },
    }),
    prisma.court.groupBy({
      by: ["isActive"],
      _count: { _all: true },
    }),
    prisma.booking.groupBy({
      by: ["courtId"],
      where: {
        status: { not: "CANCELLED" },
        startTime: { gte: monthStart, lt: monthEnd },
      },
      _count: { _all: true },
    }),
    prisma.booking.groupBy({
      by: ["courtId"],
      _count: { _all: true },
    }),
  ]);

  let activeCount = 0;
  let maintenanceCount = 0;
  for (const group of statusGroups) {
    if (group.isActive) activeCount = group._count._all;
    else maintenanceCount = group._count._all;
  }

  const monthlyBookingCountMap = new Map(
    monthlyBookingGroups.map((group) => [group.courtId, group._count._all]),
  );
  const totalBookingCountMap = new Map(
    totalBookingGroups.map((group) => [group.courtId, group._count._all]),
  );

  const rows = courts.map((court) => ({
    id: court.id,
    name: court.name,
    description: court.description,
    isActive: court.isActive,
    prices: court.prices,
    monthlyBookingCount: monthlyBookingCountMap.get(court.id) ?? 0,
    totalBookingCount: totalBookingCountMap.get(court.id) ?? 0,
  }));

  const hasFilters = Boolean(query) || status !== "tat-ca";

  return (
    <>
      <CourtFilters
        key={query}
        initialQuery={query}
        status={status}
        counts={{
          all: activeCount + maintenanceCount,
          active: activeCount,
          maintenance: maintenanceCount,
        }}
      />
      <p className="text-xs leading-[18px] text-slate-500">
        Hiển thị {rows.length} sân · Số lượt đặt trong {monthLabel} (không tính đơn đã hủy). Bấm vào trạng thái Hoạt động / Bảo trì để chuyển nhanh.
      </p>
      <CourtList courts={rows} hasFilters={hasFilters} monthLabel={monthLabel} />
    </>
  );
}

function CourtListSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true" aria-label="Đang tải danh sách sân">
      <div className="h-[116px] animate-pulse rounded-2xl border border-slate-200 bg-white lg:h-[92px]" />
      <div className="h-4 w-56 animate-pulse rounded bg-slate-200" />
      <div className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white" />
    </div>
  );
}
