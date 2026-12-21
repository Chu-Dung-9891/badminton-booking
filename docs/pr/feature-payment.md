# Mô tả PR `feature/payment → develop`

**Tiêu đề:** feat: thanh toán giả lập (trả tại sân, QR 10 phút) và lịch sử đặt sân

## Tóm tắt

- Thêm trang **/thanh-toan/[id]** (chỉ chủ lượt đặt xem được): cột trái "Thông tin đặt sân", cột phải chọn phương thức:
  - **Trả tại sân**: giữ `ON_SITE`/`UNPAID`, báo "Đặt sân thành công, vui lòng thanh toán tại quầy."
  - **Chuyển khoản QR (giả lập)**: QR vẽ bằng SVG (không gọi ngân hàng thật), số tiền, nội dung `CLP <6 ký tự cuối mã đặt>`, đếm ngược 10 phút, nút "Tôi đã thanh toán" giả lập chờ ~1,5 giây → `BANK_TRANSFER`, `PAID`, `paidAt`, `CONFIRMED`; ghi chú lượt đặt chứa "loi" → thất bại để demo, có nút "Thử lại"; hết giờ báo hết hạn và cho tạo mã QR mới.
  - Lượt đã `PAID`/`CANCELLED`/`COMPLETED` hiện thông báo tương ứng, không cho thanh toán lại.
- Thêm trang **/lich-su**: danh sách lượt đặt của chính khách (mới nhất trước), chip lọc Tất cả / Sắp tới / Đã hoàn thành / Đã hủy qua query `?loc=`, bảng có badge trạng thái & thanh toán, phân trang 10 dòng/trang (`?trang=`), trạng thái rỗng, thao tác Thanh toán / Xem / Hủy đặt (modal xác nhận, cảnh báo hoàn tiền tại quầy nếu đã thanh toán, chỉ cho hủy khi còn > 2 giờ trước giờ chơi).
- Server Actions trong `src/app/actions/payment.ts`: `chooseOnSite`, `simulateBankTransfer`, `cancelBooking`; mỗi action đều `requireUser()` và kiểm tra `booking.userId === user.id` ở server.

## ⚠️ Có migration mới

- `prisma/migrations/20261221163155_add_bank_transfer/migration.sql`:
  - `ALTER TYPE "PaymentMethod" ADD VALUE 'BANK_TRANSFER'` (giữ `ON_SITE` là mặc định).
  - `ALTER TABLE "Booking" ADD COLUMN "paidAt" TIMESTAMP(3)`.
- Sau khi gộp cần chạy `npm run db:deploy` (hoặc `npm run db:migrate`) ở môi trường dev/deploy.

## File chung đã sửa (tối thiểu)

- `src/components/site-header.tsx`, `src/components/nav-links.tsx`, `src/components/user-menu.tsx`: thanh header theo `docs/design-system.md`, thêm menu "Lịch sử đặt" (`/lich-su`), bọc `NavLinks` (dùng `usePathname`) trong `<Suspense>` để build không lỗi `CLIENT_HOOK_DYNAMIC`.
- `src/app/layout.tsx`: thêm `bg-slate-50` cho body để các thẻ trắng nổi trên nền xám nhạt.

## File mới chính

- `src/lib/format.ts`, `src/lib/payment.ts`
- `src/app/actions/payment.ts`
- `src/app/thanh-toan/[id]/page.tsx`, `src/app/thanh-toan/[id]/not-found.tsx`
- `src/components/payment/payment-panel.tsx`, `cancel-booking-button.tsx`, `qr-placeholder.tsx`, `status-badge.tsx`
- `src/app/lich-su/page.tsx`

## Cách kiểm thử

1. `npm ci && npm run db:deploy && npm run db:seed && npm run dev`
2. Đăng ký/đăng nhập một tài khoản khách, tạo Booking thử bằng `npm run db:studio` (trạng thái `PENDING`, `UNPAID`, `paymentMethod ON_SITE`) hoặc dùng luồng đặt sân khi `feature/booking` đã gộp.
3. Mở `/thanh-toan/<id>`:
   - Chọn "Trả tại sân" → thông báo thanh toán tại quầy.
   - Chọn "Chuyển khoản QR" → thấy QR, số tiền, nội dung `CLP …`, đồng hồ 10:00; bấm "Tôi đã thanh toán" → sau ~1,5 giây hiện "Thanh toán thành công", nút thanh toán biến mất.
   - Đặt ghi chú lượt đặt chứa "loi" → bấm "Tôi đã thanh toán" → hộp đỏ "Thanh toán thất bại. Vui lòng thử lại." + nút "Thử lại".
   - Chờ hết 10 phút (hoặc tua đồng hồ) → "Mã QR đã hết hạn sau 10 phút" + "Tạo mã QR mới".
4. Mở `/lich-su`: thử 4 chip lọc, phân trang khi có > 10 lượt đặt, bấm "Hủy đặt" (cả lượt đã thanh toán để thấy cảnh báo hoàn tiền), bấm "Thanh toán"/"Xem".
5. Kiểm tra quyền: tài khoản khác mở `/thanh-toan/<id>` → "Không tìm thấy lượt đặt"; chưa đăng nhập → chuyển tới `/dang-nhap?next=…`.
6. `npm run lint && npm run typecheck && npm run build`.

## Minh chứng (tự chụp khi cần)

- `/thanh-toan/<id>`: chọn phương thức, QR + đếm ngược, thanh toán thành công, thanh toán thất bại, QR hết hạn.
- `/lich-su`: bảng Tất cả, từng bộ lọc, modal hủy (lượt đã thanh toán), trạng thái rỗng, trang 2.
