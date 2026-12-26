# Kiến trúc triển khai (Deploy Architecture)

Tài liệu mô tả luồng phát triển, kiểm thử tự động (CI/CD) và kiến trúc vận hành thực tế của hệ thống **Đặt sân cầu lông (Cầu Lông Pro)**.

## Sơ đồ kiến trúc tổng thể

```mermaid
flowchart LR
  Dev["Lập trình viên"] -->|"Push / Mở Pull Request"| GH["GitHub (develop / main)"]
  GH -->|"Kích hoạt workflow"| GHA["GitHub Actions (lint, typecheck, test, build)"]
  GHA -->|"Đẩy image production"| DH["Docker Hub"]
  GHA -->|"Triển khai tự động"| Vercel["Vercel (Next.js App)"]

  User["Người dùng (Khách & Chủ sân)"] -->|"HTTPS"| Vercel
  Vercel -->|"Prisma 7 + adapter pg"| Supabase["Supabase PostgreSQL"]
  Vercel -->|"Webhook đặt sân mới (dự kiến)"| N8N["n8n (Tự động hóa)"]
  N8N -->|"Gửi thông báo"| TG["Telegram của chủ sân"]
```

## Giải thích từng thành phần cho báo cáo

1. **Lập trình viên & GitHub (`develop` / `main`, Pull Request):**
   - Mỗi thành viên phát triển tính năng trên nhánh `feature/*` tách từ `develop`.
   - Khi hoàn thành, mở Pull Request (PR) vào `develop` để kiểm tra chéo (code review) trước khi gộp; nhánh `main` giữ bản ổn định cho môi trường production.

2. **GitHub Actions (CI/CD):**
   - Tự động chạy khi có PR hoặc push lên `develop`/`main`: kiểm tra quy chuẩn code (`npm run lint`), kiểu TypeScript (`npm run typecheck`), unit test và build thử (`npm run build`).
   - Khi code đạt chuẩn: đóng gói Docker image đẩy lên **Docker Hub** và kích hoạt triển khai lên **Vercel**.

3. **Vercel (Next.js 16 App Router):**
   - Lưu trữ và chạy ứng dụng Next.js (giao diện khách, khu vực quản trị `/admin`, Server Actions và API Routes).
   - Tự động sinh Prisma Client (`prisma generate`) khi build và kết nối tới CSDL qua biến môi trường `DATABASE_URL`, xác thực phiên đăng nhập bằng JWT ký với `SESSION_SECRET`.

4. **Supabase PostgreSQL:**
   - Cơ sở dữ liệu PostgreSQL cloud miễn phí (tích hợp qua Vercel Marketplace hoặc tạo trực tiếp trên Supabase), lưu trữ bảng `User`, `Court`, `PriceRule`, `Booking`.
   - Kết nối trực tiếp từ Next.js thông qua Prisma 7 driver adapter `@prisma/adapter-pg` (dùng Transaction pooler cổng `6543` trên Vercel, Session pooler cổng `5432` khi chạy migration).

5. **Tự động hóa thông báo (`n8n` → Telegram):**
   - Ứng dụng có hàm `notifyNewBooking` gửi webhook kèm khóa bí mật sang **n8n**; `n8n` nhắn thông tin lượt đặt cho chủ sân qua **Telegram**. Workflow và cách cài: [docs/n8n/README.md](n8n/README.md).
   - Hiện chạy trên máy bằng Docker Compose. Phần còn dự kiến: nối vào trang đặt sân (`feature/booking`) và một n8n có địa chỉ công khai để bản trên Vercel gọi được.
