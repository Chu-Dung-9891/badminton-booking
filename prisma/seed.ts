import "dotenv/config";
import { prisma } from "../src/lib/prisma";

// Dữ liệu mẫu: 4 sân, mỗi sân có giá thường và giá giờ vàng
async function main() {
  for (let i = 1; i <= 4; i++) {
    const id = `court-${i}`;
    await prisma.court.upsert({
      where: { id },
      update: {},
      create: {
        id,
        name: `Sân ${i}`,
        prices: {
          create: [
            { startMinute: 5 * 60, endMinute: 17 * 60, pricePerHour: 80000 },
            { startMinute: 17 * 60, endMinute: 22 * 60, pricePerHour: 120000 },
          ],
        },
      },
    });
  }

  await prisma.user.upsert({
    where: { phone: "0900000000" },
    update: {},
    create: { name: "Chủ sân", phone: "0900000000", role: "ADMIN" },
  });

  console.log("Đã tạo dữ liệu mẫu.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
