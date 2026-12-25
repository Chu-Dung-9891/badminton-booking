"use client";

import { useEffect, useState, useTransition } from "react";
import { deleteCourt, type CourtActionResult } from "@/app/actions/court";

type DeleteCourtButtonProps = {
  courtId: string;
  courtName: string;
  totalBookingCount: number;
  className?: string;
  onResult: (result: CourtActionResult) => void;
};

export function DeleteCourtButton({
  courtId,
  courtName,
  totalBookingCount,
  className,
  onResult,
}: DeleteCourtButtonProps) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !pending) {
        setOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, pending]);

  function handleConfirmDelete() {
    startTransition(async () => {
      const result = await deleteCourt(courtId);
      setOpen(false);
      onResult(result);
    });
  }

  const titleId = `delete-court-title-${courtId}`;
  const descriptionId = `delete-court-desc-${courtId}`;
  const hasBookings = totalBookingCount > 0;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={
          className ??
          "inline-flex h-11 items-center justify-center rounded-[10px] bg-red-50 px-5 text-sm font-medium text-red-600 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-green-600/30"
        }
      >
        Xóa
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 lg:items-center lg:p-4"
          onClick={() => {
            if (!pending) setOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={descriptionId}
            onClick={(event) => event.stopPropagation()}
            className="w-full rounded-t-2xl border border-slate-200 bg-white p-5 pb-6 shadow-[0_4px_16px_rgba(0,0,0,0.07)] lg:max-w-md lg:rounded-2xl lg:p-6"
          >
            {/* Thanh kéo gợi ý bottom sheet trên mobile */}
            <div
              aria-hidden="true"
              className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-300 lg:hidden"
            />

            <h2 id={titleId} className="text-xl font-semibold text-slate-900">
              Xác nhận xóa {courtName}?
            </h2>

            <p id={descriptionId} className="mt-2 text-sm leading-[22px] text-slate-700">
              {hasBookings
                ? `Sân này đang có ${totalBookingCount} lượt đặt trong hệ thống nên sẽ KHÔNG bị xóa, mà sẽ được chuyển sang trạng thái Bảo trì.`
                : "Sân chưa có lượt đặt nào nên sẽ bị xóa vĩnh viễn cùng toàn bộ bảng giá theo khung giờ. Thao tác này không thể hoàn tác."}
            </p>

            {hasBookings && (
              <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-[18px] text-amber-700">
                Bấm xác nhận để chuyển sân sang Bảo trì và tạm ngưng nhận đặt mới.
              </p>
            )}

            <div className="mt-5 flex flex-col gap-2 lg:flex-row lg:justify-end lg:gap-3">
              <button
                type="button"
                disabled={pending}
                onClick={() => setOpen(false)}
                className="inline-flex h-11 w-full items-center justify-center rounded-[10px] border border-slate-300 bg-white px-5 text-sm font-medium text-slate-900 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-green-600/30 disabled:opacity-50 lg:w-auto"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={handleConfirmDelete}
                className={`inline-flex h-11 w-full items-center justify-center rounded-[10px] px-5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-green-600/30 disabled:opacity-50 lg:w-auto ${
                  hasBookings
                    ? "bg-amber-500 text-white hover:bg-amber-600"
                    : "bg-red-600 text-white hover:bg-red-700"
                }`}
              >
                {pending
                  ? "Đang xử lý…"
                  : hasBookings
                    ? "Chuyển sang Bảo trì"
                    : "Xác nhận xóa"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
