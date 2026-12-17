import { connection } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/health: kiểm tra app và kết nối CSDL
export async function GET() {
  await connection();
  try {
    await prisma.$queryRaw`SELECT 1`;
    return Response.json({ status: "ok", database: "ok" });
  } catch (error) {
    console.error("Health check failed:", error);
    return Response.json({ status: "error", database: "unreachable" }, { status: 503 });
  }
}
