"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  chooseOnSite,
  simulateBankTransfer,
} from "@/app/actions/payment";
import { formatVnd } from "@/lib/format";
import {
  formatCountdown,
  PAYMENT_METHOD_LABEL,
  PAYMENT_WINDOW_MS,
  transferContent as buildTransferContent,
  type PaymentMethodValue,
} from "@/lib/payment";
import { QrPlaceholder } from "./qr-placeholder";

type PaymentPanelProps = {
  bookingId: string;
  initialMethod: PaymentMethodValue;
  totalPrice: number;
};

/** Số giây chờ trước khi tự về trang đặt sân sau khi đặt thành công. */
const REDIRECT_SECONDS = 5;

const PRIMARY_BUTTON =
  "inline-flex h-11 items-center justify-center rounded-[10px] bg-green-600 px-5 text-sm font-medium text-white transition hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-600/30 disabled:cursor-not-allowed disabled:opacity-50";
const SECONDARY_BUTTON =
  "inline-flex h-11 items-center justify-center rounded-[10px] border border-slate-300 bg-white px-5 text-sm font-medium text-slate-900 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-green-600/30 disabled:cursor-not-allowed disabled:opacity-50";
const CARD =
  "rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_4px_16px_rgba(0,0,0,0.07)] lg:p-6";
const STICKY_ACTIONS =
  "sticky bottom-0 z-10 -mx-4 -mb-4 flex flex-col gap-2 border-t border-slate-200 bg-white p-4 pb-[calc(env(safe-area-inset-bottom)_+_1rem)] lg:static lg:mx-0 lg:mb-0 lg:border-0 lg:bg-transparent lg:p-0 lg:pb-0";

function CheckCircleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="m8.5 12.5 2.5 2.5 4.5-5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function AlertIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5V13" strokeLinecap="round" />
      <path d="M12 16.5h.01" strokeLinecap="round" />
    </svg>
  );
}

function MethodIcon({ method }: { method: PaymentMethodValue }) {
  if (method === "ON_SITE") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-5" aria-hidden="true">
        <rect x="3" y="6" width="18" height="12" rx="2" />
        <circle cx="12" cy="12" r="2.5" />
        <path d="M6 9.5v.01M18 14.5v.01" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-5" aria-hidden="true">
      <rect x="4" y="4" width="6" height="6" rx="1" />
      <rect x="14" y="4" width="6" height="6" rx="1" />
      <rect x="4" y="14" width="6" height="6" rx="1" />
      <path d="M14 14h2v2h-2zM18 14h2v2h-2zM14 18h2v2h-2zM18 18h2v2h-2z" />
    </svg>
  );
}

function MethodOption({
  method,
  selected,
  onSelect,
  disabled,
}: {
  method: PaymentMethodValue;
  selected: boolean;
  onSelect: () => void;
  disabled?: boolean;
}) {
  const title = method === "ON_SITE" ? PAYMENT_METHOD_LABEL.ON_SITE : "Chuyển khoản QR (giả lập)";
  const description =
    method === "ON_SITE"
      ? "Thanh toán trực tiếp tại quầy khi tới sân"
      : "Quét mã QR giả lập và xác nhận thanh toán";

  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={disabled}
      aria-pressed={selected}
      className={`flex w-full items-center gap-3 rounded-2xl border p-4 text-left transition focus:outline-none focus:ring-2 focus:ring-green-600/30 disabled:opacity-60 ${
        selected ? "border-green-600 bg-green-50" : "border-slate-200 bg-white hover:border-green-600"
      }`}
    >
      <span
        className={`grid size-10 shrink-0 place-items-center rounded-[10px] ${
          selected ? "bg-green-600 text-white" : "bg-slate-100 text-slate-700"
        }`}
      >
        <MethodIcon method={method} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-slate-900">{title}</span>
        <span className="mt-0.5 block text-xs leading-[18px] text-slate-500">{description}</span>
      </span>
      <span
        className={`grid size-5 shrink-0 place-items-center rounded-full border-2 ${
          selected ? "border-green-600" : "border-slate-300"
        }`}
        aria-hidden="true"
      >
        {selected && <span className="size-2.5 rounded-full bg-green-600" />}
      </span>
    </button>
  );
}

function SuccessBox({
  title,
  message,
  children,
}: {
  title: string;
  message: string;
  children?: React.ReactNode;
}) {
  return (
    <div role="status" className="rounded-2xl border border-green-100 bg-green-50 p-5 text-center">
      <span className="mx-auto grid size-12 place-items-center rounded-full bg-green-600 text-white">
        <CheckCircleIcon className="size-7" />
      </span>
      <h2 className="mt-3 text-xl font-semibold text-green-900">{title}</h2>
      <p className="mt-1 text-sm leading-[22px] text-slate-700">{message}</p>
      <div className="mt-4 flex flex-col gap-2">{children}</div>
    </div>
  );
}

function CloseIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Thông báo đặt sân thành công: tự về trang đặt sân sau 5 giây.
 * Bấm nút tắt, hoặc chọn bất kỳ nút nào khác, thì dừng đếm để khách không lỡ bước thanh toán.
 */
function OnSiteSuccess({ message, onSwitchToQr }: { message: string; onSwitchToQr: () => void }) {
  const router = useRouter();
  const [closed, setClosed] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(REDIRECT_SECONDS);

  useEffect(() => {
    if (closed) return;
    const deadline = Date.now() + REDIRECT_SECONDS * 1000;
    const timer = window.setInterval(() => {
      const left = Math.ceil((deadline - Date.now()) / 1000);
      setSecondsLeft(Math.max(0, left));
      if (left <= 0) {
        window.clearInterval(timer);
        // Tắt luôn thông báo để khách bấm quay lại trang này không bị chuyển đi lần nữa
        startTransition(() => {
          router.push("/san");
          setClosed(true);
        });
      }
    }, 200);
    return () => window.clearInterval(timer);
  }, [closed, router]);

  const actions = (
    <>
      <Link href="/lich-su" onClick={() => setClosed(true)} className={PRIMARY_BUTTON}>
        Xem lịch sử đặt
      </Link>
      <button type="button" onClick={onSwitchToQr} className={SECONDARY_BUTTON}>
        Chuyển khoản QR ngay
      </button>
    </>
  );

  if (closed) {
    return (
      <div className="flex flex-col gap-2">
        <p role="status" className="mb-2 text-sm leading-[22px] text-slate-700">
          Bạn đã chọn trả tại sân. Vui lòng thanh toán tại quầy khi tới sân.
        </p>
        {actions}
        <Link href="/san" className={SECONDARY_BUTTON}>
          Về trang đặt sân
        </Link>
      </div>
    );
  }

  return (
    <div className="relative">
      <SuccessBox title="Đặt sân thành công" message={message}>
        {/* Trình đọc màn hình chỉ đọc một lần, không đọc lại từng giây */}
        <p className="sr-only">Tự về trang đặt sân sau {REDIRECT_SECONDS} giây. Bấm nút đóng thông báo để ở lại.</p>
        <p aria-hidden="true" className="mb-2 text-sm leading-[22px] text-slate-500">
          {secondsLeft > 0 ? (
            <>
              Tự về trang đặt sân sau{" "}
              <span className="font-semibold tabular-nums text-green-700">{secondsLeft} giây</span>
            </>
          ) : (
            "Đang về trang đặt sân…"
          )}
        </p>
        {actions}
      </SuccessBox>
      <button
        type="button"
        onClick={() => setClosed(true)}
        aria-label="Đóng thông báo và ở lại trang này"
        title="Đóng"
        className="absolute right-2 top-2 grid size-11 place-items-center rounded-[10px] text-slate-500 transition hover:bg-green-100 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-green-600/30"
      >
        <CloseIcon className="size-5" />
      </button>
    </div>
  );
}

function FailureAlert({ message }: { message: string }) {
  return (
    <div role="alert" className="flex items-start gap-2 rounded-[10px] border border-red-600/20 bg-red-50 px-4 py-3 text-sm text-red-600">
      <AlertIcon className="mt-0.5 size-5 shrink-0" />
      <span>{message}</span>
    </div>
  );
}

function OnSitePayment({ bookingId, onSwitchToQr }: { bookingId: string; onSwitchToQr: () => void }) {
  const [state, action, pending] = useActionState(chooseOnSite, undefined);

  if (state?.ok) {
    return <OnSiteSuccess message={state.message} onSwitchToQr={onSwitchToQr} />;
  }

  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="bookingId" value={bookingId} />
      {state && !state.ok && <FailureAlert message={state.message} />}
      <div className="rounded-[10px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-[22px] text-slate-700">
        Bạn sẽ thanh toán trực tiếp tại quầy khi tới sân. Lượt đặt được giữ ở trạng thái{" "}
        <span className="font-semibold text-amber-700">Chờ thanh toán</span> cho tới khi chủ sân thu tiền.
      </div>
      <button type="submit" disabled={pending} className={`${PRIMARY_BUTTON} w-full`}>
        {pending ? "Đang xác nhận…" : "Xác nhận trả tại sân"}
      </button>
      <p className="text-center text-xs leading-[18px] text-slate-500">
        Bạn vẫn có thể chuyển sang chuyển khoản QR sau khi xác nhận.
      </p>
    </form>
  );
}

type QrPaymentFormProps = {
  bookingId: string;
  totalPrice: number;
  qrStartedAt: number;
  expired: boolean;
  onResetQr: () => void;
};

function QrPaymentForm({ bookingId, totalPrice, qrStartedAt, expired, onResetQr }: QrPaymentFormProps) {
  const router = useRouter();
  const [state, action, pending] = useActionState(simulateBankTransfer, undefined);
  const [copied, setCopied] = useState(false);
  const content = buildTransferContent(bookingId);

  useEffect(() => {
    if (state?.ok) router.refresh();
  }, [state, router]);

  useEffect(() => {
    if (!copied) return;
    const timeout = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timeout);
  }, [copied]);

  async function copyTransferContent() {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  if (state?.ok) {
    return (
      <SuccessBox title="Thanh toán thành công" message={state.message}>
        <Link href="/lich-su" className={PRIMARY_BUTTON}>
          Xem lịch sử đặt
        </Link>
      </SuccessBox>
    );
  }

  const qrCard = (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <div className="mx-auto w-full max-w-[264px] rounded-2xl border border-slate-200 bg-white p-3 lg:max-w-[220px]">
        <QrPlaceholder value={content} className="h-auto w-full" />
      </div>
      <p className="mt-3 text-center text-xs leading-[18px] text-slate-500">
        Mã QR giả lập — không phát sinh giao dịch thật
      </p>

      <dl className="mt-4 flex flex-col gap-3 border-t border-slate-200 pt-4 text-sm">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-slate-500">Số tiền</dt>
          <dd className="font-semibold text-green-700">{formatVnd(totalPrice)}</dd>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <dt className="text-slate-500">Nội dung chuyển khoản</dt>
          <dd className="flex items-center justify-between gap-2 sm:justify-end">
            <span className="min-w-0 break-all font-semibold tracking-wide text-slate-900">{content}</span>
            <button
              type="button"
              onClick={copyTransferContent}
              className="inline-flex h-11 shrink-0 items-center justify-center rounded-[10px] border border-slate-300 bg-white px-3.5 text-xs font-medium text-slate-900 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-green-600/30"
            >
              {copied ? "Đã sao chép" : "Sao chép"}
            </button>
          </dd>
        </div>
      </dl>
    </div>
  );

  if (expired) {
    return (
      <div className="flex flex-col gap-4">
        {qrCard}
        <div role="alert" className="flex flex-col gap-3 rounded-[10px] border border-amber-500/30 bg-amber-50 px-4 py-3">
          <p className="flex items-start gap-2 text-sm text-amber-700">
            <AlertIcon className="mt-0.5 size-5 shrink-0" />
            <span>Mã QR đã hết hạn sau 10 phút. Vui lòng tạo mã QR mới để thanh toán.</span>
          </p>
          <button type="button" onClick={onResetQr} className={`${PRIMARY_BUTTON} w-full`}>
            Tạo mã QR mới
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <form action={action} className="flex flex-col gap-3">
        <input type="hidden" name="bookingId" value={bookingId} />
        <input type="hidden" name="qrStartedAt" value={qrStartedAt} />
        {qrCard}
        <div className={STICKY_ACTIONS}>
          {state && !state.ok && <FailureAlert message={state.message} />}
          {state && !state.ok ? (
            <>
              <button type="submit" disabled={pending} className={`${PRIMARY_BUTTON} w-full`}>
                {pending ? "Đang xử lý…" : "Thử lại"}
              </button>
              <Link href="/lich-su" className={`${SECONDARY_BUTTON} w-full`}>
                Xem lịch sử đặt
              </Link>
            </>
          ) : (
            <button type="submit" disabled={pending} className={`${PRIMARY_BUTTON} w-full`}>
              {pending ? "Đang xác nhận thanh toán…" : "Tôi đã thanh toán"}
            </button>
          )}
        </div>
      </form>

      {!state && pending && (
        <p className="text-center text-xs leading-[18px] text-slate-500">
          Hệ thống đang đối chiếu giao dịch giả lập, vui lòng không đóng trang…
        </p>
      )}
    </div>
  );
}

export function PaymentPanel({ bookingId, initialMethod, totalPrice }: PaymentPanelProps) {
  const [method, setMethod] = useState<PaymentMethodValue>(initialMethod);
  const [qrStartedAt, setQrStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const [qrSession, setQrSession] = useState(0);

  useEffect(() => {
    if (method !== "BANK_TRANSFER") return;

    if (qrStartedAt === null) {
      const kick = window.setTimeout(() => {
        const started = Date.now();
        setQrStartedAt(started);
        setNow(started);
      }, 0);
      return () => window.clearTimeout(kick);
    }

    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [method, qrStartedAt]);

  const remaining = qrStartedAt === null ? PAYMENT_WINDOW_MS : Math.max(0, qrStartedAt + PAYMENT_WINDOW_MS - now);
  const expired = qrStartedAt !== null && now > 0 && remaining <= 0;

  function selectMethod(next: PaymentMethodValue) {
    setMethod(next);
    if (next === "BANK_TRANSFER" && qrStartedAt === null) {
      const started = Date.now();
      setQrStartedAt(started);
      setNow(started);
    }
  }

  function resetQr() {
    const started = Date.now();
    setQrStartedAt(started);
    setNow(started);
    setQrSession((session) => session + 1);
  }

  return (
    <section aria-labelledby="payment-method-title" className={`${CARD} flex flex-col gap-4`}>
      <div>
        <h2 id="payment-method-title" className="text-xl font-semibold text-slate-900">
          Phương thức thanh toán
        </h2>
        <p className="mt-1 text-sm leading-[22px] text-slate-500">
          Chọn cách thanh toán phù hợp. Bạn có thể đổi phương thức trước khi xác nhận.
        </p>
      </div>

      <div className="grid gap-3" role="group" aria-label="Chọn phương thức thanh toán">
        <MethodOption
          method="ON_SITE"
          selected={method === "ON_SITE"}
          onSelect={() => selectMethod("ON_SITE")}
        />
        <MethodOption
          method="BANK_TRANSFER"
          selected={method === "BANK_TRANSFER"}
          onSelect={() => selectMethod("BANK_TRANSFER")}
        />
      </div>

      <div className="border-t border-slate-200 pt-4">
        {method === "ON_SITE" ? (
          <OnSitePayment bookingId={bookingId} onSwitchToQr={() => selectMethod("BANK_TRANSFER")} />
        ) : qrStartedAt === null ? (
          <p role="status" className="rounded-[10px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500">
            Đang tạo mã QR…
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {!expired && (
              <div className="flex items-center justify-between rounded-[10px] border border-slate-200 bg-white px-4 py-2.5">
                <span className="text-sm text-slate-500">Mã QR hết hạn sau</span>
                <span
                  className={`text-base font-semibold tabular-nums ${
                    remaining <= 60_000 ? "text-red-600" : "text-slate-900"
                  }`}
                >
                  {formatCountdown(remaining)}
                </span>
              </div>
            )}
            <QrPaymentForm
              key={qrSession}
              bookingId={bookingId}
              totalPrice={totalPrice}
              qrStartedAt={qrStartedAt}
              expired={expired}
              onResetQr={resetQr}
            />
          </div>
        )}
      </div>
    </section>
  );
}
