import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import type { Role } from "@/generated/prisma/client";
import { RoleBadge } from "@/components/admin/status-badge";
import { requireAdmin } from "@/lib/dal";
import { formatDateVN } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Người dùng | Quản trị Cầu Lông Pro" };

const PAGE_SIZE = 10;

const ROLE_FILTERS: Array<{ value: "" | Role; label: string }> = [
  { value: "", label: "Tất cả" },
  { value: "CUSTOMER", label: "Khách hàng" },
  { value: "ADMIN", label: "Quản trị viên" },
];

function isValidRole(value?: string): value is Role {
  return value === "CUSTOMER" || value === "ADMIN";
}

function UsersSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="h-9 w-48 rounded-[10px] bg-slate-200 animate-pulse" />
      <div className="h-24 rounded-2xl border border-slate-200 bg-white p-4 animate-pulse" />
      <div className="h-80 rounded-2xl border border-slate-200 bg-white p-4 animate-pulse" />
    </div>
  );
}

async function UsersContent({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; vaiTro?: string; trang?: string }>;
}) {
  await requireAdmin("/admin/nguoi-dung");

  const params = await searchParams;
  const query = (params.q ?? "").trim();
  const roleFilter = isValidRole(params.vaiTro) ? params.vaiTro : "";
  const rawPage = Number(params.trang ?? "1");
  const currentPage = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;

  const where = {
    ...(roleFilter ? { role: roleFilter } : {}),
    ...(query
      ? {
          OR: [
            { name: { contains: query, mode: "insensitive" as const } },
            { phone: { contains: query, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [users, totalCount] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (currentPage - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        role: true,
        createdAt: true,
        _count: { select: { bookings: true } },
      },
    }),
    prisma.user.count({ where }),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  function buildUrl(nextQuery: string, nextRole: string, nextPage = 1) {
    const sp = new URLSearchParams();
    if (nextQuery) sp.set("q", nextQuery);
    if (nextRole) sp.set("vaiTro", nextRole);
    if (nextPage > 1) sp.set("trang", String(nextPage));
    const qs = sp.toString();
    return qs ? `/admin/nguoi-dung?${qs}` : "/admin/nguoi-dung";
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl lg:text-[28px] lg:leading-9 font-bold text-slate-900">Người dùng</h1>
        <p className="mt-1 text-sm text-slate-500">
          Danh sách khách hàng và quản trị viên ({totalCount} tài khoản).
        </p>
      </div>

      {/* Tìm kiếm & chip lọc vai trò */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 lg:p-6">
        <form method="get" action="/admin/nguoi-dung" className="flex flex-col gap-3 sm:flex-row sm:items-end">
          {roleFilter && <input type="hidden" name="vaiTro" value={roleFilter} />}
          <div className="flex flex-1 flex-col gap-1.5">
            <label htmlFor="user-search" className="text-xs font-semibold text-slate-700">
              Tìm theo họ tên hoặc số điện thoại
            </label>
            <input
              id="user-search"
              type="search"
              name="q"
              defaultValue={query}
              placeholder="Nhập tên hoặc SĐT…"
              className="h-11 w-full rounded-[10px] border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-500 focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/30"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="h-11 flex-1 sm:flex-none rounded-[10px] bg-green-600 px-5 text-sm font-medium text-white transition hover:bg-green-700"
            >
              Tìm kiếm
            </button>
            {query && (
              <Link
                href={buildUrl("", roleFilter, 1)}
                className="inline-flex h-11 items-center rounded-[10px] border border-slate-300 bg-white px-4 text-sm font-medium text-slate-900 hover:bg-slate-50"
              >
                Xóa lọc
              </Link>
            )}
          </div>
        </form>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {ROLE_FILTERS.map((chip) => {
            const active = roleFilter === chip.value;
            return (
              <Link
                key={chip.label}
                href={buildUrl(query, chip.value, 1)}
                className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-2 text-sm transition ${
                  active
                    ? "bg-green-600 font-medium text-white"
                    : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {chip.label}
              </Link>
            );
          })}
        </div>
      </div>

      {users.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Không tìm thấy người dùng nào phù hợp.
        </div>
      ) : (
        <>
          {/* Bảng desktop */}
          <div className="hidden lg:block rounded-xl border border-slate-200 bg-white overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Họ tên</th>
                  <th className="px-4 py-3">Số điện thoại</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Vai trò</th>
                  <th className="px-4 py-3">Số lượt đặt</th>
                  <th className="px-4 py-3">Ngày tạo</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => {
                  const initial = user.name.trim().charAt(0).toUpperCase() || "U";
                  return (
                    <tr key={user.id} className="border-t border-slate-200 hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <Link
                          href={`/admin/nguoi-dung/${user.id}`}
                          className="flex items-center gap-3 font-semibold text-slate-900 hover:text-green-700"
                        >
                          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-green-100 text-sm font-semibold text-green-700">
                            {initial}
                          </span>
                          <span>{user.name}</span>
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-slate-700">{user.phone}</td>
                      <td className="px-4 py-3 text-slate-500">{user.email ?? "—"}</td>
                      <td className="px-4 py-3">
                        <RoleBadge role={user.role} />
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900">{user._count.bookings}</td>
                      <td className="px-4 py-3 text-slate-500">{formatDateVN(user.createdAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Danh sách thẻ mobile */}
          <div className="flex flex-col gap-3 lg:hidden">
            {users.map((user) => {
              const initial = user.name.trim().charAt(0).toUpperCase() || "U";
              return (
                <Link
                  key={user.id}
                  href={`/admin/nguoi-dung/${user.id}`}
                  className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-green-600"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-green-100 text-sm font-semibold text-green-700">
                        {initial}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-base font-semibold text-slate-900">{user.name}</p>
                        <p className="text-xs text-slate-500">{user.phone}</p>
                      </div>
                    </div>
                    <RoleBadge role={user.role} />
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3 text-xs text-slate-500">
                    <span>
                      Số lượt đặt: <strong className="text-slate-900">{user._count.bookings}</strong>
                    </span>
                    <span>Tham gia: {formatDateVN(user.createdAt)}</span>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Phân trang */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3">
              <p className="text-xs text-slate-500">
                Trang <strong className="text-slate-900">{currentPage}</strong> / {totalPages}
              </p>
              <div className="flex items-center gap-2">
                {currentPage > 1 ? (
                  <Link
                    href={buildUrl(query, roleFilter, currentPage - 1)}
                    className="inline-flex h-10 items-center rounded-[10px] border border-slate-300 bg-white px-3.5 text-sm font-medium text-slate-900 hover:bg-slate-50"
                  >
                    Trước
                  </Link>
                ) : (
                  <span className="inline-flex h-10 items-center rounded-[10px] border border-slate-200 bg-slate-50 px-3.5 text-sm font-medium text-slate-400">
                    Trước
                  </span>
                )}
                {currentPage < totalPages ? (
                  <Link
                    href={buildUrl(query, roleFilter, currentPage + 1)}
                    className="inline-flex h-10 items-center rounded-[10px] border border-slate-300 bg-white px-3.5 text-sm font-medium text-slate-900 hover:bg-slate-50"
                  >
                    Sau
                  </Link>
                ) : (
                  <span className="inline-flex h-10 items-center rounded-[10px] border border-slate-200 bg-slate-50 px-3.5 text-sm font-medium text-slate-400">
                    Sau
                  </span>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; vaiTro?: string; trang?: string }>;
}) {
  return (
    <Suspense fallback={<UsersSkeleton />}>
      <UsersContent searchParams={searchParams} />
    </Suspense>
  );
}
