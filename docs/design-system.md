# Design system "Cầu Lông Pro"

Mọi màn hình (khách và admin) dùng chung bảng màu, font, bo góc dưới đây, để 5 người làm ra giao diện giống nhau.
Mọi màu đều có sẵn trong bảng màu mặc định của Tailwind, nên **chỉ dùng đúng các class trong bảng**, không tự thêm màu hex, không dùng `emerald`, `zinc`, `gray`, `neutral`.

## Màu

| Vai trò | Mã màu | Class Tailwind |
| --- | --- | --- |
| Chính: nút chính, mục đang chọn | #16A34A | `bg-green-600`, hover `bg-green-700` |
| Chữ link, giá tiền | #15803D | `text-green-700` |
| Nền nhạt màu chính | #DCFCE7 / #F0FDF4 | `bg-green-100` / `bg-green-50` |
| Màu chính đậm | #14532D | `text-green-900` |
| Nền trang | #F8FAFC | `bg-slate-50` |
| Nền thẻ | #FFFFFF | `bg-white` |
| Viền thẻ, đường kẻ bảng | #E2E8F0 | `border-slate-200` |
| Viền ô nhập | #CBD5E1 | `border-slate-300` |
| Nền hàng tiêu đề bảng | #F1F5F9 | `bg-slate-100` |
| Chữ phụ, chữ gợi ý | #64748B | `text-slate-500` |
| Chữ thường | #334155 | `text-slate-700` |
| Chữ đậm, tiêu đề | #0F172A | `text-slate-900` |
| Nhấn / chờ | #F59E0B, chữ #B45309, nền #FFFBEB | `bg-amber-500`, `text-amber-700`, `bg-amber-50` |
| Lỗi / hủy | #DC2626, nền #FEF2F2 | `text-red-600`, `bg-red-50` |
| Thông tin | #2563EB, nền #EFF6FF | `text-blue-600`, `bg-blue-50` |
| Sidebar admin | nền #0F172A, chữ #CBD5E1 | `bg-slate-900`, `text-slate-300`; mục đang mở `bg-green-600 text-white` |

Focus của ô nhập và nút: `focus:outline-none focus:ring-2 focus:ring-green-600/30 focus:border-green-600`.

## Chữ

Font **Be Vietnam Pro** đã nạp sẵn trong `src/app/layout.tsx` (class mặc định `font-sans`). Không thêm font khác.

| Kiểu | Cỡ | Class |
| --- | --- | --- |
| Display | 40/48 Bold | `text-[40px] leading-[48px] font-bold` |
| H1 (tiêu đề trang) | 28/36 Bold | `text-[28px] leading-9 font-bold text-slate-900` |
| H2 (tiêu đề thẻ) | 20/28 SemiBold | `text-xl font-semibold text-slate-900` |
| H3 | 16/24 SemiBold | `text-base font-semibold` |
| Body | 14/22 | `text-sm leading-[22px] text-slate-700` (Medium: thêm `font-medium`) |
| Caption | 12/18 | `text-xs leading-[18px] text-slate-500` |
| Label / tiêu đề cột bảng | 12/16 SemiBold, viết HOA | `text-xs font-semibold uppercase tracking-wide text-slate-500` |

## Bo góc, khoảng cách, bóng

- Thẻ: `rounded-2xl border border-slate-200 bg-white p-6`, khoảng cách giữa phần tử `gap-4`.
- Thẻ nổi: thêm `shadow-[0_4px_16px_rgba(0,0,0,0.07)]`.
- Nút, ô nhập: `rounded-[10px]`. Chip, badge: `rounded-full`. Bảng: `rounded-xl overflow-hidden`.
- Lề trang khách: nội dung `mx-auto max-w-[1280px] px-4 lg:px-20`. Trang admin: nội dung `p-8`.

## Component

| Component | Class |
| --- | --- |
| Nút chính | `h-11 px-5 rounded-[10px] bg-green-600 text-white text-sm font-medium hover:bg-green-700 disabled:opacity-50` |
| Nút phụ | `h-11 px-5 rounded-[10px] bg-white border border-slate-300 text-slate-900 text-sm font-medium hover:bg-slate-50` |
| Nút ghost | `h-11 px-5 rounded-[10px] text-green-700 text-sm font-medium hover:bg-green-50` |
| Nút nguy hiểm (Xóa, Hủy) | `h-11 px-5 rounded-[10px] bg-red-50 text-red-600 text-sm font-medium hover:bg-red-100` |
| Ô nhập | nhãn `text-xs font-semibold text-slate-700` ở trên; ô `h-11 w-full rounded-[10px] border border-slate-300 bg-white px-3 text-sm placeholder:text-slate-500` |
| Chip lọc | `rounded-full px-3.5 py-2 text-sm`; đang chọn `bg-green-600 text-white`, còn lại `bg-white border border-slate-300 text-slate-700` |
| Bảng | khung `rounded-xl border border-slate-200 bg-white overflow-hidden`; `thead` `bg-slate-100` + kiểu Label; mỗi hàng `py-3 border-t border-slate-200` |
| Logo | ô `size-9 rounded-[10px] bg-green-600 text-white font-bold grid place-items-center` chữ "CL", bên cạnh chữ "Cầu Lông Pro" `font-bold text-slate-900` |

Badge trạng thái (`rounded-full px-2.5 py-1 text-xs font-semibold`), dùng đúng chữ tiếng Việt như dưới:

| Giá trị trong CSDL | Chữ hiển thị | Màu |
| --- | --- | --- |
| `Booking.status = CONFIRMED`, `Court.isActive = true` | Đã xác nhận / Hoạt động | `bg-green-100 text-green-700` |
| `PENDING`, `paymentStatus = UNPAID`, sân đang `isActive = false` | Chờ xác nhận / Chưa thanh toán / Bảo trì | `bg-amber-50 text-amber-700` |
| `CANCELLED`, tài khoản bị khóa | Đã hủy / Đã khóa | `bg-red-50 text-red-600` |
| `COMPLETED`, `role = CUSTOMER` | Hoàn thành / Khách hàng | `bg-slate-100 text-slate-700` |
| `role = ADMIN`, `paymentStatus = PAID` | Quản trị viên / Đã thanh toán | `bg-blue-50 text-blue-600` |

## Bố cục

- **Trang khách**: header trắng cao 72px (`h-[72px] border-b border-slate-200 bg-white`), logo trái, menu giữa (Trang chủ `/`, Tìm sân `/san`, Lịch sử đặt `/lich-su`), mục đang mở chữ `text-green-700 font-semibold`; avatar + tên bên phải. Header nằm ở `src/components/site-header.tsx`, ai cần sửa menu thì chỉ thêm link, không đổi kiểu.
- **Trang admin**: sidebar trái rộng 256px (`w-64 bg-slate-900`), menu: Tổng quan `/admin`, Lịch đặt sân `/admin/lich-dat`, Quản lý sân `/admin/san`, Người dùng `/admin/nguoi-dung`. Thanh trên cùng trắng có viền dưới. Dưới đó là H1 + mô tả, nút hành động ở góc phải. Layout này nằm ở `src/app/admin/layout.tsx` (Tr.Huyền làm), các trang admin khác chỉ làm phần nội dung bên trong.

## Mobile (màn hình nhỏ hơn 1024px)

Thiết kế theo kiểu mobile-first của Tailwind: class không tiền tố là cho điện thoại, thêm `lg:` cho desktop. Khung thử: 390px (iPhone) và 1440px.

- Lề trang khách `px-4`, khoảng cách giữa khối `gap-4`; thẻ `p-4` (desktop `lg:p-6`).
- Chữ: Display xuống `text-[28px] leading-9`, H1 xuống `text-2xl`; còn lại giữ nguyên.
- Header khách cao 56px (`h-14 lg:h-[72px]`): logo trái, nút menu (icon 3 gạch) phải, bấm mở danh sách link xổ xuống toàn chiều ngang. Do Tr.Huyền làm trong `site-header.tsx`.
- Admin: sidebar ẩn, thay bằng thanh trên có nút menu mở sidebar dạng ngăn kéo trượt từ trái (nền `bg-slate-900`, có lớp phủ `bg-slate-900/40`). Ô tìm kiếm thanh trên ẩn trên mobile. Do Tr.Huyền làm trong `src/app/admin/layout.tsx`.
- Bảng: trên mobile đổi thành danh sách thẻ (`lg:hidden` cho thẻ, `hidden lg:block` cho bảng), mỗi thẻ có dòng tiêu đề + badge trạng thái, các dòng "Nhãn: giá trị", nút thao tác ở cuối thẻ.
- Lưới thẻ sân: 1 cột trên điện thoại, `sm:grid-cols-2`, `lg:grid-cols-4`.
- Bố cục 2–3 cột (chi tiết sân, thanh toán, form): xếp dọc trên mobile; thẻ "Tóm tắt" và nút chính dính đáy màn hình (`sticky bottom-0`) để bấm bằng ngón cái.
- Nút và ô nhập vẫn cao 44px; nút chính trong form rộng hết (`w-full lg:w-auto`). Chip lọc cuộn ngang (`overflow-x-auto`), không xuống dòng.
- Hộp thoại xác nhận: trên mobile hiện dạng tấm trượt từ đáy (bottom sheet), bo trên `rounded-t-2xl`.

## Định dạng

- Tiền: `320.000đ`, dùng `new Intl.NumberFormat("vi-VN").format(n) + "đ"`.
- Ngày giờ: `17/12/2026`, `17:00`, múi giờ `Asia/Ho_Chi_Minh`.
- Giá trong CSDL lưu theo **giờ** (`PriceRule.pricePerHour`), khung giờ lưu theo **phút từ 00:00** (`startMinute`, `endMinute`).
- Dữ liệu mẫu (`npm run db:seed`): 4 sân "Sân 1" đến "Sân 4"; 05:00–17:00 giá 80.000đ/giờ, giờ vàng 17:00–22:00 giá 120.000đ/giờ; chủ sân SĐT `0900000000`, mật khẩu `admin123`.
