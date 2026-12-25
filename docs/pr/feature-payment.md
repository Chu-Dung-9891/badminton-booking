# Mô tả PR `feature/payment → develop`

**Tiêu đề:** feat: thanh toán giả lập (trả tại sân, QR 10 phút) và lịch sử đặt sân

## Tóm tắt

- Thêm trang **/thanh-toan/[id]** (chỉ chủ lượt đặt xem được): cột trái "Thông tin đặt sân", cột phải chọn phương thức:
  - **Trả tại sân**: giữ `ON_SITE`/`UNPAID`, báo "Đặt sân thành công, vui lòng thanh toán tại quầy."
  - **Chuyển khoản QR (giả lập)**: QR vẽ bằng SVG (không gọi ngân hàng thật), số tiền, nội dung `CLP <6 ký tự cuối mã đặt>`, đếm ngược 10 phút, nút "Tôi đã thanh toán" giả lập chờ ~1,5 giây → `BANK_TRANSFER`, `PAID`, `paidAt`, `CONFIRMED`; ghi chú lượt đặt chứa "loi" → thất bại để demo, có nút "Thử lại"; hết giờ báo hết hạn và cho tạo mã QR mới.
  - Lượt đã `PAID`/`CANCELLED`/`COMPLETED` hiện thông báo tương ứng, không cho thanh toán lại.
- Thêm trang **/lich-su**: danh sách lượt đặt của chính khách (mới nhất trước), chip lọc Tất cả / Sắp tới / Đã hoàn thành / Đã hủy qua query `?loc=`, bảng có badge trạng thái & thanh toán, phân trang 10 dòng/trang (`?trang=`), trạng thái rỗng, thao tác Thanh toán / Xem / Hủy đặt (modal xác nhận, cảnh báo hoàn tiền tại quầy nếu đã thanh toán, chỉ cho hủy khi còn > 2 giờ trước giờ chơi).
- Server Actions trong `src/app/actions/payment.ts`: `chooseOnSite`, `simulateBankTransfer`, `cancelBooking`; mỗi action đều `requireUser()` và kiểm tra `booking.userId === user.id` ở server.
- **Bản mobile (< 1024px)** cho cả 2 màn:
  - `/thanh-toan/[id]`: các khối xếp dọc, thẻ `p-4`, H1 `text-2xl`, hai ô chọn phương thức rộng hết; QR rộng ~240px, số tiền/nội dung chuyển khoản xếp dọc, thêm nút **Sao chép** (`CLP <mã>`); nút **"Tôi đã thanh toán"** dính đáy màn hình (`sticky bottom-0`, chừa safe-area), trạng thái thất bại giữ thông báo lỗi + "Thử lại" + "Xem lịch sử đặt" trong thanh dính đáy để không bị che.
  - `/lich-su`: dưới `lg` bảng đổi thành danh sách thẻ (mã đặt + sân + badge trạng thái, dòng Ngày · Giờ / Tổng tiền / Thanh toán, nút thao tác cuối thẻ); chip lọc cuộn ngang; hộp xác nhận hủy dạng tấm trượt từ đáy (`rounded-t-2xl`, nút xếp dọc); phân trang giữ nguyên trên thẻ.
  - Desktop (`lg` trở lên) giữ bố cục 2 cột và bảng như cũ.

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

## Trạng thái nhánh

- Đã `git fetch origin` và merge `origin/develop` (có đăng nhập + design system) vào `feature/payment`, không xung đột; push lại fork và đổi base PR sang `develop`.
- Thứ tự gộp đề xuất: **CI (#4) → payment (#3) → CD (#5)** vì `feature/ci` thêm Vitest/workflow, `feature/payment` là phần nghiệp vụ chính, `feature/cd` chứa job Docker/Vercel và tài liệu tổng hợp.
- Lưu ý phối hợp: `src/components/site-header.tsx` ở develop chưa có bản mobile (Tr.Huyền phụ trách) nên ở khổ 390px header dùng chung đang tràn ~13px; phần `<main>` của thanh toán/lịch sử không tràn ngang và đã được kiểm ở đúng 390px. Khi bản mobile của header được gộp, lỗi tràn này sẽ hết.

## Kết quả kiểm thử (1440px & 390px)

- `npm run lint && npm run typecheck && npm run build`: pass.
- 1440px: bảng lịch sử + modal giữa màn hình (448px, bo 16px), thanh toán 2 cột (tóm tắt 360px), QR 194px, không tràn ngang.
- 390px: lịch sử hiện 10 thẻ (bảng ẩn), chip lọc cuộn ngang (`overflow-x: auto`), phân trang trang 2 còn 2 thẻ; tấm trượt hủy rộng 390px, sát đáy, bo trên 16px; form thanh toán xếp dọc, QR 238px, nút "Tôi đã thanh toán" dính đáy trong vùng nhìn, "Sao chép" copy đúng `CLP <mã>`; trạng thái thất bại hiển thị rõ thông báo + "Thử lại" trong thanh dính đáy.
- Luồng đã chạy thật trên dữ liệu mẫu: trả tại sân (thành công), QR thành công (đổi sang `PAID`/`CONFIRMED`), QR thất bại với ghi chú chứa "loi", hủy lượt đã thanh toán (hiện cảnh báo hoàn tiền tại quầy).

## Cách kiểm thử

1. `npm ci && npm run db:deploy && npm run db:seed && npm run dev`
2. Đăng ký/đăng nhập một tài khoản khách, tạo Booking thử bằng `npm run db:studio` (trạng thái `PENDING`, `UNPAID`, `paymentMethod ON_SITE`) hoặc dùng luồng đặt sân khi `feature/booking` đã gộp.
3. Mở `/thanh-toan/<id>`:
   - Chọn "Trả tại sân" → thông báo thanh toán tại quầy.
   - Chọn "Chuyển khoản QR" → thấy QR, số tiền, nội dung `CLP …`, đồng hồ 10:00; bấm "Tôi đã thanh toán" → sau ~1,5 giây hiện "Thanh toán thành công", nút thanh toán biến mất.
   - Đặt ghi chú lượt đặt chứa "loi" → bấm "Tôi đã thanh toán" → hộp đỏ "Thanh toán thất bại. Vui lòng thử lại." + nút "Thử lại".
   - Chờ hết 10 phút (hoặc tua đồng hồ) → "Mã QR đã hết hạn sau 10 phút" + "Tạo mã QR mới".
4. Mở `/lich-su`: thử 4 chip lọc, phân trang khi có > 10 lượt đặt, bấm "Hủy đặt" (cả lượt đã thanh toán để thấy cảnh báo hoàn tiền), bấm "Thanh toán"/"Xem".
5. Bật DevTools chế độ điện thoại 390×844: kiểm tra thanh toán xếp dọc + QR + nút "Sao chép" + nút dính đáy; lịch sử dạng thẻ + chip cuộn ngang + tấm trượt hủy từ đáy; sau đó thử lại ở 1440px.
6. Kiểm tra quyền: tài khoản khác mở `/thanh-toan/<id>` → "Không tìm thấy lượt đặt"; chưa đăng nhập → chuyển tới `/dang-nhap?next=…`.
7. `npm run lint && npm run typecheck && npm run build`.

## Minh chứng (tự chụp khi cần)

- `/thanh-toan/<id>`: chọn phương thức, QR + đếm ngược, thanh toán thành công, thanh toán thất bại, QR hết hạn.
- `/lich-su`: bảng Tất cả, từng bộ lọc, modal hủy (lượt đã thanh toán), trạng thái rỗng, trang 2.
