import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BookingStatusBadge, PaymentStatusBadge, RoleBadge } from "@/components/admin/status-badge";
import { requireAdmin } from "@/lib/dal";
import { formatDateVN, formatTimeRange, formatVnd } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Chi tiết người dùng | Quản trị Cầu Lông Pro" };

function UserDetailSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="h-9 w-48 rounded-[10px] bg-slate-200 animate-pulse" />
      <div className="h-36 rounded-2xl border border-slate-200 bg-white p-6 animate-pulse" />
      <div className="h-64 rounded-2xl border border-slate-200 bg-white p-6 animate-pulse" />
    </div>
  );
}

async function UserDetailContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireAdmin(`/admin/nguoi-dung/${id}`);

  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      phone: true,
      email: true,
      role: true,
      createdAt: true,
      bookings: {
        orderBy: { startTime: "desc" },
        include: { court: { select: { name: true } } },
      },
    },
  });

  if (!user) notFound();

  const initial = user.name.trim().charAt(0).toUpperCase() || "U";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/admin/nguoi-dung"
          className="inline-flex h-10 items-center rounded-[10px] border border-slate-300 bg-white px-4 text-sm font-medium text-slate-900 hover:bg-slate-50"
        >
          ← Danh sách người dùng
        </Link>
      </div>

      {/* Thẻ thông tin cá nhân */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 lg:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span className="grid size-14 shrink-0 place-items-center rounded-full bg-green-100 text-xl font-bold text-green-700">
              {initial}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold text-slate-900">{user.name}</h1>
                <RoleBadge role={user.role} />
              </div>
              <p className="mt-1 text-sm text-slate-500">
                SĐT: <strong className="text-slate-700">{user.phone}</strong>
                {user.email ? ` · Email: ${user.email}` : ""}
              </p>
            </div>
          </div>
          <div className="text-sm text-slate-500">
            <p>Ngày tham gia: {formatDateVN(user.createdAt)}</p>
            <p>
              Tổng lượt đặt: <strong className="text-slate-900">{user.bookings.length}</strong>
            </p>
          </div>
        </div>
      </section>

      {/* Lịch sử đặt sân */}
      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold text-slate-900">Lịch sử đặt sân</h2>

        {user.bookings.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Người dùng này chưa có lượt đặt sân nào.
          </div>
        ) : (
          <>
            <div className="hidden lg:block rounded-xl border border-slate-200 bg-white overflow-hidden">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Sân</th>
                    <th className="px-4 py-3">Ngày chơi</th>
                    <th className="px-4 py-3">Khung giờ</th>
                    <th className="px-4 py-3">Tổng tiền</th>
                    <th className="px-4 py-3">Trạng thái</th>
                    <th className="px-4 py-3">Thanh toán</th>
                  </tr>
                </thead>
                <tbody>
                  {user.bookings.map((booking) => (
                    <tr key={booking.id} className="border-t border-slate-200 hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-900">{booking.court.name}</td>
                      <td className="px-4 py-3 text-slate-700">{formatDateVN(booking.startTime)}</td>
                      <td className="px-4 py-3 text-slate-700">
                        {formatTimeRange(booking.startTime, booking.endTime)}
                      </td>
                      <td className="px-4 py-3 font-semibold text-green-700">{formatVnd(booking.totalPrice)}</td>
                      <td className="px-4 py-3">
                        <BookingStatusBadge status={booking.status} />
                      </td>
                      <td className="px-4 py-3">
                        <PaymentStatusBadge status={booking.paymentStatus} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-3 lg:hidden">
              {user.bookings.map((booking) => (
                <div key={booking.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-base font-semibold text-slate-900">{booking.court.name}</p>
                    <BookingStatusBadge status={booking.status} />
                  </div>
                  <div className="mt-2 flex flex-col gap-1 text-sm text-slate-700">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Ngày:</span>
                      <span>{formatDateVN(booking.startTime)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Giờ:</span>
                      <span>{formatTimeRange(booking.startTime, booking.endTime)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Tổng tiền:</span>
                      <span className="font-semibold text-green-700">{formatVnd(booking.totalPrice)}</span>
                    </div>
                  </div>
                  <div className="mt-3 border-t border-slate-200 pt-3">
                    <PaymentStatusBadge status={booking.paymentStatus} />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}

export default function AdminUserDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<UserDetailSkeleton />}>
      <UserDetailContent params={params} />
    </Suspense>
  );
}
