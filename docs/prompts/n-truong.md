# Prompt theo từng bước cho N.Trường
Phần việc: thanh toán giả lập và lịch sử đặt (`feature/payment`), CI (`feature/ci`), CD Docker/Vercel (`feature/cd`), bản mobile 2 màn thanh toán và lịch sử.

**Trạng thái hiện tại:** Trường đã làm xong 3 phần code và mở [PR 3](https://github.com/Chu-Dung-9891/badminton-booking/pull/3), [PR 4](https://github.com/Chu-Dung-9891/badminton-booking/pull/4), [PR 5](https://github.com/Chu-Dung-9891/badminton-booking/pull/5) từ fork, nhưng đang mở vào `main` vì lúc đó chưa có `develop`. Nên Trường làm Bước 1–4 dưới đây (đưa PR về develop, thêm mobile), các bước sau chỉ dùng nếu PR còn thiếu.
Cách dùng: làm lần lượt từ trên xuống. Mỗi khối là **một lần dán** vào AI. Đợi AI làm xong, tự kiểm tra trên trình duyệt, thấy ổn mới dán khối tiếp theo. Mở chat mới cũng được, vì bước nào cũng bảo AI đọc lại `docs/prompts/quy-tac-chung.md`.

## Bước 1. Thiết kế bản mobile (Figma)

_Dán vào Figma AI. Dán vào Figma AI (Make/First Draft) trong file Figma của nhóm, chọn khung desktop đã có của màn đó trước khi chạy để AI giữ đúng màu và component. Mỗi màn chạy một lần._

```
Từ màn desktop "Thanh toán" đã có, thiết kế bản mobile khung 390×844 (iPhone). Giữ nguyên hệ thống thiết kế Cầu Lông Pro: font Be Vietnam Pro, màu chính #16A34A, nền #F8FAFC, thẻ trắng bo 16 viền #E2E8F0, nút/ô nhập cao 44 bo 10, badge bo tròn. Quy tắc mobile: lề 16, thẻ padding 16, Display 28/36, H1 24/32; thẻ "Thông tin đặt sân" ở trên; hai ô chọn phương thức xếp dọc; khi chọn QR thì mã QR rộng 240, số tiền, nội dung chuyển khoản có nút Sao chép, đồng hồ đếm ngược; nút "Tôi đã thanh toán" rộng hết dính đáy màn hình. Vẽ thêm trạng thái thành công và thất bại.

Từ màn desktop "Lịch sử đặt sân" đã có, thiết kế bản mobile khung 390×844 (iPhone). Giữ nguyên hệ thống thiết kế Cầu Lông Pro: font Be Vietnam Pro, màu chính #16A34A, nền #F8FAFC, thẻ trắng bo 16 viền #E2E8F0, nút/ô nhập cao 44 bo 10, badge bo tròn. Quy tắc mobile: lề 16, thẻ padding 16, Display 28/36, H1 24/32; chip lọc Tất cả / Sắp tới / Đã hoàn thành / Đã hủy cuộn ngang; mỗi lượt đặt là một thẻ (tên sân + badge trạng thái, dòng Ngày · Giờ, Tổng tiền, badge thanh toán, nút Thanh toán / Hủy đặt ở cuối); hộp xác nhận hủy dạng tấm trượt từ đáy.
```

## Bước 2. Đưa 3 PR về develop

_Dán vào Antigravity_

```
Tôi là N.Trường. Repo nhóm: https://github.com/Chu-Dung-9891/badminton-booking. Tôi làm trên fork của mình và đã mở PR 3 (feature/payment), PR 4 (feature/ci), PR 5 (feature/cd) vào main. Giờ nhóm đã có nhánh develop (gồm đăng nhập, design system) và mọi PR phải vào develop. Đọc docs/prompts/quy-tac-chung.md trước. Làm lần lượt, báo kết quả từng việc:
1. Kiểm tra remote: origin là fork của tôi; thêm remote upstream trỏ repo nhóm nếu chưa có. git fetch upstream.
2. Với từng nhánh feature/payment, feature/ci, feature/cd: checkout, git merge upstream/develop. Có xung đột thì liệt kê từng file, giải thích hai bên khác nhau và chờ tôi đồng ý mới sửa (các file đăng nhập thường lấy bản của develop). Không rebase, không push --force.
3. Sau merge mỗi nhánh: npm install, npm run db:migrate, npm run lint && npm run typecheck && npm run build (và npm test nếu có), rồi git push.
4. Chỉ tôi đổi base của PR 3, 4, 5 từ main sang develop trên GitHub (nút Edit cạnh tiêu đề PR) và xoá dòng ghi chú "chưa có develop" trong mô tả PR.
5. Kiểm tra thứ tự gộp hợp lý (CI trước, rồi payment, rồi CD) và báo nhánh nào phụ thuộc nhánh nào.
```

## Bước 3. Làm bản mobile cho thanh toán và lịch sử

_Dán vào Antigravity_

```
Tiếp tục trên nhánh feature/payment, theo docs/prompts/quy-tac-chung.md.

Trên nhánh feature/payment (đã merge develop ở bước trước): chỉnh /thanh-toan/[id] và /lich-su theo mục Mobile trong docs/design-system.md:
- Thanh toán: các khối xếp dọc, ô chọn phương thức rộng hết, QR rộng 240, nút "Tôi đã thanh toán" dính đáy màn hình, thêm nút "Sao chép" nội dung chuyển khoản.
- Lịch sử: bảng đổi thành danh sách thẻ dưới lg, chip lọc cuộn ngang, hộp xác nhận hủy dạng tấm trượt từ đáy.
Không đổi logic thanh toán. Thử ở 390px và 1440px.

Xong bước này thì dừng: liệt kê file đã đổi, cách thử, rồi chờ tôi.
```

## Bước 4. Kiểm tra, push và cập nhật PR 3

_Dán vào Antigravity_

```
Tiếp tục trên nhánh feature/payment, theo docs/prompts/quy-tac-chung.md.

Kết thúc phần việc:
1. Thử lại toàn bộ phần của tôi ở khổ 1440px và 390px (DevTools, chế độ điện thoại), liệt kê lỗi nếu có và sửa.
2. npm run lint && npm run typecheck && npm run build phải qua hết.
3. git merge origin/develop vào nhánh (sau git fetch origin) để chắc không xung đột; có xung đột thì giải thích từng file, chờ tôi đồng ý mới sửa.
4. Commit (tiếng Việt), git push.
5. Viết sẵn tiêu đề và mô tả Pull Request feature/payment → develop: tóm tắt, danh sách trang/file, cách thử, file chung đã sửa (nếu có). Chỉ tôi cách mở PR trên GitHub (chọn base là develop).
6. Nhắc tôi chụp màn hình minh chứng: thanh toán (chọn phương thức, QR, thành công, thất bại), lịch sử đặt, cả khổ desktop và điện thoại.

Xong bước này thì dừng: liệt kê file đã đổi, cách thử, rồi chờ tôi.
```

## Bước 5. (Chỉ khi chưa làm) Đọc luật và lập kế hoạch

_Dán vào Antigravity_

```
Tôi là N.Trường, làm repo badminton-booking trên nhánh feature/payment. Đọc kỹ: docs/prompts/quy-tac-chung.md (luật bắt buộc cho mọi bước sau), AGENTS.md, README.md, docs/design-system.md (cả mục Mobile), prisma/schema.prisma, prisma/seed.ts, src/lib/dal.ts, src/app/actions/auth.ts (mẫu Server Action + useActionState), src/components/auth/form-field.tsx, và các thư mục đã có trong src/app.

Phần của tôi: thanh toán giả lập sau khi đặt sân và trang lịch sử đặt của khách. File của tôi: src/app/thanh-toan/**, src/app/lich-su/**, src/app/actions/payment.ts, src/components/payment/**, src/lib/payment.ts, prisma/schema.prisma (chỉ phần thanh toán). Tôi là người duy nhất được sửa schema.

Chưa viết code. Trả lời tôi: (a) tóm tắt luật cần theo trong 5 gạch đầu dòng, (b) danh sách file sẽ tạo/sửa, (c) kế hoạch theo đúng các bước tôi sẽ giao tiếp theo. Có chỗ nào trong repo khác với mô tả ở trên thì báo tôi.
```

## Bước 6. (Chỉ khi chưa làm) Schema thanh toán

_Dán vào Antigravity_

```
Tiếp tục trên nhánh feature/payment, theo docs/prompts/quy-tac-chung.md.

Thêm BANK_TRANSFER vào enum PaymentMethod (giữ ON_SITE mặc định) và cột paidAt DateTime? vào Booking. Chạy npm run db:migrate -- --name add_bank_transfer, commit cả prisma/migrations.

Xong bước này thì dừng: liệt kê file đã đổi, cách thử, rồi chờ tôi.
```

## Bước 7. (Chỉ khi chưa làm) Trang thanh toán

_Dán vào Antigravity_

```
Tiếp tục trên nhánh feature/payment, theo docs/prompts/quy-tac-chung.md.

Làm /thanh-toan/[id] (requireUser, chỉ chủ Booking xem được, người khác notFound()) và Server Actions chooseOnSite, simulateBankTransfer trong src/app/actions/payment.ts (mỗi action requireUser và kiểm tra booking.userId === user.id):
- "Trả tại sân": giữ ON_SITE, UNPAID, báo đặt thành công, thanh toán tại quầy.
- "Chuyển khoản QR (giả lập)": QR vẽ bằng SVG (không gọi ngân hàng thật), số tiền, nội dung "CLP <6 ký tự cuối mã đặt>", đếm ngược 10 phút; "Tôi đã thanh toán" chờ ~1,5 giây rồi BANK_TRANSFER, PAID, paidAt, CONFIRMED; ghi chú chứa "loi" thì thất bại để demo; hết giờ thì cho thử lại.
- Booking đã PAID/CANCELLED/COMPLETED thì không cho thanh toán lại.

Xong bước này thì dừng: liệt kê file đã đổi, cách thử, rồi chờ tôi.
```

## Bước 8. (Chỉ khi chưa làm) Trang lịch sử đặt

_Dán vào Antigravity_

```
Tiếp tục trên nhánh feature/payment, theo docs/prompts/quy-tac-chung.md.

Làm /lich-su (requireUser("/lich-su")) và action cancelBooking: danh sách Booking của chính khách, mới nhất trước; chip lọc Tất cả / Sắp tới / Đã hoàn thành / Đã hủy; cột Mã đặt, Sân, Ngày, Giờ, Tổng tiền, Trạng thái, Thanh toán; thao tác Thanh toán (UNPAID, chưa hủy) và Hủy đặt (PENDING/CONFIRMED, còn hơn 2 giờ, có xác nhận; đã PAID thì ghi hoàn tiền tại quầy); trạng thái rỗng; phân trang 10 dòng. Thêm link "Lịch sử đặt" vào site-header nếu chưa có.

Xong bước này thì dừng: liệt kê file đã đổi, cách thử, rồi chờ tôi.
```

## Bước 9. (Chỉ khi chưa làm) CI build + test (Ngày 8)

_Dán vào Antigravity_

```
Nhánh feature/ci từ develop, theo docs/prompts/quy-tac-chung.md. Cài vitest, script "test": "vitest run", test cho src/lib/booking.ts và src/lib/auth-validation.ts. Tạo .github/workflows/ci.yml chạy khi push và pull_request vào develop, main: Node 22 cache npm, npm ci → lint → typecheck → test → build, biến môi trường giả cho build. Thêm badge CI vào README. Push, viết mô tả PR vào develop, nhắc tôi bật Branch protection cho develop (bắt buộc CI qua).
```

## Bước 10. (Chỉ khi chưa làm) CD Docker/Vercel, cố ý fail rồi sửa (Ngày 10)

_Dán vào Antigravity_

```
Nhánh feature/cd từ develop, theo docs/prompts/quy-tac-chung.md. Thêm vào ci.yml: job docker (sau build, chỉ khi push vào main) đăng nhập Docker Hub bằng secrets DOCKERHUB_USERNAME/DOCKERHUB_TOKEN, build stage runner, đẩy tag latest và mã commit ngắn; job deploy Vercel bằng Vercel CLI với secrets VERCEL_TOKEN, VERCEL_ORG_ID, VERCEL_PROJECT_ID (Tr.Huyền đưa). Chỉ tôi chỗ thêm secrets. Rồi hướng dẫn tôi tạo 1 commit cố ý hỏng (một test sai) để CI đỏ, chụp log, sửa lại cho xanh, chụp tiếp; ghi 2 lần chạy vào mô tả PR.
```

## Bước 11. Cập nhật khi develop có code mới (dùng lại nhiều lần)

_Dán vào Antigravity_

```
Tiếp tục trên nhánh feature/payment, theo docs/prompts/quy-tac-chung.md.

Nhóm vừa gộp code mới vào develop. Với từng nhánh của tôi còn PR đang mở (feature/payment, feature/ci, feature/cd): git fetch upstream, git merge upstream/develop; xung đột thì giải thích và chờ tôi đồng ý; package.json hoặc migrations đổi thì npm install và npm run db:migrate; lint, typecheck, build, test; git push. Không rebase, không push --force.

Xong bước này thì dừng: liệt kê file đã đổi, cách thử, rồi chờ tôi.
```
