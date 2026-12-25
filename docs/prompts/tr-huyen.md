# Prompt theo từng bước cho Tr.Huyền
Phần việc: khung admin (sidebar + thanh trên) và header khách dùng chung cho cả nhóm, dashboard Tổng quan, Lịch đặt sân, Người dùng, bản mobile của các màn đó, deploy Vercel và sơ đồ kiến trúc (Ngày 10). Nhánh: `feature/admin-dashboard`.

**Làm xong Bước 8–10 (khung admin, header, mở PR) càng sớm càng tốt**, vì trang admin của Q.Phước và header của các bạn khác nằm trong khung này.
Cách dùng: làm lần lượt từ trên xuống. Mỗi khối là **một lần dán** vào AI. Đợi AI làm xong, tự kiểm tra trên trình duyệt, thấy ổn mới dán khối tiếp theo. Mở chat mới cũng được, vì bước nào cũng bảo AI đọc lại `docs/prompts/quy-tac-chung.md`.

## Bước 1. Figma mobile: Tổng quan (admin)

_Dán vào Figma AI. Dán vào Figma AI (Make/First Draft) trong file Figma của nhóm. Nếu màn này đã có bản desktop thì chọn khung desktop đó trước khi chạy để AI giữ đúng màu và component. Nếu chưa có bản desktop thì chạy prompt design system chung của nhóm (thay dòng MÀN CẦN LÀM bằng tên màn) để làm bản desktop trước._

```
Thiết kế bản mobile khung 390×844 (iPhone) cho màn "Tổng quan (admin)" của webapp đặt sân cầu lông Cầu Lông Pro, tiếng Việt. Dựa theo màn desktop cùng tên trong file nếu đã có (giữ nội dung và component). Hệ thống thiết kế: font Be Vietnam Pro, màu chính #16A34A, chữ link/giá #15803D, nền trang #F8FAFC, thẻ trắng bo 16 viền #E2E8F0, chữ đậm #0F172A, chữ phụ #64748B, nút/ô nhập cao 44 bo 10, badge bo tròn. Quy tắc mobile: lề 16, thẻ padding 16, Display 28/36, H1 24/32. Dữ liệu mẫu: 4 sân (Sân 1 đến Sân 4), 05:00–17:00 giá 80.000đ/giờ, giờ vàng 17:00–22:00 giá 120.000đ/giờ, tiền dạng 240.000đ. Bố cục: thanh trên nền trắng có nút menu 3 gạch, logo CL, avatar; sidebar thành ngăn kéo trượt từ trái (vẽ thêm 1 khung lúc ngăn kéo mở, nền #0F172A, lớp phủ mờ); 4 thẻ số liệu lưới 2×2; biểu đồ cột 7 ngày rộng hết; "Lượt đặt gần đây" thành danh sách thẻ.
```

## Bước 2. Figma mobile: Lịch đặt sân (admin)

_Dán vào Figma AI. Dán vào Figma AI (Make/First Draft) trong file Figma của nhóm. Nếu màn này đã có bản desktop thì chọn khung desktop đó trước khi chạy để AI giữ đúng màu và component. Nếu chưa có bản desktop thì chạy prompt design system chung của nhóm (thay dòng MÀN CẦN LÀM bằng tên màn) để làm bản desktop trước._

```
Thiết kế bản mobile khung 390×844 (iPhone) cho màn "Lịch đặt sân (admin)" của webapp đặt sân cầu lông Cầu Lông Pro, tiếng Việt. Dựa theo màn desktop cùng tên trong file nếu đã có (giữ nội dung và component). Hệ thống thiết kế: font Be Vietnam Pro, màu chính #16A34A, chữ link/giá #15803D, nền trang #F8FAFC, thẻ trắng bo 16 viền #E2E8F0, chữ đậm #0F172A, chữ phụ #64748B, nút/ô nhập cao 44 bo 10, badge bo tròn. Quy tắc mobile: lề 16, thẻ padding 16, Display 28/36, H1 24/32. Dữ liệu mẫu: 4 sân (Sân 1 đến Sân 4), 05:00–17:00 giá 80.000đ/giờ, giờ vàng 17:00–22:00 giá 120.000đ/giờ, tiền dạng 240.000đ. Bố cục: chọn ngày ở trên, chip lọc trạng thái cuộn ngang; mỗi lượt đặt một thẻ (khách + SĐT, sân, giờ, tổng tiền, badge trạng thái và thanh toán, các nút Xác nhận / Đã thu tiền / Hoàn thành / Hủy ở cuối).
```

## Bước 3. Figma mobile: Người dùng (admin)

_Dán vào Figma AI. Dán vào Figma AI (Make/First Draft) trong file Figma của nhóm. Nếu màn này đã có bản desktop thì chọn khung desktop đó trước khi chạy để AI giữ đúng màu và component. Nếu chưa có bản desktop thì chạy prompt design system chung của nhóm (thay dòng MÀN CẦN LÀM bằng tên màn) để làm bản desktop trước._

```
Thiết kế bản mobile khung 390×844 (iPhone) cho màn "Người dùng (admin)" của webapp đặt sân cầu lông Cầu Lông Pro, tiếng Việt. Dựa theo màn desktop cùng tên trong file nếu đã có (giữ nội dung và component). Hệ thống thiết kế: font Be Vietnam Pro, màu chính #16A34A, chữ link/giá #15803D, nền trang #F8FAFC, thẻ trắng bo 16 viền #E2E8F0, chữ đậm #0F172A, chữ phụ #64748B, nút/ô nhập cao 44 bo 10, badge bo tròn. Quy tắc mobile: lề 16, thẻ padding 16, Display 28/36, H1 24/32. Dữ liệu mẫu: 4 sân (Sân 1 đến Sân 4), 05:00–17:00 giá 80.000đ/giờ, giờ vàng 17:00–22:00 giá 120.000đ/giờ, tiền dạng 240.000đ. Bố cục: ô tìm kiếm, chip lọc vai trò cuộn ngang; mỗi người một thẻ (avatar chữ cái đầu, họ tên, SĐT, badge vai trò, số lượt đặt).
```

## Bước 4. Figma mobile: Header khách

_Dán vào Figma AI. Dán vào Figma AI (Make/First Draft) trong file Figma của nhóm. Nếu màn này đã có bản desktop thì chọn khung desktop đó trước khi chạy để AI giữ đúng màu và component. Nếu chưa có bản desktop thì chạy prompt design system chung của nhóm (thay dòng MÀN CẦN LÀM bằng tên màn) để làm bản desktop trước._

```
Thiết kế bản mobile khung 390×844 (iPhone) cho màn "Header khách" của webapp đặt sân cầu lông Cầu Lông Pro, tiếng Việt. Dựa theo màn desktop cùng tên trong file nếu đã có (giữ nội dung và component). Hệ thống thiết kế: font Be Vietnam Pro, màu chính #16A34A, chữ link/giá #15803D, nền trang #F8FAFC, thẻ trắng bo 16 viền #E2E8F0, chữ đậm #0F172A, chữ phụ #64748B, nút/ô nhập cao 44 bo 10, badge bo tròn. Quy tắc mobile: lề 16, thẻ padding 16, Display 28/36, H1 24/32. Dữ liệu mẫu: 4 sân (Sân 1 đến Sân 4), 05:00–17:00 giá 80.000đ/giờ, giờ vàng 17:00–22:00 giá 120.000đ/giờ, tiền dạng 240.000đ. Bố cục: header cao 56: logo CL trái, nút menu phải; vẽ thêm khung lúc menu mở (danh sách Trang chủ, Tìm sân, Lịch sử đặt, tên người dùng, Đăng xuất).
```

## Bước 5. Chuẩn bị máy và tạo nhánh

_Dán vào Antigravity_

```
Giúp tôi chuẩn bị máy để làm repo https://github.com/Chu-Dung-9891/badminton-booking trên nhánh feature/admin-dashboard. Dùng lệnh hợp với terminal của tôi (Windows PowerShell thì dùng copy thay cho cp). Làm lần lượt, báo kết quả từng việc, lỗi thì dừng lại giải thích.

1. Chưa có repo thì git clone về; có rồi thì xem git status, còn thay đổi chưa commit thì hỏi tôi, không tự xoá.
2. Kiểm tra git config user.name và user.email là tài khoản GitHub của tôi (chưa có thì hỏi tôi để đặt).
3. git fetch origin, git checkout develop, git pull. 
4. Tạo nhánh của tôi: git checkout -b feature/admin-dashboard (nhánh đã có thì checkout nó rồi git merge origin/develop). Push thử: git push -u origin feature/admin-dashboard. Bị từ chối quyền (403) thì dừng lại, bảo tôi nhờ anh Dũng thêm tài khoản tôi làm collaborator của repo.
5. Tạo .env từ .env.example nếu chưa có (không commit .env). Kiểm tra Node.js >= 22 và Docker Desktop đang chạy.
6. docker compose up -d db, npm install, npm run db:migrate, npm run db:seed.
7. npm run dev rồi cho tôi thử: http://localhost:3000/api/health thấy ok; đăng nhập /dang-nhap bằng 0900000000 / admin123 rồi vào /admin.
8. npm run lint && npm run typecheck && npm run build phải qua hết.
Chưa viết code chức năng ở bước này.
```

## Bước 6. Đọc luật và lập kế hoạch

_Dán vào Antigravity_

```
Tôi là Tr.Huyền, làm repo badminton-booking trên nhánh feature/admin-dashboard. Đọc kỹ: docs/prompts/quy-tac-chung.md (luật bắt buộc cho mọi bước sau), AGENTS.md, README.md, docs/design-system.md (cả mục Mobile), prisma/schema.prisma, prisma/seed.ts, src/lib/dal.ts, src/app/actions/auth.ts (mẫu Server Action + useActionState), src/components/auth/form-field.tsx, và các thư mục đã có trong src/app.

Phần của tôi: khung admin dùng chung (src/app/admin/layout.tsx, sidebar, thanh trên), header khách (src/components/site-header.tsx, user-menu.tsx, nav-links.tsx nếu có), trang Tổng quan /admin, /admin/lich-dat, /admin/nguoi-dung. File của tôi: các file trên và src/app/admin/page.tsx, src/app/admin/lich-dat/**, src/app/admin/nguoi-dung/**, src/app/actions/admin.ts, src/components/admin/**. Trang /admin/san do Q.Phước làm, tôi chỉ để link trong sidebar.

Chưa viết code. Trả lời tôi: (a) tóm tắt luật cần theo trong 5 gạch đầu dòng, (b) danh sách file sẽ tạo/sửa, (c) kế hoạch theo đúng các bước tôi sẽ giao tiếp theo. Có chỗ nào trong repo khác với mô tả ở trên thì báo tôi.
```

## Bước 7. Đồng bộ màu cũ

_Dán vào Antigravity_

```
Tiếp tục trên nhánh feature/admin-dashboard, theo docs/prompts/quy-tac-chung.md.

Tìm trong src/ mọi class emerald, zinc, gray, neutral còn sót (các trang đăng nhập/đăng ký, form-field, admin tạm) và đổi sang green/slate đúng docs/design-system.md. Không đổi logic. Liệt kê từng chỗ đã đổi.

Xong bước này thì dừng: liệt kê file đã đổi, cách thử, rồi chờ tôi.
```

## Bước 8. Khung admin (desktop + mobile)

_Dán vào Antigravity_

```
Tiếp tục trên nhánh feature/admin-dashboard, theo docs/prompts/quy-tac-chung.md.

Làm src/app/admin/layout.tsx theo mục Bố cục và Mobile của design system:
- Desktop: sidebar trái 256px nền slate-900, logo "CL Cầu Lông Pro", menu Tổng quan /admin, Lịch đặt sân /admin/lich-dat, Quản lý sân /admin/san, Người dùng /admin/nguoi-dung; mục đang mở bg-green-600 chữ trắng (client component nhỏ dùng usePathname, bọc Suspense). Thanh trên trắng viền dưới: ô tìm kiếm rộng 380 nền slate-100, tên + "Quản trị viên" bên phải, nút Đăng xuất dùng action logout có sẵn.
- Mobile: sidebar ẩn, thanh trên có nút menu mở ngăn kéo trượt từ trái có lớp phủ, bấm link hoặc lớp phủ thì đóng.
- Trang admin không hiện header khách: client component nhỏ ẩn SiteHeader khi đường dẫn bắt đầu bằng /admin. KHÔNG di chuyển thư mục trong src/app.
Xong bước này commit và push luôn để mở PR sớm (tôi sẽ báo nhóm).

Xong bước này thì dừng: liệt kê file đã đổi, cách thử, rồi chờ tôi.
```

## Bước 9. Header khách (desktop + mobile)

_Dán vào Antigravity_

```
Tiếp tục trên nhánh feature/admin-dashboard, theo docs/prompts/quy-tac-chung.md.

Chỉnh src/components/site-header.tsx, user-menu.tsx (và nav-links.tsx nếu develop đã có) theo design system: logo ô vuông "CL" + "Cầu Lông Pro", menu Trang chủ / Tìm sân / Lịch sử đặt, mục đang mở text-green-700; cao 72px trên desktop. Mobile: cao 56px, nút menu 3 gạch mở danh sách xổ xuống gồm các link, tên người dùng và Đăng xuất. Giữ nguyên logic đăng nhập/đăng xuất.

Xong bước này thì dừng: liệt kê file đã đổi, cách thử, rồi chờ tôi.
```

## Bước 10. Mở PR sớm cho khung giao diện

_Dán vào Antigravity_

```
Tiếp tục trên nhánh feature/admin-dashboard, theo docs/prompts/quy-tac-chung.md.

Kết thúc phần việc:
1. Thử lại toàn bộ phần của tôi ở khổ 1440px và 390px (DevTools, chế độ điện thoại), liệt kê lỗi nếu có và sửa.
2. npm run lint && npm run typecheck && npm run build phải qua hết.
3. git merge origin/develop vào nhánh (sau git fetch origin) để chắc không xung đột; có xung đột thì giải thích từng file, chờ tôi đồng ý mới sửa.
4. Commit (tiếng Việt), git push.
5. Viết sẵn tiêu đề và mô tả Pull Request feature/admin-dashboard → develop: tóm tắt, danh sách trang/file, cách thử, file chung đã sửa (nếu có). Chỉ tôi cách mở PR trên GitHub (chọn base là develop).
6. Nhắc tôi chụp màn hình minh chứng: khung admin desktop, ngăn kéo mobile, header khách desktop và menu mobile.

Xong bước này thì dừng: liệt kê file đã đổi, cách thử, rồi chờ tôi.

Ghi chú: PR này chỉ gồm khung giao diện; dashboard làm tiếp trên nhánh feature/admin-pages tạo từ develop sau khi PR này được gộp (hoặc từ chính nhánh này nếu chưa gộp).
```

## Bước 11. Trang Tổng quan

_Dán vào Antigravity_

```
Tiếp tục trên nhánh feature/admin-pages, theo docs/prompts/quy-tac-chung.md.

Làm /admin (requireAdmin trong Suspense):
- 4 thẻ số liệu: Doanh thu hôm nay, Doanh thu tháng này (tổng totalPrice của Booking paymentStatus PAID hoặc status COMPLETED), Lượt đặt hôm nay (khác CANCELLED), Tỉ lệ lấp sân hôm nay (giờ đã đặt / tổng giờ mở cửa của sân isActive theo PriceRule); mỗi thẻ so với hôm qua hoặc tháng trước (mũi tên xanh/đỏ, %).
- Biểu đồ cột doanh thu 7 ngày vẽ bằng div + Tailwind.
- Bảng 8 lượt đặt gần nhất.
- Dùng aggregate/groupBy, giờ Asia/Ho_Chi_Minh, không truy vấn trong vòng lặp. Mobile: thẻ 2×2, bảng thành thẻ.

Xong bước này thì dừng: liệt kê file đã đổi, cách thử, rồi chờ tôi.
```

## Bước 12. Trang Lịch đặt sân

_Dán vào Antigravity_

```
Tiếp tục trên nhánh feature/admin-pages, theo docs/prompts/quy-tac-chung.md.

Làm /admin/lich-dat: chọn ngày (?ngay=), chip lọc trạng thái, bảng lượt đặt kèm tên + SĐT khách. Server Actions trong src/app/actions/admin.ts (mỗi cái requireAdmin): Xác nhận (PENDING→CONFIRMED), Đã thu tiền (paymentStatus PAID, paidAt nếu schema có), Hoàn thành (→COMPLETED), Hủy (→CANCELLED, có xác nhận). Chặn chuyển trạng thái vô lý (đã hủy thì không hoàn thành...). Mobile: danh sách thẻ.

Xong bước này thì dừng: liệt kê file đã đổi, cách thử, rồi chờ tôi.
```

## Bước 13. Trang Người dùng

_Dán vào Antigravity_

```
Tiếp tục trên nhánh feature/admin-pages, theo docs/prompts/quy-tac-chung.md.

Làm /admin/nguoi-dung: tìm theo tên/SĐT, chip lọc vai trò (Khách hàng / Quản trị viên), bảng Họ tên + avatar chữ cái đầu, SĐT, Email, Vai trò (badge), Số lượt đặt (_count), Ngày tạo; phân trang 10 dòng. /admin/nguoi-dung/[id]: thông tin và lịch sử đặt của người đó. Không làm khóa tài khoản (schema chưa có cột). Mobile: danh sách thẻ.

Xong bước này thì dừng: liệt kê file đã đổi, cách thử, rồi chờ tôi.
```

## Bước 14. Kiểm tra, push và mở PR dashboard

_Dán vào Antigravity_

```
Tiếp tục trên nhánh feature/admin-pages, theo docs/prompts/quy-tac-chung.md.

Kết thúc phần việc:
1. Thử lại toàn bộ phần của tôi ở khổ 1440px và 390px (DevTools, chế độ điện thoại), liệt kê lỗi nếu có và sửa.
2. npm run lint && npm run typecheck && npm run build phải qua hết.
3. git merge origin/develop vào nhánh (sau git fetch origin) để chắc không xung đột; có xung đột thì giải thích từng file, chờ tôi đồng ý mới sửa.
4. Commit (tiếng Việt), git push.
5. Viết sẵn tiêu đề và mô tả Pull Request feature/admin-pages → develop: tóm tắt, danh sách trang/file, cách thử, file chung đã sửa (nếu có). Chỉ tôi cách mở PR trên GitHub (chọn base là develop).
6. Nhắc tôi chụp màn hình minh chứng: Tổng quan, Lịch đặt sân (các nút đổi trạng thái), Người dùng, chi tiết người dùng, cả khổ desktop và điện thoại.

Xong bước này thì dừng: liệt kê file đã đổi, cách thử, rồi chờ tôi.
```

## Bước 15. Deploy Vercel và sơ đồ kiến trúc (Ngày 10)

_Dán vào Antigravity_

```
Nhánh feature/vercel từ develop mới nhất, theo docs/prompts/quy-tac-chung.md. Repo dùng Next.js 16, Prisma 7 + PostgreSQL, next.config.ts có output "standalone".
1. Chỉ tôi từng bước: tạo PostgreSQL miễn phí (Neon qua Vercel Marketplace), import repo vào Vercel, đặt DATABASE_URL và SESSION_SECRET (openssl rand -base64 32), chạy npm run db:deploy và seed lên CSDL mới.
2. Sửa cấu hình nếu cần cho Vercel (build chạy prisma generate, adapter pg chạy được), giải thích từng thay đổi, không làm hỏng build Docker.
3. Lấy VERCEL_ORG_ID, VERCEL_PROJECT_ID (vercel link), chỉ cách tạo VERCEL_TOKEN để đưa N.Trường thêm vào GitHub Secrets; không ghi vào repo.
4. Vẽ sơ đồ kiến trúc deploy bằng Mermaid trong docs/kien-truc-deploy.md: lập trình viên → GitHub (develop/main, PR) → GitHub Actions (lint, test, build) → Docker Hub và Vercel → Neon PostgreSQL; người dùng → Vercel; app → n8n → Telegram/Email. Kèm giải thích tiếng Việt cho báo cáo.
5. Thêm link web vào README.md, commit, push, viết mô tả PR vào develop. Nhắc tôi chụp trang Vercel deploy thành công và web chạy thật.
```

## Bước 16. Cập nhật khi develop có code mới (dùng lại nhiều lần)

_Dán vào Antigravity_

```
Tiếp tục trên nhánh feature/admin-dashboard (hoặc feature/admin-pages), theo docs/prompts/quy-tac-chung.md.

Nhóm vừa gộp code mới vào develop. Cập nhật nhánh của tôi mà không mất code:
1. git status: còn thay đổi chưa commit thì commit trước hoặc hỏi tôi.
2. git fetch origin rồi git merge origin/develop. Có xung đột thì liệt kê từng file, giải thích hai bên khác nhau thế nào, đề xuất cách giữ và chờ tôi đồng ý.
3. Nếu prisma/migrations hoặc package.json thay đổi: npm install rồi npm run db:migrate (không tự tạo migration mới).
4. lint, typecheck, build; npm run dev thử lại phần của tôi.
5. git push để PR tự cập nhật.

Xong bước này thì dừng: liệt kê file đã đổi, cách thử, rồi chờ tôi.
```
