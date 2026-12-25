"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { cancelBooking } from "@/app/actions/payment";

type CancelBookingButtonProps = {
  bookingId: string;
  courtName: string;
  timeLabel: string;
  paid: boolean;
  canCancel: boolean;
  className?: string;
};

const SECONDARY_BUTTON =
  "inline-flex h-11 items-center justify-center rounded-[10px] border border-slate-300 bg-white px-5 text-sm font-medium text-slate-900 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-green-600/30 disabled:opacity-50";
const DANGER_BUTTON =
  "inline-flex h-11 items-center justify-center rounded-[10px] bg-red-50 px-5 text-sm font-medium text-red-600 transition hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-600/30 disabled:opacity-50";
const SMALL_DANGER_BUTTON =
  "inline-flex h-11 items-center justify-center whitespace-nowrap rounded-[10px] bg-red-50 px-4 text-sm font-medium text-red-600 transition hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-600/30 lg:h-10";

export function CancelBookingButton({
  bookingId,
  courtName,
  timeLabel,
  paid,
  canCancel,
  className = "",
}: CancelBookingButtonProps) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(cancelBooking, undefined);
  const router = useRouter();

  function closeModal() {
    setOpen(false);
    router.refresh();
  }

  if (!open && !canCancel) return null;

  return (
    <>
      {canCancel && (
        <button type="button" onClick={() => setOpen(true)} className={`${SMALL_DANGER_BUTTON} ${className}`}>
          Hủy đặt
        </button>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 lg:items-center lg:p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-booking-title"
            className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-2xl border border-slate-200 bg-white p-4 pb-6 shadow-[0_4px_16px_rgba(0,0,0,0.07)] lg:rounded-2xl lg:p-6"
          >
            {state?.ok ? (
              <div role="status" className="text-center">
                <span className="mx-auto grid size-12 place-items-center rounded-full bg-green-100 text-green-700">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-7" aria-hidden="true">
                    <path d="m5 12.5 4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <h2 id="cancel-booking-title" className="mt-3 text-xl font-semibold text-slate-900">
                  Đã hủy đặt sân
                </h2>
                <p className="mt-1 text-sm leading-[22px] text-slate-700">{state.message}</p>
                <button type="button" onClick={closeModal} className={`${SECONDARY_BUTTON} mt-5 w-full`}>
                  Đóng
                </button>
              </div>
            ) : (
              <form action={action} className="flex flex-col gap-4">
                <input type="hidden" name="bookingId" value={bookingId} />
                <div>
                  <h2 id="cancel-booking-title" className="text-xl font-semibold text-slate-900">
                    Hủy đặt sân?
                  </h2>
                  <p className="mt-1 text-sm leading-[22px] text-slate-700">
                    Lượt đặt <span className="font-semibold text-slate-900">{courtName}</span> lúc{" "}
                    <span className="font-semibold text-slate-900">{timeLabel}</span> sẽ bị hủy và khung giờ
                    được mở lại cho người khác.
                  </p>
                </div>

                {paid && (
                  <div className="rounded-[10px] border border-amber-500/30 bg-amber-50 px-4 py-3 text-sm leading-[22px] text-amber-700">
                    Lượt đặt đã được thanh toán. Khoản phí đã trả sẽ hoàn tiền tại quầy khi bạn tới hoặc liên hệ
                    chủ sân.
                  </div>
                )}

                {state && !state.ok && (
                  <p role="alert" className="rounded-[10px] border border-red-600/20 bg-red-50 px-4 py-3 text-sm text-red-600">
                    {state.message}
                  </p>
                )}

                <div className="flex flex-col-reverse gap-2 lg:flex-row lg:justify-end">
                  <button type="button" onClick={closeModal} disabled={pending} className={SECONDARY_BUTTON}>
                    Giữ lại
                  </button>
                  <button type="submit" disabled={pending} className={DANGER_BUTTON}>
                    {pending ? "Đang hủy…" : "Hủy đặt sân"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
