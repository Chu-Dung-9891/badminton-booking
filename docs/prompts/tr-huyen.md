# Prompt cho Tr.Huyền

> Prompt dùng với Antigravity (hoặc công cụ AI khác). Mỗi khối code là một prompt, copy nguyên khối dán vào.
> Màu, font, component lấy từ [docs/design-system.md](../design-system.md), nên giao diện của cả nhóm giống nhau.

## 1. Figma (Ngày 2–3)

Dùng prompt design system chung của nhóm (anh Dũng gửi). Thay dòng **"Dữ liệu mẫu: ..."** bằng dòng đầu tiên dưới đây để khớp dữ liệu thật trong app, và thay dòng **"MÀN CẦN LÀM: ..."** bằng từng dòng còn lại (mỗi màn chạy một lần):

```
Dữ liệu mẫu: 4 sân (Sân 1 đến Sân 4), giá 05:00–17:00 là 80.000đ/giờ, giờ vàng 17:00–22:00 là 120.000đ/giờ, định dạng tiền "320.000đ".

MÀN CẦN LÀM: Tổng quan (admin dashboard) – 4 thẻ số liệu (Doanh thu hôm nay, Lượt đặt hôm nay, Tỉ lệ lấp sân hôm nay, Doanh thu tháng này) mỗi thẻ có so sánh với hôm qua/tháng trước; biểu đồ cột doanh thu 7 ngày; bảng "Lượt đặt gần đây" (Khách, Sân, Giờ, Tổng tiền, Trạng thái, Thanh toán); khối "Lịch hôm nay" dạng lưới 4 sân × giờ.

MÀN CẦN LÀM: Lịch đặt sân (admin) – chọn ngày, bảng lượt đặt (Mã, Khách + SĐT, Sân, Giờ, Tổng tiền, Trạng thái, Thanh toán, Thao tác: Xác nhận, Đã thu tiền, Hoàn thành, Hủy), chip lọc theo trạng thái.

MÀN CẦN LÀM: Người dùng (admin) – ô tìm theo tên/SĐT, chip lọc Tất cả / Khách hàng / Quản trị viên, bảng Họ tên + avatar chữ cái đầu, SĐT, Email, Vai trò (badge), Số lượt đặt, Ngày tạo; trang chi tiết người dùng có lịch sử đặt sân.

Ngày 3: gom các màu, kiểu chữ, component (nút, ô nhập, badge, chip, bảng, thẻ, sidebar, header) thành trang "Design System" trong Figma với Color styles, Text styles, Components có variants, rồi nối các màn của cả nhóm thành prototype bấm được (Trang chủ → Chọn giờ → Thanh toán → Lịch sử; Đăng nhập admin → Tổng quan → Quản lý sân).
```

## 2. Code chức năng (Ngày 4–7, nhánh `feature/admin-dashboard`)

```
Bạn đang làm trong repo badminton-booking: webapp đặt sân cầu lông bằng Next.js 16 (App Router, TypeScript), Tailwind CSS 4, Prisma 7 + PostgreSQL, đã có đăng nhập/phân quyền.

Trước khi viết code, đọc kỹ: AGENTS.md, README.md, docs/design-system.md, prisma/schema.prisma, prisma/seed.ts, src/lib/dal.ts, src/app/actions/auth.ts (mẫu Server Action + useActionState), src/components/auth/form-field.tsx. Next.js 16 khác nhiều so với bản bạn biết: khi không chắc API nào, đọc tài liệu trong node_modules/next/dist/docs/ thay vì đoán.

Quy tắc chung (cả nhóm 5 người đều theo):
1. Git: làm trên nhánh feature/admin-dashboard tạo từ develop (git checkout develop && git pull && git checkout -b feature/admin-dashboard). Commit nhỏ, message tiếng Việt. Xong thì push và mở Pull Request vào develop, không push thẳng vào develop/main.
2. Giao diện: đúng docs/design-system.md. Chỉ dùng các class Tailwind có trong file đó (green, slate, amber, red, blue). Không dùng emerald/zinc/gray, không tự thêm màu hex, font hay thư viện UI (shadcn, MUI...). Toàn bộ chữ hiển thị, thông báo lỗi và comment bằng tiếng Việt, tiền dạng 320.000đ.
3. CSDL: chỉ dùng `prisma` từ src/lib/prisma.ts, kiểu từ @/generated/prisma/client. Không sửa prisma/schema.prisma (chỉ N.Trường được sửa, để tránh xung đột migration); cần thêm cột thì báo nhóm trước.
4. Đăng nhập: lấy người dùng bằng getCurrentUser/requireUser/requireAdmin trong src/lib/dal.ts. Component gọi các hàm này (hoặc đọc cookies/searchParams) phải nằm trong <Suspense> vì dự án bật cacheComponents. Mỗi Server Action phải tự gọi requireUser/requireAdmin và tự kiểm tra dữ liệu đầu vào ở server, không tin việc nút đã ẩn trên giao diện.
5. Phạm vi: chỉ tạo/sửa các file thuộc phần của mình dưới đây. Cần sửa file chung (site-header, layout, lib của người khác) thì sửa tối thiểu và ghi rõ trong mô tả PR.
6. Trước mỗi commit chạy: npm run lint && npm run typecheck && npm run build, phải qua hết. Chạy thử bằng docker compose up hoặc npm run dev, dữ liệu mẫu bằng npm run db:seed (tài khoản chủ sân 0900000000 / admin123).
7. Làm từng bước, mỗi bước xong thì cho tôi xem file đã đổi và cách thử trước khi làm bước tiếp.

PHẦN CỦA TÔI: khung giao diện admin (sidebar + thanh trên) dùng chung, trang Tổng quan, Lịch đặt sân và Người dùng; chỉnh header khách theo design system.

File thuộc phần tôi: src/app/admin/layout.tsx , src/app/admin/page.tsx , src/app/admin/lich-dat/** , src/app/admin/nguoi-dung/** , src/app/actions/admin.ts , src/components/admin/** , src/components/site-header.tsx và src/components/user-menu.tsx (chỉ đổi kiểu). Trang /admin/san do Q.Phước làm, chỉ cần có link trong sidebar.

Việc cần làm (làm bước 1 trước và đẩy PR sớm vì các bạn khác dùng chung):
1. Khung admin src/app/admin/layout.tsx đúng phần "Bố cục" trong docs/design-system.md: sidebar trái 256px nền slate-900 có logo "CL Cầu Lông Pro", menu Tổng quan /admin, Lịch đặt sân /admin/lich-dat, Quản lý sân /admin/san, Người dùng /admin/nguoi-dung (mục đang mở nền green-600 chữ trắng, xác định bằng usePathname trong một client component nhỏ); thanh trên trắng viền dưới với ô tìm kiếm rộng 380 nền slate-100 và tên + vai trò admin bên phải, nút Đăng xuất (dùng action logout có sẵn trong src/app/actions/auth.ts). Trang admin không hiện header khách: tạo một client component nhỏ dùng usePathname để ẩn SiteHeader khi đường dẫn bắt đầu bằng /admin. KHÔNG di chuyển thư mục trong src/app (để không đụng code của các bạn khác).
2. Đổi kiểu src/components/site-header.tsx và user-menu.tsx theo design system (logo ô vuông "CL", menu Trang chủ / Tìm sân / Lịch sử đặt, cao 72px). Thay toàn bộ emerald/zinc cũ trong các trang đăng nhập/đăng ký sang green/slate cho đồng bộ, không đổi logic.
3. /admin Tổng quan (requireAdmin): 4 thẻ số liệu — Doanh thu hôm nay và Doanh thu tháng này (tổng totalPrice của Booking paymentStatus PAID hoặc status COMPLETED), Lượt đặt hôm nay (không tính CANCELLED), Tỉ lệ lấp sân hôm nay (số giờ đã đặt / tổng giờ mở cửa của các sân đang hoạt động theo PriceRule); mỗi thẻ so với hôm qua/tháng trước. Biểu đồ cột doanh thu 7 ngày vẽ bằng div + Tailwind (không cài thư viện biểu đồ). Bảng 8 lượt đặt gần nhất. Tính theo giờ Asia/Ho_Chi_Minh, gom truy vấn bằng prisma aggregate/groupBy, không lặp truy vấn trong vòng for.
4. /admin/lich-dat: chọn ngày (?ngay=), lọc trạng thái, bảng lượt đặt kèm tên + SĐT khách. Server Actions trong src/app/actions/admin.ts (mỗi cái requireAdmin): xác nhận (PENDING→CONFIRMED), đã thu tiền (paymentStatus PAID), hoàn thành (→COMPLETED), hủy (→CANCELLED, hỏi xác nhận). Chặn chuyển trạng thái vô lý (vd đã hủy thì không hoàn thành).
5. /admin/nguoi-dung: tìm theo tên/SĐT, lọc vai trò, bảng có số lượt đặt (_count), phân trang 10 dòng; /admin/nguoi-dung/[id] xem thông tin và lịch sử đặt của người đó. Không làm khóa tài khoản (schema chưa có cột này).

Xong thì: chạy lint/typecheck/build, chụp màn hình từng trang (minh chứng), push và mở PR feature/admin-dashboard → develop.
```

## 3. Deploy Vercel + sơ đồ kiến trúc (Ngày 10)

```
Repo badminton-booking (Next.js 16, Prisma 7 + PostgreSQL, next.config.ts có output "standalone"). Tôi cần deploy lên Vercel và vẽ sơ đồ kiến trúc deploy. Làm trên nhánh feature/vercel từ develop.

1. Hướng dẫn tôi từng bước: tạo CSDL PostgreSQL trên cloud miễn phí (Neon, qua Vercel Marketplace), import repo vào Vercel, đặt biến môi trường DATABASE_URL và SESSION_SECRET (tạo bằng openssl rand -base64 32), chạy migration lên CSDL mới (npm run db:deploy) và seed dữ liệu mẫu.
2. Sửa cấu hình nếu cần cho Vercel (ví dụ script build chạy prisma generate, kiểm tra Prisma driver adapter pg chạy được trên Vercel). Giải thích từng thay đổi, không làm hỏng build Docker.
3. Lấy giá trị VERCEL_ORG_ID, VERCEL_PROJECT_ID (vercel link) và hướng dẫn tạo VERCEL_TOKEN để đưa N.Trường thêm vào GitHub Secrets; không ghi các giá trị này vào repo.
4. Vẽ sơ đồ kiến trúc deploy bằng Mermaid trong docs/kien-truc-deploy.md: Lập trình viên → GitHub (develop/main, Pull Request) → GitHub Actions (lint, test, build) → Docker Hub (image v1.0/latest) và Vercel (web) → Neon PostgreSQL; người dùng → Vercel; app → n8n webhook → Telegram/Email chủ sân. Kèm đoạn giải thích tiếng Việt cho báo cáo.
5. Thêm link web đã deploy vào README.md, mở PR vào develop. Nhắc tôi chụp màn hình trang Vercel deploy thành công và web chạy thật.
```
