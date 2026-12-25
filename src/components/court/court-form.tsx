"use client";

import Link from "next/link";
import { useActionState, useState, type FormEvent } from "react";
import {
  CLOSE_MINUTE,
  DAY_OF_WEEK_OPTIONS,
  DEFAULT_COURT_FORM_VALUES,
  OPEN_MINUTE,
  TIME_OPTIONS,
  validateCourtForm,
  type CourtFormErrors,
  type CourtFormState,
  type CourtFormValues,
  type PriceRuleDraft,
} from "@/lib/court-validation";
import {
  CourtSelectField,
  CourtTextField,
  CourtTextareaField,
} from "./court-field";

type CourtFormProps = {
  action: (prev: CourtFormState, formData: FormData) => Promise<CourtFormState>;
  initialValues?: CourtFormValues;
  submitLabel: string;
  pendingLabel: string;
  courtId?: string;
};

type PriceRowWithKey = PriceRuleDraft & { key: string };

let nextRowKey = 1;
function createRowKey(): string {
  nextRowKey += 1;
  return `rule-${nextRowKey}`;
}

function toRowsWithKeys(prices: PriceRuleDraft[]): PriceRowWithKey[] {
  return prices.map((price, index) => ({ ...price, key: `init-${index}` }));
}

function buildNextPriceRow(existing: PriceRowWithKey[]): PriceRowWithKey {
  const last = existing[existing.length - 1];
  const lastEnd = last ? Number(last.endMinute) : OPEN_MINUTE;
  const startMinute =
    Number.isInteger(lastEnd) && lastEnd >= OPEN_MINUTE && lastEnd < CLOSE_MINUTE
      ? lastEnd
      : OPEN_MINUTE;
  const endMinute = Math.min(startMinute + 60, CLOSE_MINUTE);

  return {
    key: createRowKey(),
    dayOfWeek: last?.dayOfWeek ?? "",
    startMinute: String(startMinute),
    endMinute: String(endMinute),
    pricePerHour: last?.pricePerHour || "80000",
  };
}

export function CourtForm({
  action,
  initialValues = DEFAULT_COURT_FORM_VALUES,
  submitLabel,
  pendingLabel,
  courtId,
}: CourtFormProps) {
  const [state, formAction, pending] = useActionState(action, undefined);

  const [name, setName] = useState(initialValues.name);
  const [description, setDescription] = useState(initialValues.description);
  const [isActive, setIsActive] = useState(initialValues.isActive);
  const [rows, setRows] = useState<PriceRowWithKey[]>(() =>
    toRowsWithKeys(initialValues.prices),
  );
  const [clientErrors, setClientErrors] = useState<CourtFormErrors | null>(null);
  const [clientMessage, setClientMessage] = useState<string | null>(null);

  const errors: CourtFormErrors = clientErrors ?? state?.errors ?? {};
  const bannerMessage = clientMessage ?? state?.message;

  const serializedPrices = JSON.stringify(
    rows.map(({ dayOfWeek, startMinute, endMinute, pricePerHour }) => ({
      dayOfWeek,
      startMinute,
      endMinute,
      pricePerHour,
    })),
  );

  function updateRow(index: number, patch: Partial<PriceRuleDraft>) {
    setRows((prev) =>
      prev.map((row, rowIndex) => (rowIndex === index ? { ...row, ...patch } : row)),
    );
  }

  function addRow() {
    setRows((prev) => [...prev, buildNextPriceRow(prev)]);
  }

  function removeRow(index: number) {
    setRows((prev) => prev.filter((_, rowIndex) => rowIndex !== index));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const validation = validateCourtForm({
      name,
      description,
      isActive,
      prices: rows.map(({ dayOfWeek, startMinute, endMinute, pricePerHour }) => ({
        dayOfWeek,
        startMinute,
        endMinute,
        pricePerHour,
      })),
    });

    if (!validation.parsed) {
      event.preventDefault();
      setClientErrors(validation.errors);
      setClientMessage("Vui lòng kiểm tra lại thông tin đã nhập.");
      return;
    }

    setClientErrors(null);
    setClientMessage(null);
  }

  return (
    <form
      action={formAction}
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-4 lg:gap-6"
    >
      {courtId && <input type="hidden" name="id" value={courtId} />}
      <input type="hidden" name="isActive" value={isActive ? "true" : "false"} />
      <input type="hidden" name="prices" value={serializedPrices} />

      {bannerMessage && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-[22px] text-red-600"
        >
          {bannerMessage}
        </div>
      )}

      {/* Thông tin cơ bản */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 lg:p-6">
        <h2 className="text-xl font-semibold text-slate-900">Thông tin sân</h2>
        <p className="mt-1 text-sm leading-[22px] text-slate-500">
          Nhập tên sân duy nhất, mô tả ngắn và trạng thái nhận đặt.
        </p>

        <div className="mt-4 flex flex-col gap-4">
          <CourtTextField
            id="court-name"
            name="name"
            label="Tên sân"
            value={name}
            onChange={setName}
            placeholder="VD: Sân 5"
            error={errors.name}
            required
          />

          <CourtTextareaField
            id="court-description"
            name="description"
            label="Mô tả"
            value={description}
            onChange={setDescription}
            placeholder="VD: Sân thảm tiêu chuẩn, ánh sáng LED, quạt mát đầy đủ."
            error={errors.description}
            hint="Không bắt buộc. Tối đa 500 ký tự."
          />

          <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div>
              <p className="text-sm font-medium text-slate-900">Đang hoạt động</p>
              <p className="text-xs leading-[18px] text-slate-500">
                {isActive
                  ? "Khách hàng có thể tìm và đặt sân này."
                  : "Sân đang bảo trì, tạm ngưng nhận đặt mới."}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={isActive}
              aria-label="Bật tắt trạng thái hoạt động của sân"
              onClick={() => setIsActive((prev) => !prev)}
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition focus:outline-none focus:ring-2 focus:ring-green-600/30 ${
                isActive ? "bg-green-600" : "bg-slate-300"
              }`}
            >
              <span
                className={`inline-block size-5 transform rounded-full bg-white shadow transition ${
                  isActive ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>
        </div>
      </section>

      {/* Bảng giá theo khung giờ */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 lg:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Bảng giá theo khung giờ</h2>
            <p className="mt-1 text-sm leading-[22px] text-slate-500">
              Khung giờ từ 05:00 đến 23:00 (mốc 30 phút). Các khung cùng ngày không được chồng giờ nhau.
            </p>
          </div>
          <button
            type="button"
            onClick={addRow}
            className="inline-flex h-11 w-full shrink-0 items-center justify-center rounded-[10px] border border-slate-300 bg-white px-4 text-sm font-medium text-green-700 hover:bg-green-50 focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/30 sm:w-auto"
          >
            + Thêm khung giờ
          </button>
        </div>

        {errors.prices && (
          <p role="alert" className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs leading-[18px] text-red-600">
            {errors.prices}
          </p>
        )}

        <div className="mt-4 flex flex-col gap-3">
          {rows.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
              Chưa có khung giá nào. Bấm &ldquo;+ Thêm khung giờ&rdquo; để thiết lập giá sân.
            </div>
          ) : (
            rows.map((row, index) => {
              const rowErrors = errors.priceRules?.[index] ?? {};
              const hasRowError = Boolean(
                rowErrors.dayOfWeek ||
                  rowErrors.startMinute ||
                  rowErrors.endMinute ||
                  rowErrors.pricePerHour ||
                  rowErrors.overlap,
              );

              return (
                <div
                  key={row.key}
                  className={`rounded-xl border p-4 ${
                    hasRowError
                      ? "border-red-300 bg-red-50/40"
                      : "border-slate-200 bg-slate-50"
                  }`}
                >
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Khung giá {index + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeRow(index)}
                      className="inline-flex h-8 items-center justify-center rounded-[10px] px-2.5 text-xs font-semibold text-red-600 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-green-600/30"
                    >
                      Xóa dòng
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1fr_1fr_1.1fr_1.2fr]">
                    <div className="grid grid-cols-2 gap-3 lg:col-span-2">
                      <CourtSelectField
                        id={`price-${index}-start`}
                        label="Từ giờ"
                        value={row.startMinute}
                        onChange={(value) => updateRow(index, { startMinute: value })}
                        options={TIME_OPTIONS}
                        error={rowErrors.startMinute}
                        required
                      />
                      <CourtSelectField
                        id={`price-${index}-end`}
                        label="Đến giờ"
                        value={row.endMinute}
                        onChange={(value) => updateRow(index, { endMinute: value })}
                        options={TIME_OPTIONS}
                        error={rowErrors.endMinute}
                        required
                      />
                    </div>

                    <CourtSelectField
                      id={`price-${index}-day`}
                      label="Áp dụng"
                      value={row.dayOfWeek}
                      onChange={(value) => updateRow(index, { dayOfWeek: value })}
                      options={DAY_OF_WEEK_OPTIONS}
                      error={rowErrors.dayOfWeek}
                    />

                    <CourtTextField
                      id={`price-${index}-amount`}
                      name={`pricePerHour-${index}`}
                      label="Giá/giờ (VND)"
                      value={row.pricePerHour}
                      onChange={(value) => updateRow(index, { pricePerHour: value })}
                      placeholder="VD: 80000"
                      inputMode="numeric"
                      error={rowErrors.pricePerHour}
                      required
                    />
                  </div>

                  {rowErrors.overlap && (
                    <p
                      role="alert"
                      className="mt-2.5 text-xs leading-[18px] font-medium text-red-600"
                    >
                      {rowErrors.overlap}
                    </p>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Thanh hành động: trên mobile nút Lưu rộng hết dính đáy, nút Hủy phía trên */}
      <div className="sticky bottom-0 -mx-4 flex flex-col gap-2 border-t border-slate-200 bg-white px-4 py-3 lg:static lg:mx-0 lg:flex-row lg:justify-end lg:gap-3 lg:border-t-0 lg:bg-transparent lg:p-0">
        <Link
          href="/admin/san"
          className="inline-flex h-11 w-full items-center justify-center rounded-[10px] border border-slate-300 bg-white px-5 text-sm font-medium text-slate-900 hover:bg-slate-50 focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/30 lg:w-auto"
        >
          Hủy
        </Link>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-11 w-full items-center justify-center rounded-[10px] bg-green-600 px-5 text-sm font-medium text-white hover:bg-green-700 focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/30 disabled:opacity-50 lg:w-auto"
        >
          {pending ? pendingLabel : submitLabel}
        </button>
      </div>
    </form>
  );
}
