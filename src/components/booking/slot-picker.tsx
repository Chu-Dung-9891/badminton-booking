"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { createBooking } from "@/app/actions/booking";
import {
  calcPrice,
  formatMinute,
  vnDateTime,
  type PriceRuleLike,
} from "@/lib/booking";
import { formatVnd } from "@/lib/format";

export type SerializableSlot = {
  startMinute: number;
  endMinute: number;
  pricePerHour: number;
  isPeak: boolean;
  status: "available" | "booked" | "past" | "too-far" | "maintenance";
};

type SlotPickerProps = {
  courtId: string;
  courtName: string;
  dateStr: string;
  dateDisplay: string;
  slots: SerializableSlot[];
  priceRules: PriceRuleLike[];
  isLoggedIn: boolean;
  loginHref: string;
  courtActive: boolean;
};

const MAX_HOURS = 4;

/**
 * Component chọn nhiều khung 1 giờ liền nhau, tính tiền tạm tính bằng `calcPrice`,
 * và gửi yêu cầu đặt sân qua Server Action `createBooking`.
 */
export function SlotPicker({
  courtId,
  courtName,
  dateStr,
  dateDisplay,
  slots,
  priceRules,
  isLoggedIn,
  loginHref,
  courtActive,
}: SlotPickerProps) {
  const [selectedStart, setSelectedStart] = useState<number | null>(null);
  const [selectedEnd, setSelectedEnd] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const [hint, setHint] = useState<string | null>(null);
  const [state, formAction, isPending] = useActionState(createBooking, undefined);

  const selectedSlots =
    selectedStart !== null && selectedEnd !== null
      ? slots.filter(
          (slot) => slot.startMinute >= selectedStart && slot.endMinute <= selectedEnd,
        )
      : [];

  const durationHours = selectedSlots.length;
  const hasUnavailableSelection = selectedSlots.some((slot) => slot.status !== "available");

  const priceResult =
    selectedStart !== null && selectedEnd !== null && durationHours > 0
      ? calcPrice(
          priceRules,
          vnDateTime(dateStr, selectedStart),
          vnDateTime(dateStr, selectedEnd),
        )
      : null;

  function canSelectRange(rangeStart: number, rangeEnd: number): boolean {
    const inside = slots.filter(
      (slot) => slot.startMinute >= rangeStart && slot.endMinute <= rangeEnd,
    );
    const expectedCount = (rangeEnd - rangeStart) / 60;
    if (inside.length !== expectedCount) return false;
    return inside.every((slot) => slot.status === "available");
  }

  function handleSlotClick(slot: SerializableSlot) {
    if (slot.status !== "available") return;
    setHint(null);

    if (selectedStart === null || selectedEnd === null) {
      setSelectedStart(slot.startMinute);
      setSelectedEnd(slot.endMinute);
      return;
    }

    // Bấm lại vào ô đang chọn
    if (slot.startMinute >= selectedStart && slot.endMinute <= selectedEnd) {
      if (durationHours === 1) {
        setSelectedStart(null);
        setSelectedEnd(null);
      } else if (slot.startMinute === selectedStart) {
        setSelectedStart(slot.startMinute + 60);
      } else if (slot.endMinute === selectedEnd) {
        setSelectedEnd(slot.endMinute - 60);
      } else {
        setSelectedStart(slot.startMinute);
        setSelectedEnd(slot.endMinute);
      }
      return;
    }

    // Thử mở rộng vùng chọn nếu liền kề và không vướng ô đã đặt / quá giờ
    const nextStart = Math.min(selectedStart, slot.startMinute);
    const nextEnd = Math.max(selectedEnd, slot.endMinute);
    const nextHours = (nextEnd - nextStart) / 60;

    if (canSelectRange(nextStart, nextEnd)) {
      if (nextHours > MAX_HOURS) {
        setHint(`Mỗi lần đặt tối đa ${MAX_HOURS} giờ liên tiếp. Đã chuyển sang chọn khung mới.`);
        setSelectedStart(slot.startMinute);
        setSelectedEnd(slot.endMinute);
        return;
      }
      setSelectedStart(nextStart);
      setSelectedEnd(nextEnd);
      return;
    }

    // Nếu khoảng giữa bị vướng ô đã đặt hoặc quá giờ -> chọn mới từ ô vừa bấm
    setSelectedStart(slot.startMinute);
    setSelectedEnd(slot.endMinute);
  }

  function clearSelection() {
    setSelectedStart(null);
    setSelectedEnd(null);
    setHint(null);
  }

  const timeRangeLabel =
    selectedStart !== null && selectedEnd !== null
      ? `${formatMinute(selectedStart)} – ${formatMinute(selectedEnd)}`
      : "Chưa chọn giờ";

  return (
    <form
      action={formAction}
      className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start"
    >
      <input type="hidden" name="courtId" value={courtId} />
      <input type="hidden" name="date" value={dateStr} />
      <input type="hidden" name="startMinute" value={selectedStart ?? ""} />
      <input type="hidden" name="endMinute" value={selectedEnd ?? ""} />

      <div className="flex flex-col gap-4 lg:col-span-8">
        <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 lg:p-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Chọn khung giờ</h2>
              <p className="mt-0.5 text-xs leading-[18px] text-slate-500">
                Chọn từ 1 đến {MAX_HOURS} khung 1 giờ liền nhau.
              </p>
            </div>
            {durationHours > 0 && (
              <button
                type="button"
                onClick={clearSelection}
                className="w-fit cursor-pointer rounded-[10px] px-3 py-1.5 text-xs font-semibold text-green-700 transition hover:bg-green-50 focus:outline-none focus:ring-2 focus:ring-green-600/30"
              >
                Bỏ chọn ({durationHours} giờ)
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-3 rounded border border-slate-300 bg-white" aria-hidden="true" />
              Còn trống
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-3 rounded bg-green-600" aria-hidden="true" />
              Đang chọn
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-3 rounded bg-slate-100 border border-slate-200" aria-hidden="true" />
              Đã đặt / quá giờ
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-amber-500" aria-hidden="true" />
              Giờ vàng
            </span>
          </div>

          {hint && (
            <p className="rounded-[10px] border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-700">
              {hint}
            </p>
          )}

          {slots.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
              Sân chưa có khung giờ mở cửa cho ngày này.
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
              {slots.map((slot) => {
                const isSelected =
                  selectedStart !== null &&
                  selectedEnd !== null &&
                  slot.startMinute >= selectedStart &&
                  slot.endMinute <= selectedEnd;
                const isDisabled = slot.status !== "available";

                return (
                  <button
                    key={slot.startMinute}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => handleSlotClick(slot)}
                    aria-pressed={isSelected}
                    className={`relative flex min-h-[76px] flex-col items-center justify-center gap-1 rounded-[10px] border px-2 py-2.5 text-center transition focus:outline-none focus:ring-2 focus:ring-green-600/30 ${
                      isDisabled
                        ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-500"
                        : isSelected
                          ? "cursor-pointer border-green-600 bg-green-600 text-white"
                          : "cursor-pointer border-slate-300 bg-white text-slate-900 hover:border-green-600 hover:bg-green-50"
                    }`}
                  >
                    {slot.isPeak && (
                      <span
                        title="Giờ vàng"
                        className={`absolute top-1.5 right-1.5 size-2 rounded-full ${
                          isSelected ? "bg-white" : "bg-amber-500"
                        }`}
                        aria-label="Giờ vàng"
                      />
                    )}
                    <span className="text-xs font-semibold leading-4">
                      {formatMinute(slot.startMinute)}–{formatMinute(slot.endMinute)}
                    </span>
                    {slot.status === "booked" ? (
                      <span className="text-[11px] font-medium text-red-600">Đã đặt</span>
                    ) : slot.status === "past" ? (
                      <span className="text-[11px] text-slate-500">Đã qua</span>
                    ) : slot.status === "too-far" ? (
                      <span className="text-[11px] text-slate-500">Chưa mở đặt</span>
                    ) : slot.status === "maintenance" ? (
                      <span className="text-[11px] text-amber-700">Bảo trì</span>
                    ) : (
                      <span
                        className={`text-[11px] font-medium ${
                          isSelected ? "text-green-50" : "text-green-700"
                        }`}
                      >
                        {formatVnd(slot.pricePerHour)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </section>

        <section className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-4 lg:p-6">
          <label htmlFor="booking-note" className="text-xs font-semibold text-slate-700">
            Ghi chú cho chủ sân (không bắt buộc)
          </label>
          <textarea
            id="booking-note"
            name="note"
            rows={3}
            maxLength={300}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Ví dụ: Cần thuê thêm vợt hoặc cầu..."
            className="w-full rounded-[10px] border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 transition focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/30"
          />
          <p className="text-xs text-slate-500">{note.length}/300 ký tự</p>
        </section>
      </div>

      {/* Thẻ tóm tắt: trên mobile dính đáy màn hình để bấm bằng ngón cái; desktop đặt cột phải */}
      <aside className="sticky bottom-0 z-10 lg:top-6 lg:col-span-4">
        <div className="flex flex-col gap-3 rounded-t-2xl border border-slate-200 bg-white p-4 shadow-[0_4px_16px_rgba(0,0,0,0.07)] lg:gap-4 lg:rounded-2xl lg:p-6">
          <div className="flex items-center justify-between lg:block">
            <h2 className="text-base font-semibold text-slate-900 lg:text-xl">
              Tóm tắt đặt sân
            </h2>
            <span className="text-xs font-semibold text-green-700 lg:hidden">
              {durationHours > 0 ? `${durationHours} giờ` : ""}
            </span>
          </div>

          <dl className="hidden flex-col gap-2 border-y border-slate-200 py-3 text-sm lg:flex">
            <div className="flex items-center justify-between gap-2">
              <dt className="text-slate-500">Sân</dt>
              <dd className="font-medium text-slate-900">{courtName}</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-slate-500">Ngày</dt>
              <dd className="font-medium text-slate-900">{dateDisplay}</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-slate-500">Khung giờ</dt>
              <dd className="font-medium text-slate-900">{timeRangeLabel}</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-slate-500">Thời lượng</dt>
              <dd className="font-medium text-slate-900">
                {durationHours > 0 ? `${durationHours} giờ` : "—"}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-slate-500">Thanh toán</dt>
              <dd className="font-medium text-slate-900">Trả tại sân</dd>
            </div>
          </dl>

          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-col">
              <span className="text-xs text-slate-500 lg:hidden">{timeRangeLabel}</span>
              <span className="text-xs font-medium text-slate-500 lg:text-sm">Tổng tiền</span>
            </div>
            <span className="text-lg font-bold text-green-700 lg:text-xl">
              {priceResult && priceResult.ok ? formatVnd(priceResult.totalPrice) : "0đ"}
            </span>
          </div>

          {state?.error && (
            <p
              role="alert"
              className="rounded-[10px] border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-600"
            >
              {state.error}
            </p>
          )}

          {priceResult && !priceResult.ok && (
            <p className="rounded-[10px] border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600">
              {priceResult.error}
            </p>
          )}

          {!courtActive ? (
            <button
              type="button"
              disabled
              className="h-11 w-full rounded-[10px] bg-green-600 px-5 text-sm font-medium text-white opacity-50"
            >
              Sân đang bảo trì
            </button>
          ) : !isLoggedIn ? (
            <Link
              href={loginHref}
              className="inline-flex h-11 w-full items-center justify-center rounded-[10px] bg-green-600 px-5 text-sm font-medium text-white transition hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-600/30"
            >
              Đăng nhập để đặt sân
            </Link>
          ) : (
            <button
              type="submit"
              disabled={durationHours === 0 || hasUnavailableSelection || !priceResult?.ok || isPending}
              className="h-11 w-full cursor-pointer rounded-[10px] bg-green-600 px-5 text-sm font-medium text-white transition hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-600/30 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPending ? "Đang đặt sân..." : "Xác nhận đặt sân"}
            </button>
          )}
        </div>
      </aside>
    </form>
  );
}
