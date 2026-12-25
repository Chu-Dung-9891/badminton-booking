import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { createCourt } from "@/app/actions/court";
import { CourtForm } from "@/components/court/court-form";
import { requireAdmin } from "@/lib/dal";

export const metadata: Metadata = {
  title: "Thêm sân | Cầu Lông Pro",
};

export default function NewCourtPage() {
  return (
    <main className="w-full flex-1 bg-slate-50 p-4 text-slate-900 lg:p-8">
      <div className="mx-auto flex w-full max-w-[960px] flex-col gap-4 lg:gap-6">
        <div>
          <Link
            href="/admin/san"
            className="inline-flex items-center text-sm font-medium text-green-700 hover:underline focus:outline-none focus:ring-2 focus:ring-green-600/30"
          >
            ← Quay lại danh sách sân
          </Link>
          <h1 className="mt-2 text-2xl leading-8 font-bold text-slate-900 lg:text-[28px] lg:leading-9">
            Thêm sân mới
          </h1>
          <p className="mt-1 text-sm leading-[22px] text-slate-500">
            Khai báo thông tin sân và bảng giá theo khung giờ để khách có thể đặt trực tuyến.
          </p>
        </div>

        <Suspense fallback={<CourtFormSkeleton />}>
          <NewCourtContent />
        </Suspense>
      </div>
    </main>
  );
}

async function NewCourtContent() {
  await requireAdmin("/admin/san/them");
  return (
    <CourtForm
      action={createCourt}
      submitLabel="Lưu sân"
      pendingLabel="Đang lưu sân…"
    />
  );
}

function CourtFormSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true" aria-label="Đang tải biểu mẫu thêm sân">
      <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white" />
    </div>
  );
}
