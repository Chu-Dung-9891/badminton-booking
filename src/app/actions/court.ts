"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@/generated/prisma/client";
import { requireAdmin } from "@/lib/dal";
import {
  parsePriceRulesJson,
  validateCourtForm,
  type CourtFormState,
  type CourtFormValues,
  type ValidatedCourtInput,
} from "@/lib/court-validation";
import { prisma } from "@/lib/prisma";

export type CourtActionResult = {
  ok: boolean;
  tone: "success" | "warning" | "error";
  message: string;
};

const ARCHIVED_INSTEAD_OF_DELETED_MESSAGE =
  "Sân đã có lượt đặt nên được chuyển sang Bảo trì thay vì xóa";

function readString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function parseAndValidateCourtForm(formData: FormData):
  | { ok: true; data: ValidatedCourtInput; values: CourtFormValues }
  | { ok: false; errorState: NonNullable<CourtFormState> } {
  const name = readString(formData, "name");
  const description = readString(formData, "description");
  const isActiveRaw = readString(formData, "isActive");
  const isActive = isActiveRaw === "true" || isActiveRaw === "on";
  const parsedDrafts = parsePriceRulesJson(formData.get("prices"));

  const values: CourtFormValues = {
    name,
    description,
    isActive,
    prices: parsedDrafts ?? [],
  };

  if (parsedDrafts === null) {
    return {
      ok: false,
      errorState: {
        errors: { prices: "Dữ liệu bảng giá không hợp lệ. Vui lòng thử lại." },
        message: "Vui lòng kiểm tra lại thông tin đã nhập.",
        values,
      },
    };
  }

  const validation = validateCourtForm(values);
  if (!validation.parsed) {
    return {
      ok: false,
      errorState: {
        errors: validation.errors,
        message: "Vui lòng kiểm tra lại thông tin đã nhập.",
        values,
      },
    };
  }

  return { ok: true, data: validation.parsed, values };
}

export async function createCourt(
  _prev: CourtFormState,
  formData: FormData,
): Promise<CourtFormState> {
  await requireAdmin("/admin/san/them");

  const parsed = parseAndValidateCourtForm(formData);
  if (!parsed.ok) return parsed.errorState;

  const { data, values } = parsed;

  const result = await prisma.$transaction(async (tx) => {
    // Court.name không có ràng buộc @unique trong schema nên kiểm tra trùng tên không phân biệt hoa thường ở server
    const existing = await tx.court.findFirst({
      where: { name: { equals: data.name, mode: "insensitive" } },
      select: { id: true },
    });
    if (existing) {
      return { duplicate: true as const };
    }

    const court = await tx.court.create({
      data: {
        name: data.name,
        description: data.description,
        isActive: data.isActive,
      },
      select: { id: true },
    });

    await tx.priceRule.createMany({
      data: data.prices.map((rule) => ({
        courtId: court.id,
        dayOfWeek: rule.dayOfWeek,
        startMinute: rule.startMinute,
        endMinute: rule.endMinute,
        pricePerHour: rule.pricePerHour,
      })),
    });

    return { duplicate: false as const, courtId: court.id };
  });

  if (result.duplicate) {
    return {
      errors: { name: "Tên sân này đã tồn tại. Vui lòng chọn tên khác." },
      values,
    };
  }

  revalidatePath("/admin/san");
  redirect("/admin/san");
}

export async function updateCourt(
  _prev: CourtFormState,
  formData: FormData,
): Promise<CourtFormState> {
  await requireAdmin("/admin/san");

  const courtId = readString(formData, "id").trim();
  if (!courtId) {
    return { message: "Không xác định được sân cần cập nhật." };
  }

  const parsed = parseAndValidateCourtForm(formData);
  if (!parsed.ok) return parsed.errorState;

  const { data, values } = parsed;

  const result = await prisma.$transaction(async (tx) => {
    const target = await tx.court.findUnique({
      where: { id: courtId },
      select: { id: true },
    });
    if (!target) {
      return { status: "not-found" as const };
    }

    // Kiểm tra trùng tên với các sân khác (loại trừ chính sân đang sửa)
    const duplicate = await tx.court.findFirst({
      where: {
        id: { not: courtId },
        name: { equals: data.name, mode: "insensitive" },
      },
      select: { id: true },
    });
    if (duplicate) {
      return { status: "duplicate" as const };
    }

    await tx.court.update({
      where: { id: courtId },
      data: {
        name: data.name,
        description: data.description,
        isActive: data.isActive,
      },
    });

    // Thay toàn bộ bảng giá của sân trong cùng giao dịch
    await tx.priceRule.deleteMany({ where: { courtId } });
    await tx.priceRule.createMany({
      data: data.prices.map((rule) => ({
        courtId,
        dayOfWeek: rule.dayOfWeek,
        startMinute: rule.startMinute,
        endMinute: rule.endMinute,
        pricePerHour: rule.pricePerHour,
      })),
    });

    return { status: "ok" as const };
  });

  if (result.status === "not-found") {
    return {
      message: "Sân không tồn tại hoặc đã bị xóa.",
      values,
    };
  }

  if (result.status === "duplicate") {
    return {
      errors: { name: "Tên sân này đã tồn tại. Vui lòng chọn tên khác." },
      values,
    };
  }

  revalidatePath("/admin/san");
  revalidatePath(`/admin/san/${courtId}/sua`);
  redirect("/admin/san");
}

export async function toggleCourtActive(courtId: string): Promise<CourtActionResult> {
  await requireAdmin("/admin/san");

  const id = courtId.trim();
  if (!id) {
    return {
      ok: false,
      tone: "error",
      message: "Không xác định được sân cần cập nhật.",
    };
  }

  const result = await prisma.$transaction(async (tx) => {
    const court = await tx.court.findUnique({
      where: { id },
      select: { id: true, name: true, isActive: true },
    });
    if (!court) {
      return null;
    }

    return tx.court.update({
      where: { id },
      data: { isActive: !court.isActive },
      select: { id: true, name: true, isActive: true },
    });
  });

  if (!result) {
    return {
      ok: false,
      tone: "error",
      message: "Sân không tồn tại hoặc đã bị xóa.",
    };
  }

  revalidatePath("/admin/san");
  revalidatePath(`/admin/san/${id}/sua`);

  return {
    ok: true,
    tone: result.isActive ? "success" : "warning",
    message: result.isActive
      ? `Đã chuyển ${result.name} sang Hoạt động.`
      : `Đã chuyển ${result.name} sang Bảo trì.`,
  };
}

export async function deleteCourt(courtId: string): Promise<CourtActionResult> {
  await requireAdmin("/admin/san");

  const id = courtId.trim();
  if (!id) {
    return {
      ok: false,
      tone: "error",
      message: "Không xác định được sân cần xóa.",
    };
  }

  let result: CourtActionResult;
  try {
    result = await prisma.$transaction(async (tx) => {
      const court = await tx.court.findUnique({
        where: { id },
        select: { id: true, name: true },
      });
      if (!court) {
        return {
          ok: false,
          tone: "error" as const,
          message: "Sân không tồn tại hoặc đã bị xóa.",
        };
      }

      const bookingCount = await tx.booking.count({
        where: { courtId: id },
      });

      if (bookingCount > 0) {
        await tx.court.update({
          where: { id },
          data: { isActive: false },
        });
        return {
          ok: true,
          tone: "warning" as const,
          message: ARCHIVED_INSTEAD_OF_DELETED_MESSAGE,
        };
      }

      await tx.court.delete({
        where: { id },
      });
      return {
        ok: true,
        tone: "success" as const,
        message: `Đã xóa ${court.name}.`,
      };
    });
  } catch (error) {
    // Trường hợp có lượt đặt mới phát sinh đúng lúc đang xóa: khóa ngoại chặn xóa -> chuyển Bảo trì
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
      await prisma.court.update({
        where: { id },
        data: { isActive: false },
      });
      result = {
        ok: true,
        tone: "warning",
        message: ARCHIVED_INSTEAD_OF_DELETED_MESSAGE,
      };
    } else {
      throw error;
    }
  }

  revalidatePath("/admin/san");
  revalidatePath(`/admin/san/${id}/sua`);
  return result;
}
