# Prompt cho Q.Phước

> Prompt dùng với Antigravity (hoặc công cụ AI khác). Mỗi khối code là một prompt, copy nguyên khối dán vào.
> Màu, font, component lấy từ [docs/design-system.md](../design-system.md), nên giao diện của cả nhóm giống nhau.

## 0. Chuẩn bị máy và tạo nhánh (làm 1 lần, trước mọi việc khác)

```
Giúp tôi chuẩn bị môi trường cho repo badminton-booking (https://github.com/Chu-Dung-9891/badminton-booking) để bắt đầu làm phần của tôi trên nhánh feature/court-management. Máy tôi có thể là Windows: dùng lệnh hợp với terminal tôi đang dùng (vd copy thay cho cp trong PowerShell). Chạy từng bước, báo kết quả từng bước, gặp lỗi thì dừng lại giải thích cho tôi trước khi sửa.

1. Nếu chưa có repo trên máy thì git clone về. Nếu đã có thì kiểm tra git status: còn thay đổi chưa commit thì hỏi tôi trước, không tự xoá.
2. Chuyển sang nhánh develop mới nhất: git fetch origin, git checkout develop, git pull. Nhánh main và develop đã có sẵn đăng ký/đăng nhập, phân quyền chủ sân, docs/design-system.md và docs/prompts/.
3. Tạo nhánh của tôi từ develop: git checkout -b feature/court-management. Nếu nhánh này đã tồn tại thì checkout nó rồi git merge develop.
4. Tạo file .env từ .env.example nếu chưa có (không commit .env).
5. Kiểm tra Node.js >= 22 và Docker Desktop đang chạy. Bật CSDL: docker compose up -d db. Cài thư viện: npm install. Áp migration: npm run db:migrate. Nạp dữ liệu mẫu: npm run db:seed.
6. Chạy npm run dev, cho tôi thử: mở http://localhost:3000/api/health phải thấy ok; đăng nhập http://localhost:3000/dang-nhap bằng tài khoản chủ sân 0900000000 / admin123 rồi vào http://localhost:3000/admin; đăng ký thử 1 tài khoản khách.
7. Chạy npm run lint && npm run typecheck && npm run build, phải qua hết.
8. Đọc AGENTS.md, README.md, docs/design-system.md và docs/prompts/ (file của tôi), tóm tắt lại cho tôi bằng 5–7 gạch đầu dòng: tôi phụ trách những file nào, không được đụng file nào. Chưa viết code chức năng ở bước này.
```

## 1. Figma (Ngày 2)

Dùng prompt design system chung của nhóm (anh Dũng gửi). Thay dòng **"Dữ liệu mẫu: ..."** bằng dòng đầu tiên dưới đây để khớp dữ liệu thật trong app, và thay dòng **"MÀN CẦN LÀM: ..."** bằng từng dòng còn lại (mỗi màn chạy một lần):

```
Dữ liệu mẫu: 4 sân (Sân 1 đến Sân 4), giá 05:00–17:00 là 80.000đ/giờ, giờ vàng 17:00–22:00 là 120.000đ/giờ, định dạng tiền "320.000đ".

MÀN CẦN LÀM: Quản lý sân (admin) – bảng danh sách sân, cột Tên sân, Mô tả, Giá thường, Giá giờ vàng, Lượt đặt trong tháng, Trạng thái (badge Hoạt động/Bảo trì), Thao tác (Sửa, Xóa); nút "+ Thêm sân" góc phải; ô tìm kiếm và chip lọc Tất cả / Đang hoạt động / Bảo trì.

MÀN CẦN LÀM: Form thêm/sửa sân (admin) – thẻ trắng gồm ô Tên sân, Mô tả, công tắc Đang hoạt động; phần "Bảng giá theo khung giờ" là danh sách dòng (Từ giờ, Đến giờ, Áp dụng: Mọi ngày/Thứ 2…Chủ nhật, Giá/giờ) có nút thêm dòng và xóa dòng; nút Lưu (chính) và Hủy (phụ). Vẽ thêm hộp thoại xác nhận xóa sân.
```

## 2. Code chức năng (Ngày 4–7, nhánh `feature/court-management`)

```
Bạn đang làm trong repo badminton-booking: webapp đặt sân cầu lông bằng Next.js 16 (App Router, TypeScript), Tailwind CSS 4, Prisma 7 + PostgreSQL, đã có đăng nhập/phân quyền.

Trước khi viết code, đọc kỹ: AGENTS.md, README.md, docs/design-system.md, prisma/schema.prisma, prisma/seed.ts, src/lib/dal.ts, src/app/actions/auth.ts (mẫu Server Action + useActionState), src/components/auth/form-field.tsx. Next.js 16 khác nhiều so với bản bạn biết: khi không chắc API nào, đọc tài liệu trong node_modules/next/dist/docs/ thay vì đoán.

Quy tắc chung (cả nhóm 5 người đều theo):
1. Git: làm trên nhánh feature/court-management tạo từ develop (git checkout develop && git pull && git checkout -b feature/court-management). Commit nhỏ, message tiếng Việt. Xong thì push và mở Pull Request vào develop, không push thẳng vào develop/main.
2. Giao diện: đúng docs/design-system.md. Chỉ dùng các class Tailwind có trong file đó (green, slate, amber, red, blue). Không dùng emerald/zinc/gray, không tự thêm màu hex, font hay thư viện UI (shadcn, MUI...). Toàn bộ chữ hiển thị, thông báo lỗi và comment bằng tiếng Việt, tiền dạng 320.000đ.
3. CSDL: chỉ dùng `prisma` từ src/lib/prisma.ts, kiểu từ @/generated/prisma/client. Không sửa prisma/schema.prisma (chỉ N.Trường được sửa, để tránh xung đột migration); cần thêm cột thì báo nhóm trước.
4. Đăng nhập: lấy người dùng bằng getCurrentUser/requireUser/requireAdmin trong src/lib/dal.ts. Component gọi các hàm này (hoặc đọc cookies/searchParams) phải nằm trong <Suspense> vì dự án bật cacheComponents. Mỗi Server Action phải tự gọi requireUser/requireAdmin và tự kiểm tra dữ liệu đầu vào ở server, không tin việc nút đã ẩn trên giao diện.
5. Phạm vi: chỉ tạo/sửa các file thuộc phần của mình dưới đây. Cần sửa file chung (site-header, layout, lib của người khác) thì sửa tối thiểu và ghi rõ trong mô tả PR.
6. Trước mỗi commit chạy: npm run lint && npm run typecheck && npm run build, phải qua hết. Chạy thử bằng docker compose up hoặc npm run dev, dữ liệu mẫu bằng npm run db:seed (tài khoản chủ sân 0900000000 / admin123).
7. Làm từng bước, mỗi bước xong thì cho tôi xem file đã đổi và cách thử trước khi làm bước tiếp.

PHẦN CỦA TÔI: Quản lý sân cho chủ sân (CRUD sân + bảng giá), chỉ ADMIN dùng được.

File thuộc phần tôi: src/app/admin/san/** , src/app/actions/court.ts , src/components/court/** , src/lib/court-validation.ts.
Layout admin (sidebar, thanh trên) do Tr.Huyền làm ở src/app/admin/layout.tsx: tôi chỉ làm phần nội dung trang. Nếu layout chưa có thì cứ làm trang, khi gộp sẽ tự nằm trong layout.

Việc cần làm:
1. /admin/san: tiêu đề H1 "Quản lý sân" + mô tả, nút chính "+ Thêm sân" góc phải. Bảng các sân (Prisma Court kèm PriceRule): Tên sân, Mô tả, Giá thường, Giá giờ vàng (lấy từ PriceRule, hiển thị 80.000đ), Lượt đặt trong tháng (đếm Booking không CANCELLED trong tháng hiện tại), Trạng thái (isActive: badge "Hoạt động" xanh, "Bảo trì" vàng), Thao tác (Sửa, Xóa). Ô tìm theo tên và chip lọc Tất cả / Đang hoạt động / Bảo trì dùng searchParams (?q=&trang-thai=). Có trạng thái rỗng khi không có sân.
2. /admin/san/them và /admin/san/[id]/sua: form Tên sân (bắt buộc, không trùng tên), Mô tả, công tắc Đang hoạt động, và danh sách khung giá (Từ giờ, Đến giờ, Áp dụng: mọi ngày hoặc một thứ trong tuần, Giá/giờ). Giờ chọn theo mốc 30 phút trong 05:00–23:00, lưu vào startMinute/endMinute (phút từ 00:00), dayOfWeek null = mọi ngày (0 = Chủ nhật). Kiểm tra: giờ bắt đầu < giờ kết thúc, giá > 0, các khung cùng ngày không chồng nhau. Lỗi hiện ngay dưới ô như form đăng ký.
3. Server Actions trong src/app/actions/court.ts: createCourt, updateCourt (thay toàn bộ PriceRule của sân trong một prisma.$transaction), toggleCourtActive, deleteCourt. Mỗi action gọi requireAdmin() đầu tiên, kiểm tra dữ liệu ở server, xong thì revalidatePath và redirect về /admin/san.
4. Xóa sân: nếu sân đã có lượt đặt thì KHÔNG xóa, chỉ chuyển sang Bảo trì (isActive = false) và báo cho người dùng; chưa có lượt đặt mới xóa thật. Luôn hỏi xác nhận trước khi xóa.
5. Thêm link "Quản lý sân" (/admin/san) nếu sidebar admin đã có mà chưa có link này.

Xong thì: chạy lint/typecheck/build, chụp màn hình danh sách sân, form thêm, form sửa, lỗi kiểm tra, xác nhận xóa (để làm minh chứng), push và mở PR feature/court-management → develop, mô tả PR liệt kê các trang và cách thử.
```

## 3. Docker Hub (Ngày 9)

```
Repo badminton-booking đã có Dockerfile nhiều stage (deps, dev, builder, runner) và docker-compose.yml. Tôi cần đóng gói bản production và đẩy lên Docker Hub. Đọc Dockerfile, docker-compose.yml, README.md trước.

1. Kiểm tra stage runner build được: docker build --target runner -t badminton-booking . Nếu lỗi thì sửa tối thiểu và giải thích. Chạy thử image với DATABASE_URL trỏ vào container db của docker compose và SESSION_SECRET, mở http://localhost:3000/api/health phải trả về ok.
2. Hướng dẫn tôi từng lệnh: docker login, gắn tag <tài-khoản-docker-hub>/badminton-booking:v1.0 và :latest, docker push cả hai tag. Không ghi mật khẩu/token vào file nào trong repo.
3. Thêm mục "Docker Hub" vào README.md: tên image, cách pull và chạy (biến môi trường cần có: DATABASE_URL, SESSION_SECRET), cách chạy migration (npm run db:deploy) cho CSDL mới.
4. Làm trên nhánh feature/docker-hub tạo từ develop, mở PR vào develop. Nhắc tôi chụp màn hình trang repository trên Docker Hub có 2 tag để làm minh chứng.
```

## Cập nhật khi develop có code mới (dùng mỗi khi nhóm báo có PR vừa gộp)

```
Nhóm vừa gộp code mới vào develop. Tôi đang làm trên nhánh feature/court-management của repo badminton-booking. Giúp tôi cập nhật mà không mất code của mình:

1. git status: còn thay đổi chưa commit thì commit trước (message tiếng Việt) hoặc hỏi tôi.
2. git fetch origin rồi git merge origin/develop vào nhánh feature/court-management. Có xung đột thì liệt kê từng file, giải thích hai bên khác nhau thế nào và đề xuất cách giữ, chờ tôi đồng ý rồi mới sửa. Không dùng git push --force, không rebase nhánh đã push.
3. Nếu có thay đổi trong prisma/migrations hoặc package.json: chạy npm install rồi npm run db:migrate (không tự tạo migration mới, không sửa prisma/schema.prisma trừ khi tôi là N.Trường).
4. Chạy npm run lint && npm run typecheck && npm run build, rồi npm run dev và thử lại phần của tôi còn chạy đúng.
5. Push nhánh feature/court-management để PR (nếu đã mở) tự cập nhật.
```
