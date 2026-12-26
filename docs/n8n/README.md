# Thông báo đặt sân mới qua n8n và Telegram

Khi có lượt đặt sân mới, app gửi webhook sang n8n, n8n nhắn tin cho chủ sân qua Telegram.

```mermaid
flowchart LR
  App["App (notifyNewBooking)"] -->|"POST /webhook/dat-san-moi + X-Webhook-Secret"| N8N["n8n"]
  N8N -->|"Telegram Bot API"| TG["Telegram của chủ sân"]
```

> **Trạng thái:** phần gửi và workflow đã sẵn sàng, thử được bằng `npm run n8n:test`. Trang đặt sân đã gọi `notifyNewBooking` sau mỗi lượt đặt thành công, nên cài xong các bước dưới đây là lượt đặt thật sẽ gửi thông báo.

## 1. Tạo bot Telegram

1. Trong Telegram, nhắn `/newbot` cho [@BotFather](https://t.me/BotFather), đặt tên bot và lưu lại **token**.
2. Mở bot vừa tạo và nhắn cho nó một tin bất kỳ (bot không tự nhắn trước cho người chưa từng nhắn nó).
3. Mở `https://api.telegram.org/bot<TOKEN>/getUpdates` trên trình duyệt, tìm `"chat":{"id":...}`. Số đó là **chat id**.

Token là mật khẩu của bot: chỉ nhập vào n8n, không commit, không gửi vào nhóm chat.

## 2. Điền file `.env`

```bash
N8N_WEBHOOK_URL="http://localhost:5678/webhook/dat-san-moi"
N8N_WEBHOOK_URL_DOCKER="http://n8n:5678/webhook/dat-san-moi"
N8N_WEBHOOK_SECRET="<chuỗi ngẫu nhiên, tạo bằng: openssl rand -base64 32>"
```

`N8N_WEBHOOK_URL` dùng khi chạy app bằng `npm run dev`; `N8N_WEBHOOK_URL_DOCKER` dùng khi app chạy trong Docker. Để trống thì app bỏ qua việc gửi thông báo.

## 3. Bật n8n và nhập workflow

```bash
docker compose --profile n8n up -d
```

1. Mở http://localhost:5678 và tạo tài khoản chủ n8n (lưu trên máy này).
2. Tạo workflow mới, bấm menu **⋯** → **Import from File**, chọn `docs/n8n/thong-bao-dat-san.json`.
3. Mở node **Webhook đặt sân mới**, tạo credential **Header Auth**: Name là `X-Webhook-Secret`, Value là đúng giá trị `N8N_WEBHOOK_SECRET` trong `.env`.
4. Mở node **Gửi Telegram cho chủ sân**, tạo credential **Telegram API** bằng token của bot, rồi thay `DIEN_CHAT_ID_VAO_DAY` ở ô **Chat ID**.
5. Lưu và bấm **Publish**. Chưa publish thì địa chỉ `/webhook/...` trả lỗi 404.

## 4. Thử

```bash
npm install
npm run n8n:test
```

Lệnh này gửi một lượt đặt mẫu, không ghi vào CSDL. Telegram sẽ nhận tin có khách, SĐT, sân, ngày, giờ, tổng tiền, ghi chú và mã đặt.

| Lỗi | Nguyên nhân |
| --- | --- |
| `HTTP 403` | `N8N_WEBHOOK_SECRET` khác với credential Header Auth trong n8n |
| `HTTP 404` | Workflow chưa publish, hoặc sai đường dẫn |
| `ECONNREFUSED` | n8n chưa chạy |
| n8n đã nhận nhưng không có tin | Xem mục **Executions** trong n8n; thường do sai token, sai chat id hoặc chưa nhắn cho bot |

## Nối vào trang đặt sân

`createBooking` (`src/app/actions/booking.ts`) đã có sẵn đoạn này, chạy sau khi transaction tạo Booking xong và trước `redirect()`:

```ts
import { after } from "next/server";
import { notifyNewBooking } from "@/lib/notify";

// booking được tạo kèm tên, SĐT của khách và tên sân
after(() => notifyNewBooking(txResult.booking));
```

`after()` chạy sau khi đã trả kết quả cho khách, và `notifyNewBooking` không ném lỗi, nên n8n chậm hay hỏng cũng không ảnh hưởng việc đặt sân.

## Dùng với bản trên Vercel

Vercel không gọi được `localhost`, nên cần một n8n có địa chỉ HTTPS công khai (n8n Cloud hoặc tự cài trên máy chủ). Nhập cùng workflow vào đó, rồi thêm `N8N_WEBHOOK_URL` và `N8N_WEBHOOK_SECRET` vào Environment Variables của Vercel và deploy lại.
