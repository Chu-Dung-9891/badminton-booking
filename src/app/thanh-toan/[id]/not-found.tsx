import Link from "next/link";

const PRIMARY_BUTTON =
  "inline-flex h-11 items-center justify-center rounded-[10px] bg-green-600 px-5 text-sm font-medium text-white transition hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-600/30";
const SECONDARY_BUTTON =
  "inline-flex h-11 items-center justify-center rounded-[10px] border border-slate-300 bg-white px-5 text-sm font-medium text-slate-900 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-green-600/30";

export default function PaymentNotFound() {
  return (
    <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-16 lg:px-20">
      <section className="mx-auto flex max-w-lg flex-col items-center rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-[0_4px_16px_rgba(0,0,0,0.07)]">
        <span className="grid size-14 place-items-center rounded-full bg-slate-100 text-slate-700">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-7" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v4.5M12 16h.01" strokeLinecap="round" />
          </svg>
        </span>
        <h1 className="mt-4 text-[28px] font-bold leading-9 text-slate-900">Không tìm thấy lượt đặt</h1>
        <p className="mt-2 text-sm leading-[22px] text-slate-700">
          Lượt đặt sân này không tồn tại hoặc không thuộc tài khoản của bạn.
        </p>
        <div className="mt-6 flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-center">
          <Link href="/lich-su" className={SECONDARY_BUTTON}>
            Xem lịch sử đặt
          </Link>
          <Link href="/san" className={PRIMARY_BUTTON}>
            Tìm sân
          </Link>
        </div>
      </section>
    </main>
  );
}
