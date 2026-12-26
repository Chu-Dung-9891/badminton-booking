# 🏸 Webapp đặt sân cầu lông

[![CI](https://github.com/Chu-Dung-9891/badminton-booking/actions/workflows/ci.yml/badge.svg)](https://github.com/Chu-Dung-9891/badminton-booking/actions/workflows/ci.yml)

Ứng dụng web cho phép khách xem lịch trống và đặt sân cầu lông trực tuyến. Thanh toán mặc định là **trả tại sân**.

## Công nghệ

| Thành phần | Lựa chọn |
| --- | --- |
| Frontend + Backend | Next.js (App Router, TypeScript) |
| Giao diện | Tailwind CSS, font Be Vietnam Pro |
| Cơ sở dữ liệu | PostgreSQL 17 |
| ORM | Prisma 7 (driver adapter `pg`) |
| Môi trường dev | Docker + Docker Compose |
| Triển khai (dự kiến) | Vercel, CI bằng GitHub Actions, tự động hoá bằng n8n |

## Chạy nhanh bằng Docker (khuyên dùng)

Yêu cầu: đã cài [Docker Desktop](https://www.docker.com/products/docker-desktop/).

```bash
cp .env.example .env
docker compose up --build
```

Sau khi chạy:

- App: http://localhost:3000
- Kiểm tra kết nối CSDL: http://localhost:3000/api/health
- Adminer (xem CSDL trên web): http://localhost:8080 (System: PostgreSQL, Server: `db`, User/Password/Database: `badminton`)

Container app tự chạy migration khi khởi động. Muốn có dữ liệu mẫu (4 sân và bảng giá), chạy thêm:

```bash
docker compose exec app npm run db:seed
```

Dừng: `docker compose down`. Xoá luôn dữ liệu CSDL: `docker compose down -v`.

## Chạy trên máy (không dùng Docker cho app)

Yêu cầu: Node.js 22 trở lên.

```bash
cp .env.example .env
docker compose up -d db      # chỉ bật PostgreSQL
npm install                  # tự chạy prisma generate
npm run db:migrate           # tạo bảng
npm run db:seed              # dữ liệu mẫu
npm run dev                  # http://localhost:3000
```

## Các lệnh hay dùng

| Lệnh | Tác dụng |
| --- | --- |
| `npm run dev` | Chạy app ở chế độ dev |
| `npm run build` / `npm start` | Build và chạy bản production |
| `npm run lint` | Kiểm tra code bằng ESLint |
| `npm run typecheck` | Kiểm tra kiểu TypeScript |
| `npm test` | Chạy test tự động bằng Vitest (`src/**/*.test.ts`) |
| `npm run db:migrate` | Tạo migration mới khi sửa `prisma/schema.prisma` |
| `npm run db:deploy` | Áp migration có sẵn (dùng khi triển khai) |
| `npm run db:seed` | Nạp dữ liệu mẫu |
| `npm run db:studio` | Mở Prisma Studio để xem/sửa dữ liệu |
| `npm run n8n:test` | Gửi một lượt đặt mẫu sang n8n để thử thông báo |

## Cấu trúc thư mục

```
.
├── prisma/
│   ├── schema.prisma        # Mô hình dữ liệu: User, Court, PriceRule, Booking
│   ├── migrations/          # Lịch sử thay đổi CSDL
│   └── seed.ts              # Dữ liệu mẫu
├── public/                  # Ảnh, icon tĩnh
├── src/
│   ├── app/                 # Trang và API (App Router)
│   │   ├── api/health/      # GET /api/health: kiểm tra app + CSDL
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/          # Component giao diện dùng chung
│   ├── lib/
│   │   ├── prisma.ts        # Prisma Client dùng chung
│   │   ├── dal.ts           # getCurrentUser / requireUser / requireAdmin
│   │   ├── session.ts       # Tạo/đọc/xoá cookie phiên đăng nhập
│   │   └── password.ts      # Băm và kiểm tra mật khẩu
│   ├── types/               # Kiểu TypeScript dùng chung
│   └── generated/prisma/    # Prisma Client sinh tự động (không commit)
├── Dockerfile               # Các stage: dev, builder, runner (production)
├── docker-compose.yml       # db + app + adminer cho môi trường dev
├── prisma.config.ts         # Cấu hình Prisma CLI
└── .env.example             # Mẫu biến môi trường
```

## Mô hình dữ liệu

- **User**: khách đặt sân hoặc chủ sân (`role`: `CUSTOMER` / `ADMIN`), định danh bằng số điện thoại.
- **Court**: sân cầu lông (Sân 1, Sân 2, ...).
- **PriceRule**: giá theo khung giờ cho từng sân, có thể khác nhau theo thứ trong tuần.
- **Booking**: một lượt đặt sân, gồm giờ bắt đầu/kết thúc, tổng tiền, trạng thái (`PENDING`, `CONFIRMED`, `CANCELLED`, `COMPLETED`). Thanh toán mặc định `ON_SITE` (trả tại sân), `paymentStatus` = `UNPAID` cho tới khi chủ sân thu tiền.

## Đăng nhập và phân quyền

- Trang **/dang-ky**: khách tự tạo tài khoản bằng họ tên, số điện thoại (10 số), email (không bắt buộc) và mật khẩu (≥ 8 ký tự, có chữ và số). Tài khoản tự đăng ký luôn là `CUSTOMER`.
- Trang **/dang-nhap**: đăng nhập bằng số điện thoại + mật khẩu. Đăng nhập xong khách về trang chủ, chủ sân về `/admin`.
- Tài khoản chủ sân mẫu (sau khi chạy `npm run db:seed`): SĐT `0900000000`, mật khẩu `admin123`.
- Mật khẩu băm bằng `scrypt` (có sẵn trong Node). Phiên đăng nhập là JWT ký bằng `SESSION_SECRET`, lưu trong cookie `httpOnly`, hạn 7 ngày.
- Khu vực `/admin/*` chỉ dành cho `ADMIN`: `src/proxy.ts` chặn sớm, và trang vẫn tự kiểm tra lại bằng CSDL.

Cách dùng trong code của các nhánh khác:

```tsx
import { getCurrentUser, requireUser, requireAdmin } from "@/lib/dal";

const user = await getCurrentUser(); // null nếu chưa đăng nhập
const me = await requireUser("/lich-su"); // chưa đăng nhập → chuyển sang /dang-nhap?next=/lich-su
const admin = await requireAdmin(); // không phải ADMIN → về trang chủ
```

Các hàm này đọc cookie, nên component gọi chúng phải nằm trong `<Suspense>` (dự án bật `cacheComponents`). Server Action và Route Handler cũng phải tự gọi `requireUser`/`requireAdmin`, không dựa vào việc nút đã bị ẩn trên giao diện.

## Build image production

```bash
docker build --target runner -t badminton-booking .
docker run -p 3000:3000 -e DATABASE_URL="postgresql://..." -e SESSION_SECRET="..." badminton-booking
```

## Docker Hub

- **Tên image:** `mielchu/badminton-booking`
- **Các tag:** `v1.0`, `latest`

### Biến môi trường cần có

| Biến | Bắt buộc | Mô tả |
| --- | --- | --- |
| `DATABASE_URL` | Có | Chuỗi kết nối PostgreSQL, VD: `postgresql://badminton:badminton@<host>:5432/badminton?schema=public` |
| `SESSION_SECRET` | Có | Khoá ký cookie phiên đăng nhập (tối thiểu 32 ký tự, tự tạo bằng `openssl rand -base64 32`; không dùng khoá mẫu khi chạy thật) |
| `PORT` | Không | Cổng lắng nghe trong container (mặc định `3000`) |
| `HOSTNAME` | Không | Địa chỉ lắng nghe (mặc định `0.0.0.0`) |

### Chạy migration cho CSDL mới

Image production không kèm Prisma CLI, nên chạy các lệnh này từ mã nguồn của repo (cần Node.js 22 trở lên), với `DATABASE_URL` trong file `.env` trỏ tới CSDL mới:

```bash
npm ci
npm run db:deploy
npm run db:seed   # tuỳ chọn: dữ liệu mẫu (chủ sân 0900000000 / admin123)
```

### Pull và chạy image

```bash
docker pull mielchu/badminton-booking:v1.0
docker run -d --name badminton-app -p 3000:3000 \
  -e DATABASE_URL="postgresql://badminton:badminton@<host>:5432/badminton?schema=public" \
  -e SESSION_SECRET="<khoa-bi-mat-32-ky-tu-tro-len>" \
  mielchu/badminton-booking:v1.0
```

> Trên **Windows PowerShell**, viết trên một dòng hoặc dùng dấu backtick `` ` `` thay cho `\`. Nếu chạy cùng container `db` của Docker Compose, thêm `--network badminton-booking_default` và dùng host `db`.

Kiểm tra kết nối: `http://localhost:3000/api/health` → `{ "status": "ok", "database": "ok" }`.

## Thông báo đặt sân qua n8n

Lượt đặt mới được gửi sang n8n để nhắn Telegram cho chủ sân. Bật n8n bằng `docker compose --profile n8n up -d`, rồi làm theo [docs/n8n/README.md](docs/n8n/README.md).

## Triển khai trực tuyến (Vercel)

- **Link web (Production):** https://badminton-booking-rho.vercel.app
- **Sơ đồ kiến trúc deploy:** xem [docs/kien-truc-deploy.md](docs/kien-truc-deploy.md)

## Lộ trình

1. ✅ Lập kế hoạch trên Trello
2. ✅ Thiết kế giao diện trên Figma
3. ✅ Dựng nền dự án: GitHub + Docker (repo này)
4. 🚧 Viết tính năng với Antigravity (Next.js + PostgreSQL), mỗi người một nhánh từ `develop`
   - ✅ Đăng ký, đăng nhập, phân quyền chủ sân
   - ✅ Design system dùng chung, có quy tắc bản mobile ([docs/design-system.md](docs/design-system.md)), và prompt theo từng bước cho từng thành viên ([docs/prompts/](docs/prompts/README.md))
   - ✅ Quy trình Git: nhánh `develop`, mỗi tính năng một nhánh `feature/*`, gộp qua Pull Request vào `develop`
   - 🔍 Thanh toán giả lập và lịch sử đặt sân (N.Trường, `feature/payment`, PR #3): đã có code, cần chuyển PR sang `develop` và thêm bản mobile
   - ⏳ Khung admin và header khách (Tr.Huyền, `feature/admin-dashboard`), rồi Tổng quan, Lịch đặt sân, Người dùng (`feature/admin-pages`)
   - ⏳ Quản lý sân và bảng giá (Q.Phước, `feature/court-management`)
   - ⏳ Tìm sân, chọn giờ, đặt sân, chống trùng lịch (K.Nam, `feature/booking`)
   - ⏳ Bản mobile (responsive): màn của ai người đó làm
5. 🔍 CI với GitHub Actions (N.Trường, `feature/ci`, PR #4) và CD Docker/Vercel (`feature/cd`, PR #5): đã có code, cần chuyển PR sang `develop`
   - ⏳ Đóng gói và đẩy image lên Docker Hub (Q.Phước, `feature/docker-hub`)
6. ⏳ Triển khai lên Vercel và sơ đồ kiến trúc (Tr.Huyền, `feature/vercel`)
7. 🚧 Tự động hoá thông báo đặt sân mới với n8n: đã có hàm gửi và workflow Telegram, còn chờ nối vào trang đặt sân (`feature/booking`)

Ký hiệu: ✅ xong · 🔍 có Pull Request, chờ xem và gộp · 🚧 đang làm · ⏳ chưa bắt đầu
