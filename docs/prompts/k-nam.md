# Prompt cho K.Nam

> Prompt dùng với Antigravity (hoặc công cụ AI khác). Mỗi khối code là một prompt, copy nguyên khối dán vào.
> Màu, font, component lấy từ [docs/design-system.md](../design-system.md), nên giao diện của cả nhóm giống nhau.

## 1. Figma (Ngày 1–2)

Dùng prompt design system chung của nhóm (anh Dũng gửi). Thay dòng **"Dữ liệu mẫu: ..."** bằng dòng đầu tiên dưới đây để khớp dữ liệu thật trong app, và thay dòng **"MÀN CẦN LÀM: ..."** bằng từng dòng còn lại (mỗi màn chạy một lần):

```
Dữ liệu mẫu: 4 sân (Sân 1 đến Sân 4), giá 05:00–17:00 là 80.000đ/giờ, giờ vàng 17:00–22:00 là 120.000đ/giờ, định dạng tiền "320.000đ".

MÀN CẦN LÀM: Trang chủ (khách) – banner lớn tiêu đề Display "Đặt sân cầu lông chỉ trong 1 phút", ô chọn ngày + nút "Tìm sân trống"; bên dưới lưới thẻ 4 sân (tên sân, giá từ 80.000đ/giờ, nhãn Còn trống hôm nay, nút Đặt ngay); dải 3 bước Chọn sân → Chọn giờ → Xác nhận.

MÀN CẦN LÀM: Tìm sân (khách) – thanh lọc trên cùng (ngày, khung giờ từ–đến), danh sách thẻ sân trống phù hợp, mỗi thẻ có giá thường/giờ vàng và số khung còn trống.

MÀN CẦN LÀM: Chi tiết sân và chọn giờ (khách) – bên trái thông tin sân và thanh chọn 7 ngày; giữa là lưới khung giờ 05:00–22:00 mỗi ô 1 giờ, ô trống viền xám, ô đã đặt nền xám chữ "Đã đặt", ô đang chọn nền xanh chữ trắng, ô giờ vàng có chấm vàng; bên phải thẻ nổi "Tóm tắt đặt sân" (sân, ngày, giờ, tổng tiền 240.000đ) và nút "Xác nhận đặt sân".
```

## 2. Code chức năng (Ngày 4–7, nhánh `feature/booking`)

```
Bạn đang làm trong repo badminton-booking: webapp đặt sân cầu lông bằng Next.js 16 (App Router, TypeScript), Tailwind CSS 4, Prisma 7 + PostgreSQL, đã có đăng nhập/phân quyền.

Trước khi viết code, đọc kỹ: AGENTS.md, README.md, docs/design-system.md, prisma/schema.prisma, prisma/seed.ts, src/lib/dal.ts, src/app/actions/auth.ts (mẫu Server Action + useActionState), src/components/auth/form-field.tsx. Next.js 16 khác nhiều so với bản bạn biết: khi không chắc API nào, đọc tài liệu trong node_modules/next/dist/docs/ thay vì đoán.

Quy tắc chung (cả nhóm 5 người đều theo):
1. Git: làm trên nhánh feature/booking tạo từ develop (git checkout develop && git pull && git checkout -b feature/booking). Commit nhỏ, message tiếng Việt. Xong thì push và mở Pull Request vào develop, không push thẳng vào develop/main.
2. Giao diện: đúng docs/design-system.md. Chỉ dùng các class Tailwind có trong file đó (green, slate, amber, red, blue). Không dùng emerald/zinc/gray, không tự thêm màu hex, font hay thư viện UI (shadcn, MUI...). Toàn bộ chữ hiển thị, thông báo lỗi và comment bằng tiếng Việt, tiền dạng 320.000đ.
3. CSDL: chỉ dùng `prisma` từ src/lib/prisma.ts, kiểu từ @/generated/prisma/client. Không sửa prisma/schema.prisma (chỉ N.Trường được sửa, để tránh xung đột migration); cần thêm cột thì báo nhóm trước.
4. Đăng nhập: lấy người dùng bằng getCurrentUser/requireUser/requireAdmin trong src/lib/dal.ts. Component gọi các hàm này (hoặc đọc cookies/searchParams) phải nằm trong <Suspense> vì dự án bật cacheComponents. Mỗi Server Action phải tự gọi requireUser/requireAdmin và tự kiểm tra dữ liệu đầu vào ở server, không tin việc nút đã ẩn trên giao diện.
5. Phạm vi: chỉ tạo/sửa các file thuộc phần của mình dưới đây. Cần sửa file chung (site-header, layout, lib của người khác) thì sửa tối thiểu và ghi rõ trong mô tả PR.
6. Trước mỗi commit chạy: npm run lint && npm run typecheck && npm run build, phải qua hết. Chạy thử bằng docker compose up hoặc npm run dev, dữ liệu mẫu bằng npm run db:seed (tài khoản chủ sân 0900000000 / admin123).
7. Làm từng bước, mỗi bước xong thì cho tôi xem file đã đổi và cách thử trước khi làm bước tiếp.

PHẦN CỦA TÔI: khách tìm sân trống, xem chi tiết sân, chọn giờ, đặt sân, và chống đặt trùng lịch.

File thuộc phần tôi: src/app/page.tsx (trang chủ), src/app/san/** , src/app/actions/booking.ts , src/lib/booking.ts , src/components/booking/**. Trang thanh toán /thanh-toan/[id] và lịch sử /lich-su do N.Trường làm: tôi chỉ chuyển hướng sang đó.

Việc cần làm:
1. src/lib/booking.ts (hàm thuần, không gọi CSDL, dễ viết test): 
   - calcPrice(priceRules, startTime, endTime): tính tổng tiền theo PriceRule (giá theo giờ, khung tính theo phút từ 00:00, dayOfWeek null = mọi ngày, có dayOfWeek thì ưu tiên). Một lượt đặt vắt qua 2 khung giá (vd 16:00–18:00) thì tính từng phần. Giờ tính theo Asia/Ho_Chi_Minh.
   - isOverlap(a, b): hai khoảng [start, end) trùng khi a.start < b.end và a.end > b.start.
   - Trả về lỗi tiếng Việt nếu khung giờ không có giá (sân đóng cửa).
2. Trang chủ /: banner, ô chọn ngày + nút "Tìm sân trống" dẫn tới /san?ngay=YYYY-MM-DD, lưới thẻ các sân đang hoạt động (isActive), giá "từ 80.000đ/giờ".
3. /san: lọc theo ngày (mặc định hôm nay) và khung giờ, liệt kê sân đang hoạt động còn khung trống, mỗi thẻ có giá thường/giờ vàng và số khung trống.
4. /san/[id]?ngay=YYYY-MM-DD: thông tin sân, thanh chọn 7 ngày tới, lưới khung 1 giờ trong giờ mở cửa theo PriceRule (mẫu là 05:00–22:00). Ô đã có Booking (trạng thái khác CANCELLED) hoặc đã qua giờ thì khóa. Cho chọn nhiều ô liền nhau, thẻ "Tóm tắt đặt sân" tính tiền ngay (dùng calcPrice), ô ghi chú, nút "Xác nhận đặt sân". Chưa đăng nhập thì nút dẫn tới /dang-nhap?next=<trang hiện tại>.
5. Server Action createBooking trong src/app/actions/booking.ts:
   - requireUser() đầu tiên; kiểm tra sân tồn tại và đang hoạt động, giờ hợp lệ, không ở quá khứ, tối thiểu 1 giờ, tối đa 4 giờ, không đặt quá 30 ngày tới.
   - TÍNH LẠI giá ở server bằng calcPrice, không tin giá gửi từ trình duyệt.
   - CHỐNG TRÙNG LỊCH: trong một prisma.$transaction, khóa theo sân (SELECT pg_advisory_xact_lock(hashtext(courtId)) qua $executeRaw) rồi tìm Booking cùng courtId, status khác CANCELLED, có startTime < end và endTime > start; có thì trả lỗi "Khung giờ này vừa có người đặt, vui lòng chọn giờ khác", không có thì tạo Booking (status PENDING, paymentMethod ON_SITE, paymentStatus UNPAID). Giải thích cho tôi vì sao cần khóa (2 người bấm cùng lúc).
   - Thành công thì revalidatePath trang sân và redirect tới /thanh-toan/<bookingId>.
6. Viết đoạn hướng dẫn thử chống trùng: mở 2 trình duyệt, 2 tài khoản, đặt cùng sân cùng giờ, chỉ 1 người thành công.

Xong thì: chạy lint/typecheck/build, chụp màn hình trang chủ, tìm sân, chọn giờ, lỗi trùng lịch (minh chứng), push và mở PR feature/booking → develop.
```

## 3. Vẽ ERD (Ngày 1)

```
Đọc prisma/schema.prisma của repo badminton-booking. Viết sơ đồ ERD bằng Mermaid (erDiagram) cho 4 bảng User, Court, PriceRule, Booking: đủ cột, kiểu, khóa chính/khóa ngoại, quan hệ 1-n (User–Booking, Court–Booking, Court–PriceRule) và các enum. Sau đó giải thích ngắn bằng tiếng Việt ý nghĩa từng bảng và từng quan hệ để tôi đưa vào báo cáo. Lưu vào docs/erd.md.
```

## 4. Thông báo đặt sân mới bằng n8n (Ngày 10)

```
Repo badminton-booking đã có chức năng đặt sân (createBooking trong src/app/actions/booking.ts). Tôi muốn mỗi lượt đặt mới thì n8n gửi thông báo cho chủ sân qua Telegram (và/hoặc email). Làm trên nhánh feature/n8n-notify từ develop.

1. Trong app: thêm src/lib/notify.ts với hàm notifyNewBooking(booking) gửi POST JSON tới biến môi trường N8N_WEBHOOK_URL (gồm mã đặt, tên + SĐT khách, tên sân, ngày, giờ bắt đầu–kết thúc theo giờ Việt Nam, tổng tiền dạng 240.000đ, ghi chú). Không có biến thì bỏ qua. Gọi sau khi tạo Booking thành công, dùng after() của Next.js (đọc node_modules/next/dist/docs) để không làm chậm người dùng; lỗi gửi thì chỉ console.error, không làm hỏng việc đặt sân. Thêm N8N_WEBHOOK_URL vào .env.example và docker-compose.yml (service app).
2. Hướng dẫn tôi dựng workflow n8n từng bước: node Webhook (POST) → node Telegram (Send Message, tạo bot qua @BotFather, lấy chat id) và/hoặc node Gmail/Send Email. Viết sẵn nội dung tin nhắn tiếng Việt dùng biểu thức n8n, ví dụ "🏸 Đặt sân mới: Sân 2, 18:00–20:00 ngày 20/12, khách Nguyễn Văn A (0912…), 240.000đ".
3. Xuất workflow ra file JSON lưu ở docs/n8n/thong-bao-dat-san.json (không chứa token), thêm mục hướng dẫn vào README.md.
4. Nhắc tôi chụp màn hình: workflow n8n, lần chạy thành công, tin nhắn Telegram/email nhận được. Mở PR vào develop.
```
