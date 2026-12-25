"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  buildCourtListHref,
  type CourtStatusFilter,
} from "@/lib/court-validation";

type CourtFiltersProps = {
  initialQuery: string;
  status: CourtStatusFilter;
  counts: {
    all: number;
    active: number;
    maintenance: number;
  };
};

const FILTER_OPTIONS: {
  value: CourtStatusFilter;
  label: string;
  countKey: keyof CourtFiltersProps["counts"];
}[] = [
  { value: "tat-ca", label: "Tất cả", countKey: "all" },
  { value: "hoat-dong", label: "Đang hoạt động", countKey: "active" },
  { value: "bao-tri", label: "Bảo trì", countKey: "maintenance" },
];

export function CourtFilters({ initialQuery, status, counts }: CourtFiltersProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    router.push(buildCourtListHref(query, status));
  }

  function handleClearSearch() {
    setQuery("");
    router.push(buildCourtListHref("", status));
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between lg:gap-4 lg:p-6">
      <form onSubmit={handleSubmit} className="flex w-full gap-2 lg:max-w-md" role="search">
        <div className="relative flex-1">
          <label htmlFor="court-search" className="sr-only">
            Tìm sân theo tên
          </label>
          <input
            id="court-search"
            name="q"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Tìm theo tên sân..."
            className="h-11 w-full rounded-[10px] border border-slate-300 bg-white px-3 pr-9 text-sm text-slate-900 placeholder:text-slate-500 focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/30"
          />
          {query && (
            <button
              type="button"
              onClick={handleClearSearch}
              aria-label="Xóa từ khóa tìm kiếm"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-green-600/30"
            >
              ×
            </button>
          )}
        </div>
        <button
          type="submit"
          className="h-11 shrink-0 rounded-[10px] border border-slate-300 bg-white px-4 text-sm font-medium text-slate-900 hover:bg-slate-50 focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/30"
        >
          Tìm
        </button>
      </form>

      <nav
        aria-label="Lọc theo trạng thái sân"
        className="flex gap-2 overflow-x-auto pb-1 lg:pb-0"
      >
        {FILTER_OPTIONS.map((option) => {
          const isSelected = status === option.value;
          return (
            <Link
              key={option.value}
              href={buildCourtListHref(initialQuery, option.value)}
              aria-current={isSelected ? "true" : undefined}
              className={`inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-green-600/30 ${
                isSelected
                  ? "bg-green-600 text-white hover:bg-green-700"
                  : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <span>{option.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-xs font-semibold ${
                  isSelected ? "bg-green-700 text-white" : "bg-slate-100 text-slate-700"
                }`}
              >
                {counts[option.countKey]}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
