import Link from "next/link";

export default function CourtNotFound() {
  return (
    <main className="mx-auto flex w-full max-w-[1280px] flex-1 items-center justify-center px-4 py-12 lg:px-20">
      <div className="flex w-full max-w-md flex-col items-center gap-4 rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-[0_4px_16px_rgba(0,0,0,0.07)]">
        <span className="grid size-12 place-items-center rounded-full bg-amber-50 text-amber-700 font-bold">
          !
        </span>
        <div className="flex flex-col gap-1">
          <h1 className="text-xl font-semibold text-slate-900">Không tìm thấy sân</h1>
          <p className="text-sm leading-[22px] text-slate-500">
            Sân bạn đang tìm không tồn tại hoặc đã bị xoá khỏi hệ thống.
          </p>
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <Link
            href="/san"
            className="inline-flex h-11 w-full items-center justify-center rounded-[10px] bg-green-600 px-5 text-sm font-medium text-white transition hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-600/30 sm:w-auto"
          >
            Tìm sân khác
          </Link>
          <Link
            href="/"
            className="inline-flex h-11 w-full items-center justify-center rounded-[10px] border border-slate-300 bg-white px-5 text-sm font-medium text-slate-900 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-green-600/30 sm:w-auto"
          >
            Về trang chủ
          </Link>
        </div>
      </div>
    </main>
  );
}
