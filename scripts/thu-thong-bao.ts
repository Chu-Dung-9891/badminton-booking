// Gửi một lượt đặt sân mẫu sang n8n để thử thông báo: npm run n8n:test
// Không đọc hay ghi CSDL.
import "dotenv/config";
import { notifyNewBooking } from "../src/lib/notify";

async function main() {
  if (!process.env.N8N_WEBHOOK_URL?.trim()) {
    console.error("Chưa có N8N_WEBHOOK_URL trong file .env, xem docs/n8n/README.md");
    process.exitCode = 1;
    return;
  }

  // 18:00–20:00 ngày mai theo giờ Việt Nam
  const tomorrow = new Date(Date.now() + (7 + 24) * 60 * 60 * 1000).toISOString().slice(0, 10);
  const sent = await notifyNewBooking({
    id: "thu-nghiem",
    startTime: new Date(`${tomorrow}T18:00:00+07:00`),
    endTime: new Date(`${tomorrow}T20:00:00+07:00`),
    totalPrice: 240_000,
    note: "Đây là tin thử, cần thuê 2 vợt & 1 hộp cầu",
    user: { name: "Khách thử", phone: "0912345678" },
    court: { name: "Sân 1" },
  });

  if (sent) {
    console.log("n8n đã nhận. Kiểm tra tin nhắn Telegram và mục Executions trong n8n.");
  } else {
    process.exitCode = 1;
  }
}

main();
