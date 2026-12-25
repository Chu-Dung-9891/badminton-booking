import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { updateCourt } from "@/app/actions/court";
import { CourtForm } from "@/components/court/court-form";
import type { CourtFormValues } from "@/lib/court-validation";
import { requireAdmin } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Chỉnh sửa sân | Cầu Lông Pro",
};

type EditCourtPageProps = {
  params: Promise<{ id: string }>;
};

export default function EditCourtPage({ params }: EditCourtPageProps) {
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
            Chỉnh sửa sân
          </h1>
          <p className="mt-1 text-sm leading-[22px] text-slate-500">
            Cập nhật thông tin sân, trạng thái hoạt động và bảng giá theo khung giờ.
          </p>
        </div>

        <Suspense fallback={<CourtFormSkeleton />}>
          <EditCourtContent params={params} />
        </Suspense>
      </div>
    </main>
  );
}

async function EditCourtContent({ params }: EditCourtPageProps) {
  const { id } = await params;
  await requireAdmin(`/admin/san/${id}/sua`);

  const court = await prisma.court.findUnique({
    where: { id },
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
  });

  if (!court) {
    notFound();
  }

  const initialValues: CourtFormValues = {
    name: court.name,
    description: court.description ?? "",
    isActive: court.isActive,
    prices: court.prices.map((rule) => ({
      dayOfWeek: rule.dayOfWeek === null ? "" : String(rule.dayOfWeek),
      startMinute: String(rule.startMinute),
      endMinute: String(rule.endMinute),
      pricePerHour: String(rule.pricePerHour),
    })),
  };

  return (
    <CourtForm
      action={updateCourt}
      initialValues={initialValues}
      courtId={court.id}
      submitLabel="Lưu thay đổi"
      pendingLabel="Đang cập nhật…"
    />
  );
}

function CourtFormSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true" aria-label="Đang tải thông tin sân">
      <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white" />
    </div>
  );
}
