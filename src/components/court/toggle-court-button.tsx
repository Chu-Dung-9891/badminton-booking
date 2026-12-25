"use client";

import { useTransition } from "react";
import { toggleCourtActive, type CourtActionResult } from "@/app/actions/court";

type ToggleCourtButtonProps = {
  courtId: string;
  courtName: string;
  isActive: boolean;
  onResult: (result: CourtActionResult) => void;
};

export function ToggleCourtButton({
  courtId,
  courtName,
  isActive,
  onResult,
}: ToggleCourtButtonProps) {
  const [pending, startTransition] = useTransition();

  function handleToggle() {
    startTransition(async () => {
      const result = await toggleCourtActive(courtId);
      onResult(result);
    });
  }

  const nextStatusLabel = isActive ? "Bảo trì" : "Hoạt động";

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={pending}
      title={`Bấm để chuyển ${courtName} sang ${nextStatusLabel}`}
      aria-label={`Chuyển trạng thái ${courtName} từ ${isActive ? "Hoạt động" : "Bảo trì"} sang ${nextStatusLabel}`}
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-green-600/30 disabled:cursor-wait disabled:opacity-60 ${
        isActive
          ? "bg-green-100 text-green-700 hover:bg-green-200/70"
          : "bg-amber-50 text-amber-700 hover:bg-amber-100"
      }`}
    >
      <span>{pending ? "Đang đổi…" : isActive ? "Hoạt động" : "Bảo trì"}</span>
      <span aria-hidden="true" className="text-[11px] opacity-80">
        ⇄
      </span>
    </button>
  );
}
