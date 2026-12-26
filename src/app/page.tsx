import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { CourtCard } from "@/components/booking/court-card";
import {
  addDaysToDateString,
  getMinPricePerHour,
  getTodayDateStringVN,
  MAX_DAYS_AHEAD,
} from "@/lib/booking";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Cầu Lông Pro — Đặt sân cầu lông trực tuyến",
  description: "Tìm sân trống, chọn khung giờ và đặt sân cầu lông chỉ trong 1 phút.",
};

type HomeProps = {
  searchParams: Promise<{ loi?: string | string[] }>;
};

const STEPS = [
  {
    number: "1",
    title: "Chọn sân",
    description: "Xem danh sách sân đang hoạt động, giá từng khung giờ và chọn sân bạn muốn chơi.",
  },
  {
    number: "2",
    title: "Chọn giờ",
    description: "Chọn ngày và các khung 1 giờ liền nhau, thấy ngay giờ đã đặt và tổng tiền tạm tính.",
  },
  {
    number: "3",
    title: "Xác nhận",
    description: "Hoàn tất đặt sân nhanh chóng với chống trùng lịch; mặc định thanh toán tại sân.",
  },
] as const;

function readParam(value: string | string[] | undefined): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value) && typeof value[0] === "string") return value[0];
  return "";
}

async function PermissionAlert({
  searchParams,
}: {
  searchParams: Promise<{ loi?: string | string[] }>;
}) {
  const params = await searchParams;
  if (readParam(params.loi) !== "khong-co-quyen") return null;
  return (
    <div
      role="alert"
      className="mx-auto mt-4 w-full max-w-[1280px] px-4 lg:px-20"
    >
      <div className="rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
        Bạn không có quyền truy cập khu vực quản trị.
      </div>
    </div>
  );
}

async function QuickSearchForm() {
  await connection();
  const today = getTodayDateStringVN();

  return (
    <form
      action="/san"
      method="get"
      className="flex w-full flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_4px_16px_rgba(0,0,0,0.07)] lg:max-w-[560px] lg:flex-row lg:items-end lg:p-5"
    >
      <div className="flex flex-1 flex-col gap-1.5">
        <label htmlFor="home-date" className="text-xs font-semibold text-slate-700">
          Ngày chơi
        </label>
        <input
          id="home-date"
          name="ngay"
          type="date"
          defaultValue={today}
          min={today}
          max={addDaysToDateString(today, MAX_DAYS_AHEAD)}
          className="h-11 w-full rounded-[10px] border border-slate-300 bg-white px-3 text-sm text-slate-900 transition focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/30"
        />
      </div>
      <button
        type="submit"
        className="h-11 w-full shrink-0 cursor-pointer rounded-[10px] bg-green-600 px-6 text-sm font-medium text-white transition hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-600/30 lg:w-auto"
      >
        Tìm sân trống
      </button>
    </form>
  );
}

function QuickSearchSkeleton() {
  return (
    <div
      className="flex w-full flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_4px_16px_rgba(0,0,0,0.07)] lg:max-w-[560px] lg:flex-row lg:items-end lg:p-5"
      aria-hidden="true"
    >
      <div className="flex flex-1 flex-col gap-1.5">
        <div className="h-4 w-20 rounded bg-slate-100" />
        <div className="h-11 w-full rounded-[10px] bg-slate-100" />
      </div>
      <div className="h-11 w-full rounded-[10px] bg-slate-100 lg:w-36" />
    </div>
  );
}

async function ActiveCourtGrid() {
  await connection();
  const today = getTodayDateStringVN();
  const courts = await prisma.court.findMany({
    where: { isActive: true },
    include: { prices: true },
    orderBy: { name: "asc" },
  });

  if (courts.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
        Hiện chưa có sân nào đang hoạt động. Vui lòng quay lại sau.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {courts.map((court) => (
        <CourtCard
          key={court.id}
          id={court.id}
          name={court.name}
          description={court.description}
          minPrice={getMinPricePerHour(court.prices)}
          href={`/san/${court.id}?ngay=${today}`}
        />
      ))}
    </div>
  );
}

function CourtGridSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-hidden="true">
      {[1, 2, 3, 4].map((item) => (
        <div
          key={item}
          className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white"
        >
          <div className="h-28 bg-slate-100" />
          <div className="flex flex-col gap-3 p-4 lg:p-5">
            <div className="h-5 w-24 rounded bg-slate-100" />
            <div className="h-9 w-full rounded bg-slate-100" />
            <div className="h-5 w-32 rounded bg-slate-100" />
            <div className="h-11 w-full rounded-[10px] bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Home({ searchParams }: HomeProps) {
  return (
    <main className="flex flex-1 flex-col bg-slate-50">
      <Suspense fallback={null}>
        <PermissionAlert searchParams={searchParams} />
      </Suspense>

      <section className="border-b border-slate-200 bg-green-50">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-5 px-4 py-8 lg:gap-6 lg:px-20 lg:py-14">
          <span className="inline-flex w-fit items-center rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
            Đặt sân trực tuyến · Trả tại sân
          </span>

          <div className="flex max-w-2xl flex-col gap-3">
            <h1 className="text-[28px] leading-9 font-bold text-slate-900 lg:text-[40px] lg:leading-[48px]">
              Đặt sân cầu lông chỉ trong 1 phút
            </h1>
            <p className="text-sm leading-[22px] text-slate-700 lg:text-base lg:leading-6">
              Xem giờ trống theo thời gian thực, giá minh bạch theo khung giờ thường và giờ vàng,
              xác nhận đặt sân ngay không lo trùng lịch.
            </p>
          </div>

          <Suspense fallback={<QuickSearchSkeleton />}>
            <QuickSearchForm />
          </Suspense>
        </div>
      </section>

      <section className="mx-auto flex w-full max-w-[1280px] flex-col gap-4 px-4 py-8 lg:gap-6 lg:px-20 lg:py-12">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl leading-8 font-bold text-slate-900 lg:text-[28px] lg:leading-9">
              Danh sách sân
            </h2>
            <p className="mt-1 text-sm leading-[22px] text-slate-500">
              Chọn sân đang hoạt động để xem lịch trống và đặt giờ chơi.
            </p>
          </div>
          <Link
            href="/san"
            className="inline-flex h-11 w-full items-center justify-center rounded-[10px] border border-slate-300 bg-white px-5 text-sm font-medium text-slate-900 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-green-600/30 sm:w-auto"
          >
            Xem tất cả sân
          </Link>
        </div>

        <Suspense fallback={<CourtGridSkeleton />}>
          <ActiveCourtGrid />
        </Suspense>
      </section>

      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-4 px-4 py-8 lg:gap-6 lg:px-20 lg:py-12">
          <div>
            <h2 className="text-xl font-semibold text-slate-900 lg:text-2xl lg:leading-8">
              Đặt sân nhanh với 3 bước
            </h2>
            <p className="mt-1 text-sm leading-[22px] text-slate-500">
              Chọn sân → Chọn giờ → Xác nhận
            </p>
          </div>

          <ol className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {STEPS.map((step) => (
              <li
                key={step.number}
                className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 lg:p-6"
              >
                <span className="grid size-9 place-items-center rounded-[10px] bg-green-100 text-sm font-bold text-green-700">
                  {step.number}
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="text-base leading-6 font-semibold text-slate-900">{step.title}</h3>
                  <p className="text-sm leading-[22px] text-slate-700">{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </main>
  );
}
