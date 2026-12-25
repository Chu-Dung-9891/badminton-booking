"use client";

import { useState, useTransition } from "react";
import type { BookingStatus, PaymentStatus } from "@/generated/prisma/client";
import {
  cancelBooking,
  completeBooking,
  confirmBooking,
  markBookingPaid,
  type AdminActionResult,
} from "@/app/actions/admin";

export function BookingActions({
  bookingId,
  status,
  paymentStatus,
  customerName,
}: {
  bookingId: string;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  customerName: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function runAction(fn: (id: string) => Promise<AdminActionResult>, closeModal = false) {
    setError(null);
    startTransition(async () => {
      const res = await fn(bookingId);
      if (!res.ok && res.error) {
        setError(res.error);
      }
      if (closeModal) {
        setConfirmCancelOpen(false);
      }
    });
  }

  const canConfirm = status === "PENDING";
  const canPay = status !== "CANCELLED" && paymentStatus === "UNPAID";
  const canComplete = status === "PENDING" || status === "CONFIRMED";
  const canCancel = status === "PENDING" || status === "CONFIRMED";

  if (!canConfirm && !canPay && !canComplete && !canCancel) {
    return <span className="text-xs text-slate-500">Không có thao tác</span>;
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-center gap-2">
        {canConfirm && (
          <button
            type="button"
            disabled={isPending}
            onClick={() => runAction(confirmBooking)}
            className="h-9 rounded-[10px] bg-green-600 px-3 text-xs font-medium text-white transition hover:bg-green-700 disabled:opacity-50"
          >
            Xác nhận
          </button>
        )}
        {canPay && (
          <button
            type="button"
            disabled={isPending}
            onClick={() => runAction(markBookingPaid)}
            className="h-9 rounded-[10px] bg-blue-50 px-3 text-xs font-semibold text-blue-600 transition hover:bg-blue-100 disabled:opacity-50"
          >
            Đã thu tiền
          </button>
        )}
        {canComplete && (
          <button
            type="button"
            disabled={isPending}
            onClick={() => runAction(completeBooking)}
            className="h-9 rounded-[10px] border border-slate-300 bg-white px-3 text-xs font-medium text-slate-900 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Hoàn thành
          </button>
        )}
        {canCancel && (
          <button
            type="button"
            disabled={isPending}
            onClick={() => {
              setError(null);
              setConfirmCancelOpen(true);
            }}
            className="h-9 rounded-[10px] bg-red-50 px-3 text-xs font-medium text-red-600 transition hover:bg-red-100 disabled:opacity-50"
          >
            Hủy
          </button>
        )}
      </div>

      {error && (
        <p role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}

      {/* Hộp thoại xác nhận hủy: bottom sheet trên mobile, modal giữa trên desktop */}
      {confirmCancelOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center lg:items-center">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => !isPending && setConfirmCancelOpen(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={`cancel-title-${bookingId}`}
            className="relative z-10 w-full rounded-t-2xl border border-slate-200 bg-white p-6 shadow-[0_4px_16px_rgba(0,0,0,0.07)] lg:max-w-md lg:rounded-2xl"
          >
            <h3 id={`cancel-title-${bookingId}`} className="text-base font-semibold text-slate-900">
              Xác nhận hủy lịch đặt sân
            </h3>
            <p className="mt-2 text-sm text-slate-700">
              Bạn có chắc muốn hủy lượt đặt của khách <strong>{customerName}</strong>? Thao tác này không thể hoàn tác.
            </p>
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={isPending}
                onClick={() => setConfirmCancelOpen(false)}
                className="h-11 rounded-[10px] border border-slate-300 bg-white px-5 text-sm font-medium text-slate-900 hover:bg-slate-50 disabled:opacity-50"
              >
                Đóng
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={() => runAction(cancelBooking, true)}
                className="h-11 rounded-[10px] bg-red-50 px-5 text-sm font-medium text-red-600 hover:bg-red-100 disabled:opacity-50"
              >
                {isPending ? "Đang hủy…" : "Xác nhận hủy"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
