"use client";

import Link from "next/link";
import { useState } from "react";
import type { CourtActionResult } from "@/app/actions/court";
import {
  summarizeCourtPrices,
  type PriceRuleItem,
} from "@/lib/court-validation";
import { DeleteCourtButton } from "./delete-court-button";
import { ToggleCourtButton } from "./toggle-court-button";

export type CourtListRow = {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  prices: PriceRuleItem[];
  monthlyBookingCount: number;
  totalBookingCount: number;
};

type CourtListProps = {
  courts: CourtListRow[];
  hasFilters: boolean;
  monthLabel: string;
};

function PriceValue({
  label,
  timeRange,
  compact = false,
}: {
  label: string;
  timeRange: string | null;
  compact?: boolean;
}) {
  if (!timeRange) {
    return <span className="text-sm text-slate-500">{label}</span>;
  }

  return (
    <div className={compact ? "text-right" : ""}>
      <span className="font-semibold text-green-700">{label}</span>
      <span className="block text-xs leading-[18px] text-slate-500">{timeRange}</span>
    </div>
  );
}

function ActionFeedbackBanner({
  feedback,
  onClose,
}: {
  feedback: CourtActionResult;
  onClose: () => void;
}) {
  const toneClass =
    feedback.tone === "success"
      ? "border-green-200 bg-green-50 text-green-900"
      : feedback.tone === "warning"
        ? "border-amber-200 bg-amber-50 text-amber-700"
        : "border-red-200 bg-red-50 text-red-600";

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm leading-[22px] ${toneClass}`}
    >
      <p className="font-medium">{feedback.message}</p>
      <button
        type="button"
        onClick={onClose}
        aria-label="Đóng thông báo"
        className="shrink-0 rounded-full px-1.5 text-base leading-none opacity-75 hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-green-600/30"
      >
        ×
      </button>
    </div>
  );
}

export function CourtList({ courts, hasFilters, monthLabel }: CourtListProps) {
  const [feedback, setFeedback] = useState<CourtActionResult | null>(null);

  if (courts.length === 0) {
    return (
      <div className="flex flex-col gap-3">
        {feedback && (
          <ActionFeedbackBanner feedback={feedback} onClose={() => setFeedback(null)} />
        )}
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-12 text-center lg:p-12">
          <p className="text-base font-semibold text-slate-900">
            {hasFilters ? "Không tìm thấy sân phù hợp" : "Chưa có sân nào"}
          </p>
          <p className="mt-1 max-w-md text-sm leading-[22px] text-slate-500">
            {hasFilters
              ? "Thử đổi từ khóa tìm kiếm hoặc chọn bộ lọc trạng thái khác."
              : "Hãy thêm sân đầu tiên kèm bảng giá theo khung giờ để bắt đầu nhận đặt sân."}
          </p>
          <div className="mt-5 flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            {hasFilters ? (
              <Link
                href="/admin/san"
                className="inline-flex h-11 items-center justify-center rounded-[10px] border border-slate-300 bg-white px-5 text-sm font-medium text-slate-900 hover:bg-slate-50 focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/30"
              >
                Xóa bộ lọc
              </Link>
            ) : (
              <Link
                href="/admin/san/them"
                className="inline-flex h-11 items-center justify-center rounded-[10px] bg-green-600 px-5 text-sm font-medium text-white hover:bg-green-700 focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/30"
              >
                + Thêm sân
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {feedback && (
        <ActionFeedbackBanner feedback={feedback} onClose={() => setFeedback(null)} />
      )}

      {/* Desktop: bảng danh sách sân */}
      <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white lg:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm leading-[22px] text-slate-700">
            <thead className="bg-slate-100">
              <tr>
                <th
                  scope="col"
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500"
                >
                  Tên sân
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500"
                >
                  Mô tả
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500"
                >
                  Giá thường
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500"
                >
                  Giá giờ vàng
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500"
                  title={`Không tính lượt đặt đã hủy trong ${monthLabel}`}
                >
                  Lượt đặt/tháng
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500"
                >
                  Trạng thái
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500"
                >
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody>
              {courts.map((court) => {
                const summary = summarizeCourtPrices(court.prices);
                return (
                  <tr
                    key={court.id}
                    className="border-t border-slate-200 align-middle transition hover:bg-slate-50"
                  >
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {court.name}
                    </td>
                    <td className="max-w-[260px] px-4 py-3 text-slate-700">
                      {court.description ? (
                        <span className="line-clamp-2">{court.description}</span>
                      ) : (
                        <span className="text-slate-500">—</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <PriceValue
                        label={summary.regular.label}
                        timeRange={summary.regular.timeRange}
                      />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <PriceValue
                        label={summary.peak.label}
                        timeRange={summary.peak.timeRange}
                      />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right font-medium text-slate-900 tabular-nums">
                      {court.monthlyBookingCount}
                    </td>
                    <td className="px-4 py-3">
                      <ToggleCourtButton
                        courtId={court.id}
                        courtName={court.name}
                        isActive={court.isActive}
                        onResult={setFeedback}
                      />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        <Link
                          href={`/admin/san/${court.id}/sua`}
                          className="inline-flex h-9 items-center justify-center rounded-[10px] border border-slate-300 bg-white px-3.5 text-sm font-medium text-slate-900 hover:bg-slate-50 focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/30"
                        >
                          Sửa
                        </Link>
                        <DeleteCourtButton
                          courtId={court.id}
                          courtName={court.name}
                          totalBookingCount={court.totalBookingCount}
                          onResult={setFeedback}
                          className="inline-flex h-9 items-center justify-center rounded-[10px] bg-red-50 px-3.5 text-sm font-medium text-red-600 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-green-600/30"
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile: danh sách thẻ sân */}
      <ul className="flex flex-col gap-3 lg:hidden">
        {courts.map((court) => {
          const summary = summarizeCourtPrices(court.prices);
          return (
            <li
              key={court.id}
              className="rounded-2xl border border-slate-200 bg-white p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-base font-semibold text-slate-900">
                    {court.name}
                  </h2>
                  {court.description && (
                    <p className="mt-1 text-xs leading-[18px] text-slate-500">
                      {court.description}
                    </p>
                  )}
                </div>
                <ToggleCourtButton
                  courtId={court.id}
                  courtName={court.name}
                  isActive={court.isActive}
                  onResult={setFeedback}
                />
              </div>

              <dl className="mt-4 flex flex-col gap-2.5 text-sm leading-[22px]">
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-slate-500">Giá thường:</dt>
                  <dd>
                    <PriceValue
                      label={summary.regular.label}
                      timeRange={summary.regular.timeRange}
                      compact
                    />
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-slate-500">Giá giờ vàng:</dt>
                  <dd>
                    <PriceValue
                      label={summary.peak.label}
                      timeRange={summary.peak.timeRange}
                      compact
                    />
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-slate-500">Lượt đặt/tháng:</dt>
                  <dd className="font-medium text-slate-900 tabular-nums">
                    {court.monthlyBookingCount}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 flex gap-2 border-t border-slate-200 pt-3">
                <Link
                  href={`/admin/san/${court.id}/sua`}
                  className="inline-flex h-11 flex-1 items-center justify-center rounded-[10px] border border-slate-300 bg-white px-5 text-sm font-medium text-slate-900 hover:bg-slate-50 focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/30"
                >
                  Sửa
                </Link>
                <DeleteCourtButton
                  courtId={court.id}
                  courtName={court.name}
                  totalBookingCount={court.totalBookingCount}
                  onResult={setFeedback}
                  className="inline-flex h-11 flex-1 items-center justify-center rounded-[10px] bg-red-50 px-5 text-sm font-medium text-red-600 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-green-600/30"
                />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
