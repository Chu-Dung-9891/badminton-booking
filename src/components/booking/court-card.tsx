import Link from "next/link";
import { formatVnd } from "@/lib/format";

type CourtCardProps = {
  id: string;
  name: string;
  description: string | null;
  minPrice: number | null;
  href: string;
  badgeText?: string;
  ctaLabel?: string;
  children?: React.ReactNode;
};

function CourtIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 40"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className={className}
      aria-hidden="true"
    >
      <rect x="4" y="4" width="56" height="32" rx="3" />
      <line x1="32" y1="4" x2="32" y2="36" strokeDasharray="3 3" />
      <line x1="22" y1="4" x2="22" y2="36" />
      <line x1="42" y1="4" x2="42" y2="36" />
      <line x1="4" y1="10" x2="60" y2="10" />
      <line x1="4" y1="30" x2="60" y2="30" />
      <line x1="4" y1="20" x2="22" y2="20" />
      <line x1="42" y1="20" x2="60" y2="20" />
    </svg>
  );
}

/** Thẻ sân dùng chung cho trang chủ và trang tìm sân. */
export function CourtCard({
  name,
  description,
  minPrice,
  href,
  badgeText = "Hoạt động",
  ctaLabel = "Đặt ngay",
  children,
}: CourtCardProps) {
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:shadow-[0_4px_16px_rgba(0,0,0,0.07)]">
      <div className="relative flex h-28 items-center justify-center bg-green-50 text-green-700">
        <CourtIcon className="h-16 w-28 opacity-80" />
        <span className="absolute top-3 right-3 rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-700">
          {badgeText}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4 lg:p-5">
        <div className="flex flex-col gap-1">
          <h3 className="text-base leading-6 font-semibold text-slate-900">{name}</h3>
          <p className="line-clamp-2 min-h-[36px] text-xs leading-[18px] text-slate-500">
            {description?.trim() || "Sân thảm tiêu chuẩn, đèn chiếu sáng đều, thoáng mát."}
          </p>
        </div>

        {children}

        <div className="mt-auto flex flex-col gap-3 pt-1">
          <p className="text-sm leading-[22px] text-slate-700">
            {minPrice !== null ? (
              <>
                từ{" "}
                <span className="font-semibold text-green-700">
                  {formatVnd(minPrice)}/giờ
                </span>
              </>
            ) : (
              <span className="text-slate-500">Chưa có bảng giá</span>
            )}
          </p>

          <Link
            href={href}
            className="inline-flex h-11 w-full items-center justify-center rounded-[10px] bg-green-600 px-5 text-sm font-medium text-white transition hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-600/30"
          >
            {ctaLabel}
          </Link>
        </div>
      </div>
    </article>
  );
}
