# Prompt cho N.Trường

> Prompt dùng với Antigravity (hoặc công cụ AI khác). Mỗi khối code là một prompt, copy nguyên khối dán vào.
> Màu, font, component lấy từ [docs/design-system.md](../design-system.md), nên giao diện của cả nhóm giống nhau.

## 1. Figma (Ngày 2)

Dùng prompt design system chung của nhóm (anh Dũng gửi). Thay dòng **"Dữ liệu mẫu: ..."** bằng dòng đầu tiên dưới đây để khớp dữ liệu thật trong app, và thay dòng **"MÀN CẦN LÀM: ..."** bằng từng dòng còn lại (mỗi màn chạy một lần):

```
Dữ liệu mẫu: 4 sân (Sân 1 đến Sân 4), giá 05:00–17:00 là 80.000đ/giờ, giờ vàng 17:00–22:00 là 120.000đ/giờ, định dạng tiền "320.000đ".

MÀN CẦN LÀM: Thanh toán (khách) – bên trái thẻ "Thông tin đặt sân" (sân, ngày, giờ, ghi chú, tổng tiền 240.000đ); bên phải thẻ chọn phương thức: "Trả tại sân" và "Chuyển khoản QR (giả lập)" dạng ô chọn lớn có viền xanh khi chọn; khi chọn QR hiện mã QR mẫu, số tiền, nội dung chuyển khoản, đồng hồ đếm ngược 10:00; nút "Tôi đã thanh toán". Vẽ thêm 2 trạng thái: Thanh toán thành công (dấu tích xanh) và Thanh toán thất bại (đỏ, nút Thử lại).

MÀN CẦN LÀM: Lịch sử đặt sân (khách) – chip lọc Tất cả / Sắp tới / Đã hoàn thành / Đã hủy; bảng hoặc danh sách thẻ: Mã đặt, Sân, Ngày, Giờ, Tổng tiền, Trạng thái (badge), Thanh toán (badge Chưa thanh toán/Đã thanh toán), Thao tác (Xem, Hủy đặt, Thanh toán); trạng thái rỗng "Bạn chưa đặt sân nào" có nút Đặt sân ngay.
```

## 2. Code chức năng (Ngày 4–7, nhánh `feature/payment`)

```
Bạn đang làm trong repo badminton-booking: webapp đặt sân cầu lông bằng Next.js 16 (App Router, TypeScript), Tailwind CSS 4, Prisma 7 + PostgreSQL, đã có đăng nhập/phân quyền.

Trước khi viết code, đọc kỹ: AGENTS.md, README.md, docs/design-system.md, prisma/schema.prisma, prisma/seed.ts, src/lib/dal.ts, src/app/actions/auth.ts (mẫu Server Action + useActionState), src/components/auth/form-field.tsx. Next.js 16 khác nhiều so với bản bạn biết: khi không chắc API nào, đọc tài liệu trong node_modules/next/dist/docs/ thay vì đoán.

Quy tắc chung (cả nhóm 5 người đều theo):
1. Git: làm trên nhánh feature/payment tạo từ develop (git checkout develop && git pull && git checkout -b feature/payment). Commit nhỏ, message tiếng Việt. Xong thì push và mở Pull Request vào develop, không push thẳng vào develop/main.
2. Giao diện: đúng docs/design-system.md. Chỉ dùng các class Tailwind có trong file đó (green, slate, amber, red, blue). Không dùng emerald/zinc/gray, không tự thêm màu hex, font hay thư viện UI (shadcn, MUI...). Toàn bộ chữ hiển thị, thông báo lỗi và comment bằng tiếng Việt, tiền dạng 320.000đ.
3. CSDL: chỉ dùng `prisma` từ src/lib/prisma.ts, kiểu từ @/generated/prisma/client. Phần của tôi là người DUY NHẤT trong nhóm được sửa prisma/schema.prisma; sửa xong chạy npm run db:migrate và commit cả thư mục prisma/migrations, báo cả nhóm sau khi PR được gộp.
4. Đăng nhập: lấy người dùng bằng getCurrentUser/requireUser/requireAdmin trong src/lib/dal.ts. Component gọi các hàm này (hoặc đọc cookies/searchParams) phải nằm trong <Suspense> vì dự án bật cacheComponents. Mỗi Server Action phải tự gọi requireUser/requireAdmin và tự kiểm tra dữ liệu đầu vào ở server, không tin việc nút đã ẩn trên giao diện.
5. Phạm vi: chỉ tạo/sửa các file thuộc phần của mình dưới đây. Cần sửa file chung (site-header, layout, lib của người khác) thì sửa tối thiểu và ghi rõ trong mô tả PR.
6. Trước mỗi commit chạy: npm run lint && npm run typecheck && npm run build, phải qua hết. Chạy thử bằng docker compose up hoặc npm run dev, dữ liệu mẫu bằng npm run db:seed (tài khoản chủ sân 0900000000 / admin123).
7. Làm từng bước, mỗi bước xong thì cho tôi xem file đã đổi và cách thử trước khi làm bước tiếp.

PHẦN CỦA TÔI: thanh toán giả lập sau khi đặt sân + trang lịch sử đặt sân của khách.

File thuộc phần tôi: src/app/thanh-toan/** , src/app/lich-su/** , src/app/actions/payment.ts , src/components/payment/** , prisma/schema.prisma (chỉ phần enum thanh toán). Phần đặt sân (tạo Booking, src/lib/booking.ts) do K.Nam làm: sau khi đặt, khách được chuyển tới /thanh-toan/<bookingId>. Trong lúc chờ code của Nam, tạo Booking thử bằng npm run db:studio.

Việc cần làm:
1. Schema: thêm giá trị BANK_TRANSFER (chuyển khoản QR giả lập) vào enum PaymentMethod, giữ ON_SITE là mặc định. Thêm cột paidAt DateTime? vào Booking. Chạy npm run db:migrate -- --name add_bank_transfer.
2. /thanh-toan/[id]: requireUser("/thanh-toan/<id>"), chỉ chủ của Booking xem được (người khác → notFound()). Hiện thông tin đặt sân và 2 lựa chọn:
   - "Trả tại sân": giữ ON_SITE, UNPAID, báo "Đặt sân thành công, vui lòng thanh toán tại quầy", nút xem lịch sử.
   - "Chuyển khoản QR (giả lập)": hiện ảnh QR mẫu (tự vẽ SVG hoặc ô vuông placeholder, KHÔNG gọi dịch vụ ngân hàng thật), số tiền, nội dung chuyển khoản "CLP <6 ký tự cuối mã đặt>", đồng hồ đếm ngược 10 phút. Nút "Tôi đã thanh toán" gọi Server Action giả lập: chờ ~1,5 giây, thành công thì paymentMethod BANK_TRANSFER, paymentStatus PAID, paidAt = now, status CONFIRMED; để demo được lỗi, ghi chú của lượt đặt chứa chữ "loi" thì trả về thất bại. Hết giờ đếm ngược thì báo hết hạn, cho thử lại.
   - Booking đã PAID hoặc CANCELLED thì không cho thanh toán lại.
3. Server Actions trong src/app/actions/payment.ts: chooseOnSite, simulateBankTransfer, cancelBooking. Mỗi action requireUser() rồi kiểm tra booking.userId === user.id ở server.
4. /lich-su: requireUser("/lich-su"), danh sách Booking của chính khách (mới nhất trước), chip lọc Tất cả / Sắp tới / Đã hoàn thành / Đã hủy qua searchParams, cột Mã đặt, Sân, Ngày, Giờ, Tổng tiền, Trạng thái, Thanh toán (badge theo docs/design-system.md), Thao tác: "Thanh toán" (khi UNPAID và chưa hủy), "Hủy đặt" (khi PENDING/CONFIRMED và còn hơn 2 giờ mới tới giờ chơi, có hỏi xác nhận; đã PAID thì ghi "sẽ hoàn tiền tại quầy"). Có trạng thái rỗng và phân trang 10 dòng/trang.
5. Thêm link "Lịch sử đặt" (/lich-su) vào menu trong src/components/site-header.tsx nếu chưa có.

Xong thì: chạy lint/typecheck/build, chụp màn hình thanh toán (chọn phương thức, QR, thành công, thất bại) và lịch sử đặt, push và mở PR feature/payment → develop, ghi rõ trong PR là có migration mới.
```

## 3. CI build + test bằng GitHub Actions (Ngày 8)

```
Repo badminton-booking (Next.js 16 + Prisma 7, xem package.json, AGENTS.md). Tôi cần workflow CI bằng GitHub Actions. Làm trên nhánh feature/ci từ develop.

1. Thêm test: cài vitest (devDependency), thêm script "test": "vitest run", viết test cho src/lib/booking.ts (calcPrice: giá thường, giờ vàng, lượt vắt qua 2 khung giá; isOverlap: trùng, chạm mép không trùng, không trùng) và cho src/lib/auth-validation.ts. Comment tiếng Việt.
2. Tạo .github/workflows/ci.yml: chạy khi push và pull_request vào develop và main; ubuntu-latest, Node 22 có cache npm; các bước npm ci → npm run lint → npm run typecheck → npm test → npm run build. Đặt biến môi trường giả cho build (DATABASE_URL=postgresql://ci:ci@localhost:5432/ci, SESSION_SECRET dài 32+ ký tự) để build không cần CSDL thật; nếu build bắt buộc cần CSDL thì thêm service postgres:17 và chạy npm run db:deploy trước.
3. Thêm huy hiệu (badge) CI vào đầu README.md.
4. Mở PR vào develop, kiểm tra tab Actions chạy xanh. Nhắc tôi chụp màn hình lần chạy thành công và bật Branch protection cho develop: bắt buộc CI qua mới được merge.
```

## 4. Thêm Docker/Vercel vào pipeline, cố ý fail rồi sửa (Ngày 10)

```
Repo badminton-booking đã có .github/workflows/ci.yml (lint, typecheck, test, build). Làm trên nhánh feature/cd từ develop.

1. Thêm job docker (chạy sau job build, chỉ khi push vào main): đăng nhập Docker Hub bằng secrets DOCKERHUB_USERNAME và DOCKERHUB_TOKEN, build stage runner trong Dockerfile bằng docker/build-push-action, đẩy tag latest và tag theo mã commit ngắn. Không ghi token vào file.
2. Thêm job deploy Vercel (chạy sau docker, chỉ trên main) bằng Vercel CLI với secrets VERCEL_TOKEN, VERCEL_ORG_ID, VERCEL_PROJECT_ID (Tr.Huyền tạo project Vercel và đưa các giá trị này). Hướng dẫn tôi chỗ thêm secrets trong Settings → Secrets and variables → Actions.
3. Để làm minh chứng "pipeline bắt lỗi": hướng dẫn tôi tạo 1 commit cố ý làm hỏng (ví dụ một test sai kết quả mong đợi), push để thấy CI đỏ, chụp màn hình log lỗi; sau đó commit sửa lại, CI xanh, chụp màn hình. Ghi lại 2 lần chạy này trong mô tả PR.
4. Mở PR vào develop.
```
