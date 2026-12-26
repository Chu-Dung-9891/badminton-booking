# Prompt theo từng bước cho K.Nam
Phần việc: trang chủ, tìm sân, chi tiết sân và chọn giờ, đặt sân có chống trùng lịch, bản mobile các màn đó, ERD (Ngày 1) và thông báo đặt sân qua n8n (Ngày 10). Nhánh: `feature/booking`.
Cách dùng: làm lần lượt từ trên xuống. Mỗi khối là **một lần dán** vào AI. Đợi AI làm xong, tự kiểm tra trên trình duyệt, thấy ổn mới dán khối tiếp theo. Mở chat mới cũng được, vì bước nào cũng bảo AI đọc lại `docs/prompts/quy-tac-chung.md`.

## Bước 1. Figma mobile: Trang chủ

_Dán vào Figma AI. Dán vào Figma AI (Make/First Draft) trong file Figma của nhóm. Nếu màn này đã có bản desktop thì chọn khung desktop đó trước khi chạy để AI giữ đúng màu và component. Nếu chưa có bản desktop thì chạy prompt design system chung của nhóm (thay dòng MÀN CẦN LÀM bằng tên màn) để làm bản desktop trước._

```
Thiết kế bản mobile khung 390×844 (iPhone) cho màn "Trang chủ" của webapp đặt sân cầu lông Cầu Lông Pro, tiếng Việt. Dựa theo màn desktop cùng tên trong file nếu đã có (giữ nội dung và component). Hệ thống thiết kế: font Be Vietnam Pro, màu chính #16A34A, chữ link/giá #15803D, nền trang #F8FAFC, thẻ trắng bo 16 viền #E2E8F0, chữ đậm #0F172A, chữ phụ #64748B, nút/ô nhập cao 44 bo 10, badge bo tròn. Quy tắc mobile: lề 16, thẻ padding 16, Display 28/36, H1 24/32. Dữ liệu mẫu: 4 sân (Sân 1 đến Sân 4), 05:00–17:00 giá 80.000đ/giờ, giờ vàng 17:00–22:00 giá 120.000đ/giờ, tiền dạng 240.000đ. Bố cục: header cao 56 có logo CL và nút menu 3 gạch; banner tiêu đề 28/36, ô chọn ngày và nút "Tìm sân trống" rộng hết; thẻ sân 1 cột; dải 3 bước xếp dọc.
```

## Bước 2. Figma mobile: Tìm sân

_Dán vào Figma AI. Dán vào Figma AI (Make/First Draft) trong file Figma của nhóm. Nếu màn này đã có bản desktop thì chọn khung desktop đó trước khi chạy để AI giữ đúng màu và component. Nếu chưa có bản desktop thì chạy prompt design system chung của nhóm (thay dòng MÀN CẦN LÀM bằng tên màn) để làm bản desktop trước._

```
Thiết kế bản mobile khung 390×844 (iPhone) cho màn "Tìm sân" của webapp đặt sân cầu lông Cầu Lông Pro, tiếng Việt. Dựa theo màn desktop cùng tên trong file nếu đã có (giữ nội dung và component). Hệ thống thiết kế: font Be Vietnam Pro, màu chính #16A34A, chữ link/giá #15803D, nền trang #F8FAFC, thẻ trắng bo 16 viền #E2E8F0, chữ đậm #0F172A, chữ phụ #64748B, nút/ô nhập cao 44 bo 10, badge bo tròn. Quy tắc mobile: lề 16, thẻ padding 16, Display 28/36, H1 24/32. Dữ liệu mẫu: 4 sân (Sân 1 đến Sân 4), 05:00–17:00 giá 80.000đ/giờ, giờ vàng 17:00–22:00 giá 120.000đ/giờ, tiền dạng 240.000đ. Bố cục: bộ lọc gọn trong một thẻ (ngày, khung giờ từ–đến, nút Lọc); danh sách thẻ sân 1 cột.
```

## Bước 3. Figma mobile: Chi tiết sân và chọn giờ

_Dán vào Figma AI. Dán vào Figma AI (Make/First Draft) trong file Figma của nhóm. Nếu màn này đã có bản desktop thì chọn khung desktop đó trước khi chạy để AI giữ đúng màu và component. Nếu chưa có bản desktop thì chạy prompt design system chung của nhóm (thay dòng MÀN CẦN LÀM bằng tên màn) để làm bản desktop trước._

```
Thiết kế bản mobile khung 390×844 (iPhone) cho màn "Chi tiết sân và chọn giờ" của webapp đặt sân cầu lông Cầu Lông Pro, tiếng Việt. Dựa theo màn desktop cùng tên trong file nếu đã có (giữ nội dung và component). Hệ thống thiết kế: font Be Vietnam Pro, màu chính #16A34A, chữ link/giá #15803D, nền trang #F8FAFC, thẻ trắng bo 16 viền #E2E8F0, chữ đậm #0F172A, chữ phụ #64748B, nút/ô nhập cao 44 bo 10, badge bo tròn. Quy tắc mobile: lề 16, thẻ padding 16, Display 28/36, H1 24/32. Dữ liệu mẫu: 4 sân (Sân 1 đến Sân 4), 05:00–17:00 giá 80.000đ/giờ, giờ vàng 17:00–22:00 giá 120.000đ/giờ, tiền dạng 240.000đ. Bố cục: thông tin sân ở trên; thanh 7 ngày cuộn ngang; lưới khung giờ 3 cột; thẻ "Tóm tắt đặt sân" thu gọn dính đáy màn hình (giờ đã chọn, tổng tiền, nút "Xác nhận đặt sân" rộng hết).
```

## Bước 4. Chuẩn bị máy và tạo nhánh

_Dán vào Antigravity_

```
Giúp tôi chuẩn bị máy để làm repo https://github.com/Chu-Dung-9891/badminton-booking trên nhánh feature/booking. Dùng lệnh hợp với terminal của tôi (Windows PowerShell thì dùng copy thay cho cp). Làm lần lượt, báo kết quả từng việc, lỗi thì dừng lại giải thích.

1. Chưa có repo thì git clone về; có rồi thì xem git status, còn thay đổi chưa commit thì hỏi tôi, không tự xoá.
2. Kiểm tra git config user.name và user.email là tài khoản GitHub của tôi (chưa có thì hỏi tôi để đặt).
3. git fetch origin, git checkout develop, git pull. 
4. Tạo nhánh của tôi: git checkout -b feature/booking (nhánh đã có thì checkout nó rồi git merge origin/develop). Push thử: git push -u origin feature/booking. Bị từ chối quyền (403) thì dừng lại, bảo tôi nhờ anh Dũng thêm tài khoản tôi làm collaborator của repo.
5. Tạo .env từ .env.example nếu chưa có (không commit .env). Kiểm tra Node.js >= 22 và Docker Desktop đang chạy.
6. docker compose up -d db, npm install, npm run db:migrate, npm run db:seed.
7. npm run dev rồi cho tôi thử: http://localhost:3000/api/health thấy ok; đăng nhập /dang-nhap bằng 0900000000 / admin123 rồi vào /admin.
8. npm run lint && npm run typecheck && npm run build phải qua hết.
Chưa viết code chức năng ở bước này.
```

## Bước 5. Vẽ ERD (Ngày 1, nếu chưa làm)

_Dán vào Antigravity_

```
Tiếp tục trên nhánh feature/booking (đã tạo ở bước trước), theo docs/prompts/quy-tac-chung.md. Đọc prisma/schema.prisma. Viết ERD bằng Mermaid (erDiagram) cho User, Court, PriceRule, Booking: đủ cột, kiểu, khóa chính/khóa ngoại, quan hệ 1-n (User–Booking, Court–Booking, Court–PriceRule) và các enum. Kèm giải thích ngắn tiếng Việt từng bảng và từng quan hệ cho báo cáo. Lưu vào docs/erd.md, commit trên nhánh feature/booking.
```

## Bước 6. Đọc luật và lập kế hoạch

_Dán vào Antigravity_

```
Tôi là K.Nam, làm repo badminton-booking trên nhánh feature/booking. Đọc kỹ: docs/prompts/quy-tac-chung.md (luật bắt buộc cho mọi bước sau), AGENTS.md, README.md, docs/design-system.md (cả mục Mobile), prisma/schema.prisma, prisma/seed.ts, src/lib/dal.ts, src/app/actions/auth.ts (mẫu Server Action + useActionState), src/components/auth/form-field.tsx, và các thư mục đã có trong src/app.

Phần của tôi: khách tìm sân trống, xem chi tiết sân, chọn giờ, đặt sân, chống đặt trùng lịch. File của tôi: src/app/page.tsx (trang chủ), src/app/san/**, src/app/actions/booking.ts, src/lib/booking.ts, src/components/booking/**. Trang /thanh-toan/[id] và /lich-su do N.Trường làm, tôi chỉ chuyển hướng sang. Lưu ý: nhánh CI của N.Trường có thể đã thêm src/lib/booking.ts và test, kiểm tra develop trước để dùng lại, không viết trùng.

Chưa viết code. Trả lời tôi: (a) tóm tắt luật cần theo trong 5 gạch đầu dòng, (b) danh sách file sẽ tạo/sửa, (c) kế hoạch theo đúng các bước tôi sẽ giao tiếp theo. Có chỗ nào trong repo khác với mô tả ở trên thì báo tôi.
```

## Bước 7. Hàm tính giá và kiểm tra trùng giờ

_Dán vào Antigravity_

```
Tiếp tục trên nhánh feature/booking, theo docs/prompts/quy-tac-chung.md.

Làm src/lib/booking.ts (hàm thuần, không gọi CSDL). Nếu develop đã có file này thì đọc, dùng lại và bổ sung chỗ thiếu, không viết lại từ đầu.
- calcPrice(priceRules, startTime, endTime): tính tổng tiền theo PriceRule (giá theo giờ, khung theo phút từ 00:00, dayOfWeek riêng ưu tiên hơn null), lượt vắt qua 2 khung giá (vd 16:00–18:00) thì tính từng phần, giờ theo Asia/Ho_Chi_Minh; khung không có giá thì trả lỗi tiếng Việt "Sân không mở cửa vào khung giờ này".
- isOverlap(a, b): [start, end) trùng khi a.start < b.end và a.end > b.start.
- Nếu repo đã có vitest thì viết thêm test cho các trường hợp trên và chạy npm test.

Xong bước này thì dừng: liệt kê file đã đổi, cách thử, rồi chờ tôi.
```

## Bước 8. Trang chủ

_Dán vào Antigravity_

```
Tiếp tục trên nhánh feature/booking, theo docs/prompts/quy-tac-chung.md.

Làm lại src/app/page.tsx theo design system: banner tiêu đề "Đặt sân cầu lông chỉ trong 1 phút", ô chọn ngày + nút "Tìm sân trống" dẫn tới /san?ngay=YYYY-MM-DD; lưới thẻ các sân isActive (tên, "từ 80.000đ/giờ" lấy giá thấp nhất trong PriceRule, nút "Đặt ngay" tới /san/[id]); dải 3 bước Chọn sân → Chọn giờ → Xác nhận. Mobile: 1 cột, nút rộng hết.

Xong bước này thì dừng: liệt kê file đã đổi, cách thử, rồi chờ tôi.
```

## Bước 9. Trang tìm sân

_Dán vào Antigravity_

```
Tiếp tục trên nhánh feature/booking, theo docs/prompts/quy-tac-chung.md.

Làm /san: lọc theo ngày (mặc định hôm nay) và khung giờ từ–đến qua searchParams, liệt kê sân isActive còn khung trống trong khoảng đó; mỗi thẻ có giá thường/giờ vàng và số khung 1 giờ còn trống. Lấy Booking của cả ngày bằng một truy vấn rồi tính bằng isOverlap, không truy vấn trong vòng lặp. Có trạng thái rỗng "Không còn sân trống, thử ngày khác".

Xong bước này thì dừng: liệt kê file đã đổi, cách thử, rồi chờ tôi.
```

## Bước 10. Trang chi tiết sân và chọn giờ

_Dán vào Antigravity_

```
Tiếp tục trên nhánh feature/booking, theo docs/prompts/quy-tac-chung.md.

Làm /san/[id]?ngay=YYYY-MM-DD:
- Thông tin sân, thanh chọn 7 ngày tới.
- Lưới khung 1 giờ trong giờ mở cửa theo PriceRule (mẫu 05:00–22:00). Ô đã có Booking (khác CANCELLED) ghi "Đã đặt" và khóa; ô đã qua giờ khóa; ô giờ vàng có chấm vàng.
- Chọn nhiều ô liền nhau (client component), thẻ "Tóm tắt đặt sân" tính tiền ngay bằng calcPrice, ô ghi chú. Nút "Xác nhận đặt sân" tạm thời chưa gửi (bước sau làm). Chưa đăng nhập thì nút dẫn tới /dang-nhap?next=<trang hiện tại>.
- Mobile: lưới 3 cột, thẻ tóm tắt dính đáy màn hình.

Xong bước này thì dừng: liệt kê file đã đổi, cách thử, rồi chờ tôi.
```

## Bước 11. Đặt sân và chống trùng lịch

_Dán vào Antigravity_

```
Tiếp tục trên nhánh feature/booking, theo docs/prompts/quy-tac-chung.md.

Làm Server Action createBooking trong src/app/actions/booking.ts và nối vào nút "Xác nhận đặt sân":
- requireUser() đầu tiên; kiểm tra sân tồn tại và isActive, giờ hợp lệ, không ở quá khứ, 1–4 giờ, không quá 30 ngày tới.
- TÍNH LẠI giá ở server bằng calcPrice, không tin giá từ trình duyệt.
- Trong một prisma.$transaction: khóa theo sân bằng $executeRaw`SELECT pg_advisory_xact_lock(hashtext(${courtId}))`, tìm Booking cùng sân, status khác CANCELLED, startTime < end và endTime > start. Có thì trả lỗi "Khung giờ này vừa có người đặt, vui lòng chọn giờ khác". Không có thì tạo Booking (PENDING, ON_SITE, UNPAID).
- Giải thích cho tôi vì sao cần khóa (2 người bấm cùng lúc).
- Sau khi transaction xong và trước redirect, gọi after(() => notifyNewBooking(booking)) theo mục "Nối vào trang đặt sân" trong docs/n8n/README.md (src/lib/notify.ts đã có sẵn, không viết lại).
- Thành công thì revalidatePath trang sân và redirect tới /thanh-toan/<bookingId>.
- Chỉ tôi cách thử: 2 trình duyệt, 2 tài khoản, đặt cùng sân cùng giờ, chỉ 1 người thành công.

Xong bước này thì dừng: liệt kê file đã đổi, cách thử, rồi chờ tôi.
```

## Bước 12. Kiểm tra, push và mở PR

_Dán vào Antigravity_

```
Tiếp tục trên nhánh feature/booking, theo docs/prompts/quy-tac-chung.md.

Kết thúc phần việc:
1. Thử lại toàn bộ phần của tôi ở khổ 1440px và 390px (DevTools, chế độ điện thoại), liệt kê lỗi nếu có và sửa.
2. npm run lint && npm run typecheck && npm run build phải qua hết.
3. git merge origin/develop vào nhánh (sau git fetch origin) để chắc không xung đột; có xung đột thì giải thích từng file, chờ tôi đồng ý mới sửa.
4. Commit (tiếng Việt), git push.
5. Viết sẵn tiêu đề và mô tả Pull Request feature/booking → develop: tóm tắt, danh sách trang/file, cách thử, file chung đã sửa (nếu có). Chỉ tôi cách mở PR trên GitHub (chọn base là develop).
6. Nhắc tôi chụp màn hình minh chứng: trang chủ, tìm sân, chọn giờ, đặt thành công, lỗi trùng lịch, và các màn trên khổ điện thoại.

Xong bước này thì dừng: liệt kê file đã đổi, cách thử, rồi chờ tôi.
```

## Bước 13. Thông báo đặt sân mới bằng n8n (Ngày 10)

Hàm gửi (`src/lib/notify.ts`), workflow và service n8n trong Docker đã làm sẵn. Phần còn lại là cài theo [docs/n8n/README.md](../n8n/README.md) và thử với lượt đặt thật.

_Dán vào Antigravity_

```
Tiếp tục trên nhánh feature/booking, theo docs/prompts/quy-tac-chung.md. Đọc docs/n8n/README.md và src/lib/notify.ts.
1. Kiểm tra createBooking đã gọi after(() => notifyNewBooking(booking)) sau khi transaction xong; chưa có thì thêm. Không viết lại notify.ts.
2. Hướng dẫn tôi từng bước cài n8n và bot Telegram theo docs/n8n/README.md. Token chỉ nhập vào n8n, không ghi vào code hay chat.
3. Chạy npm run n8n:test, rồi đặt thử một sân trên web, kiểm tra có tin Telegram. Tắt n8n rồi đặt thử lần nữa: việc đặt sân vẫn phải thành công.
4. Nhắc tôi chụp workflow, lần chạy thành công trong Executions và tin nhắn nhận được.
```

## Bước 14. Cập nhật khi develop có code mới (dùng lại nhiều lần)

_Dán vào Antigravity_

```
Tiếp tục trên nhánh feature/booking, theo docs/prompts/quy-tac-chung.md.

Nhóm vừa gộp code mới vào develop. Cập nhật nhánh của tôi mà không mất code:
1. git status: còn thay đổi chưa commit thì commit trước hoặc hỏi tôi.
2. git fetch origin rồi git merge origin/develop. Có xung đột thì liệt kê từng file, giải thích hai bên khác nhau thế nào, đề xuất cách giữ và chờ tôi đồng ý.
3. Nếu prisma/migrations hoặc package.json thay đổi: npm install rồi npm run db:migrate (không tự tạo migration mới).
4. lint, typecheck, build; npm run dev thử lại phần của tôi.
5. git push để PR tự cập nhật.

Xong bước này thì dừng: liệt kê file đã đổi, cách thử, rồi chờ tôi.
```
