# Prompt theo từng bước cho Q.Phước
Phần việc: quản lý sân cho chủ sân (thêm/sửa/xóa sân, bảng giá theo khung giờ), bản mobile của 2 màn đó, và đẩy Docker image lên Docker Hub (Ngày 9). Nhánh: `feature/court-management`.
Cách dùng: làm lần lượt từ trên xuống. Mỗi khối là **một lần dán** vào AI. Đợi AI làm xong, tự kiểm tra trên trình duyệt, thấy ổn mới dán khối tiếp theo. Mở chat mới cũng được, vì bước nào cũng bảo AI đọc lại `docs/prompts/quy-tac-chung.md`.

## Bước 1. Figma mobile: Quản lý sân

_Dán vào Figma AI. Dán vào Figma AI (Make/First Draft) trong file Figma của nhóm. Nếu màn này đã có bản desktop thì chọn khung desktop đó trước khi chạy để AI giữ đúng màu và component. Nếu chưa có bản desktop thì chạy prompt design system chung của nhóm (thay dòng MÀN CẦN LÀM bằng tên màn) để làm bản desktop trước._

```
Thiết kế bản mobile khung 390×844 (iPhone) cho màn "Quản lý sân" của webapp đặt sân cầu lông Cầu Lông Pro, tiếng Việt. Dựa theo màn desktop cùng tên trong file nếu đã có (giữ nội dung và component). Hệ thống thiết kế: font Be Vietnam Pro, màu chính #16A34A, chữ link/giá #15803D, nền trang #F8FAFC, thẻ trắng bo 16 viền #E2E8F0, chữ đậm #0F172A, chữ phụ #64748B, nút/ô nhập cao 44 bo 10, badge bo tròn. Quy tắc mobile: lề 16, thẻ padding 16, Display 28/36, H1 24/32. Dữ liệu mẫu: 4 sân (Sân 1 đến Sân 4), 05:00–17:00 giá 80.000đ/giờ, giờ vàng 17:00–22:00 giá 120.000đ/giờ, tiền dạng 240.000đ. Bố cục: bảng sân đổi thành danh sách thẻ (tên sân + badge Hoạt động/Bảo trì, dòng Giá thường, Giá giờ vàng, Lượt đặt/tháng, hai nút Sửa và Xóa ở cuối thẻ); thanh trên có logo CL và nút menu 3 gạch; tiêu đề "Quản lý sân" và nút "+ Thêm sân" rộng hết; ô tìm kiếm; chip lọc Tất cả / Đang hoạt động / Bảo trì cuộn ngang.
```

## Bước 2. Figma mobile: Form thêm/sửa sân

_Dán vào Figma AI. Dán vào Figma AI (Make/First Draft) trong file Figma của nhóm. Nếu màn này đã có bản desktop thì chọn khung desktop đó trước khi chạy để AI giữ đúng màu và component. Nếu chưa có bản desktop thì chạy prompt design system chung của nhóm (thay dòng MÀN CẦN LÀM bằng tên màn) để làm bản desktop trước._

```
Thiết kế bản mobile khung 390×844 (iPhone) cho màn "Form thêm/sửa sân" của webapp đặt sân cầu lông Cầu Lông Pro, tiếng Việt. Dựa theo màn desktop cùng tên trong file nếu đã có (giữ nội dung và component). Hệ thống thiết kế: font Be Vietnam Pro, màu chính #16A34A, chữ link/giá #15803D, nền trang #F8FAFC, thẻ trắng bo 16 viền #E2E8F0, chữ đậm #0F172A, chữ phụ #64748B, nút/ô nhập cao 44 bo 10, badge bo tròn. Quy tắc mobile: lề 16, thẻ padding 16, Display 28/36, H1 24/32. Dữ liệu mẫu: 4 sân (Sân 1 đến Sân 4), 05:00–17:00 giá 80.000đ/giờ, giờ vàng 17:00–22:00 giá 120.000đ/giờ, tiền dạng 240.000đ. Bố cục: các ô xếp một cột; mỗi khung giá là một thẻ nhỏ (Từ giờ, Đến giờ cùng một hàng; Áp dụng; Giá/giờ; nút xóa dòng); nút "+ Thêm khung giờ"; nút Lưu rộng hết dính đáy màn hình, nút Hủy phía trên. Vẽ thêm hộp xác nhận xóa sân dạng tấm trượt từ đáy.
```

## Bước 3. Chuẩn bị máy và tạo nhánh

_Dán vào Antigravity_

```
Giúp tôi chuẩn bị máy để làm repo https://github.com/Chu-Dung-9891/badminton-booking trên nhánh feature/court-management. Dùng lệnh hợp với terminal của tôi (Windows PowerShell thì dùng copy thay cho cp). Làm lần lượt, báo kết quả từng việc, lỗi thì dừng lại giải thích.

1. Chưa có repo thì git clone về; có rồi thì xem git status, còn thay đổi chưa commit thì hỏi tôi, không tự xoá.
2. Kiểm tra git config user.name và user.email là tài khoản GitHub của tôi (chưa có thì hỏi tôi để đặt).
3. git fetch origin, git checkout develop, git pull. 
4. Tạo nhánh của tôi: git checkout -b feature/court-management (nhánh đã có thì checkout nó rồi git merge origin/develop). Push thử: git push -u origin feature/court-management. Bị từ chối quyền (403) thì dừng lại, bảo tôi nhờ anh Dũng thêm tài khoản tôi làm collaborator của repo.
5. Tạo .env từ .env.example nếu chưa có (không commit .env). Kiểm tra Node.js >= 22 và Docker Desktop đang chạy.
6. docker compose up -d db, npm install, npm run db:migrate, npm run db:seed.
7. npm run dev rồi cho tôi thử: http://localhost:3000/api/health thấy ok; đăng nhập /dang-nhap bằng 0900000000 / admin123 rồi vào /admin.
8. npm run lint && npm run typecheck && npm run build phải qua hết.
Chưa viết code chức năng ở bước này.
```

## Bước 4. Đọc luật và lập kế hoạch

_Dán vào Antigravity_

```
Tôi là Q.Phước, làm repo badminton-booking trên nhánh feature/court-management. Đọc kỹ: docs/prompts/quy-tac-chung.md (luật bắt buộc cho mọi bước sau), AGENTS.md, README.md, docs/design-system.md (cả mục Mobile), prisma/schema.prisma, prisma/seed.ts, src/lib/dal.ts, src/app/actions/auth.ts (mẫu Server Action + useActionState), src/components/auth/form-field.tsx, và các thư mục đã có trong src/app.

Phần của tôi: quản lý sân cho chủ sân (ADMIN): danh sách sân, thêm/sửa sân kèm bảng giá theo khung giờ (PriceRule), bật/tắt bảo trì, xóa sân. File của tôi: src/app/admin/san/**, src/app/actions/court.ts, src/components/court/**, src/lib/court-validation.ts. Khung admin (sidebar) do Tr.Huyền làm ở src/app/admin/layout.tsx, tôi chỉ làm nội dung trang.

Chưa viết code. Trả lời tôi: (a) tóm tắt luật cần theo trong 5 gạch đầu dòng, (b) danh sách file sẽ tạo/sửa, (c) kế hoạch theo đúng các bước tôi sẽ giao tiếp theo. Có chỗ nào trong repo khác với mô tả ở trên thì báo tôi.
```

## Bước 5. Trang danh sách sân

_Dán vào Antigravity_

```
Tiếp tục trên nhánh feature/court-management, theo docs/prompts/quy-tac-chung.md.

Làm trang /admin/san (gọi requireAdmin trong Suspense):
- H1 "Quản lý sân" + mô tả, nút chính "+ Thêm sân" (link /admin/san/them) góc phải.
- Bảng Court kèm PriceRule: Tên sân, Mô tả, Giá thường, Giá giờ vàng (lấy từ PriceRule, dạng 80.000đ), Lượt đặt trong tháng (đếm Booking khác CANCELLED trong tháng này, dùng _count hoặc groupBy, không truy vấn trong vòng lặp), Trạng thái (isActive: badge "Hoạt động" / "Bảo trì"), Thao tác (Sửa, Xóa – Xóa để bước sau làm).
- Ô tìm theo tên và chip lọc Tất cả / Đang hoạt động / Bảo trì bằng searchParams ?q=&trang-thai=. Có trạng thái rỗng.
- Mobile: bảng đổi thành danh sách thẻ theo mục Mobile của design system.

Xong bước này thì dừng: liệt kê file đã đổi, cách thử, rồi chờ tôi.
```

## Bước 6. Form thêm sân

_Dán vào Antigravity_

```
Tiếp tục trên nhánh feature/court-management, theo docs/prompts/quy-tac-chung.md.

Làm /admin/san/them và Server Action createCourt trong src/app/actions/court.ts:
- Form: Tên sân (bắt buộc, không trùng tên), Mô tả, công tắc Đang hoạt động, danh sách khung giá thêm/xóa được (Từ giờ, Đến giờ theo mốc 30 phút trong 05:00–23:00; Áp dụng: mọi ngày hoặc một thứ; Giá/giờ). Lưu vào startMinute/endMinute (phút từ 00:00), dayOfWeek null = mọi ngày, 0 = Chủ nhật.
- Kiểm tra ở src/lib/court-validation.ts, dùng chung cho client và server: bắt đầu < kết thúc, giá > 0, các khung cùng ngày không chồng nhau. Lỗi hiện dưới từng ô giống form đăng ký.
- createCourt: requireAdmin() đầu tiên, kiểm tra lại ở server, tạo Court + PriceRule trong một prisma.$transaction, revalidatePath rồi redirect về /admin/san.

Xong bước này thì dừng: liệt kê file đã đổi, cách thử, rồi chờ tôi.
```

## Bước 7. Form sửa sân

_Dán vào Antigravity_

```
Tiếp tục trên nhánh feature/court-management, theo docs/prompts/quy-tac-chung.md.

Làm /admin/san/[id]/sua dùng lại form ở bước trước, điền sẵn dữ liệu (sân không tồn tại thì notFound()). Server Action updateCourt: requireAdmin(), kiểm tra như createCourt, cập nhật Court và thay toàn bộ PriceRule của sân trong một prisma.$transaction, revalidatePath, redirect về /admin/san.

Xong bước này thì dừng: liệt kê file đã đổi, cách thử, rồi chờ tôi.
```

## Bước 8. Bảo trì và xóa sân

_Dán vào Antigravity_

```
Tiếp tục trên nhánh feature/court-management, theo docs/prompts/quy-tac-chung.md.

Thêm Server Action toggleCourtActive và deleteCourt (đều requireAdmin):
- Nút chuyển "Hoạt động" ⇄ "Bảo trì" ngay trên danh sách.
- Xóa: luôn có hộp xác nhận (mobile dạng tấm trượt từ đáy). Sân đã có lượt đặt thì KHÔNG xóa, chỉ chuyển sang Bảo trì và báo "Sân đã có lượt đặt nên được chuyển sang Bảo trì thay vì xóa". Chưa có lượt đặt mới xóa thật.
- Nếu sidebar admin đã có mà thiếu link "Quản lý sân" (/admin/san) thì thêm, ghi vào mô tả PR.

Xong bước này thì dừng: liệt kê file đã đổi, cách thử, rồi chờ tôi.
```

## Bước 9. Kiểm tra, push và mở PR

_Dán vào Antigravity_

```
Tiếp tục trên nhánh feature/court-management, theo docs/prompts/quy-tac-chung.md.

Kết thúc phần việc:
1. Thử lại toàn bộ phần của tôi ở khổ 1440px và 390px (DevTools, chế độ điện thoại), liệt kê lỗi nếu có và sửa.
2. npm run lint && npm run typecheck && npm run build phải qua hết.
3. git merge origin/develop vào nhánh (sau git fetch origin) để chắc không xung đột; có xung đột thì giải thích từng file, chờ tôi đồng ý mới sửa.
4. Commit (tiếng Việt), git push.
5. Viết sẵn tiêu đề và mô tả Pull Request feature/court-management → develop: tóm tắt, danh sách trang/file, cách thử, file chung đã sửa (nếu có). Chỉ tôi cách mở PR trên GitHub (chọn base là develop).
6. Nhắc tôi chụp màn hình minh chứng: danh sách sân, form thêm, lỗi kiểm tra, form sửa, hộp xác nhận xóa, và 2 màn trên khổ điện thoại.

Xong bước này thì dừng: liệt kê file đã đổi, cách thử, rồi chờ tôi.
```

## Bước 10. Docker Hub (Ngày 9)

_Dán vào Antigravity_

```
Làm trên nhánh feature/docker-hub tạo từ develop mới nhất (git fetch origin, git checkout -b feature/docker-hub origin/develop), theo docs/prompts/quy-tac-chung.md. Đọc Dockerfile, docker-compose.yml, README.md trước.
1. docker build --target runner -t badminton-booking . phải chạy được; lỗi thì sửa tối thiểu và giải thích.
2. Chạy thử image với DATABASE_URL trỏ vào container db và SESSION_SECRET; http://localhost:3000/api/health phải ok.
3. Chỉ tôi từng lệnh: docker login, gắn tag <tài-khoản-docker-hub>/badminton-booking:v1.0 và :latest, docker push cả hai. Không ghi mật khẩu/token vào file nào.
4. Thêm mục "Docker Hub" vào README.md (tên image, cách pull và chạy, biến môi trường cần có, chạy npm run db:deploy cho CSDL mới).
5. Commit, push, viết sẵn mô tả PR vào develop. Nhắc tôi chụp màn hình trang Docker Hub có 2 tag.
```

## Bước 11. Cập nhật khi develop có code mới (dùng lại nhiều lần)

_Dán vào Antigravity_

```
Tiếp tục trên nhánh feature/court-management, theo docs/prompts/quy-tac-chung.md.

Nhóm vừa gộp code mới vào develop. Cập nhật nhánh của tôi mà không mất code:
1. git status: còn thay đổi chưa commit thì commit trước hoặc hỏi tôi.
2. git fetch origin rồi git merge origin/develop. Có xung đột thì liệt kê từng file, giải thích hai bên khác nhau thế nào, đề xuất cách giữ và chờ tôi đồng ý.
3. Nếu prisma/migrations hoặc package.json thay đổi: npm install rồi npm run db:migrate (không tự tạo migration mới).
4. lint, typecheck, build; npm run dev thử lại phần của tôi.
5. git push để PR tự cập nhật.

Xong bước này thì dừng: liệt kê file đã đổi, cách thử, rồi chờ tôi.
```
