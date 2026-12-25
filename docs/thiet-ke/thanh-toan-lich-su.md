# Thiết kế giao diện: Thanh toán & Lịch sử đặt sân (Ngày 2)

Tài liệu đặc tả wireframe/UI cho 2 màn hình của khách hàng: **Thanh toán** (`/thanh-toan/[id]`) và **Lịch sử đặt sân** (`/lich-su`). Thiết kế được dựng trực tiếp bằng code (Next.js + Tailwind) theo lựa chọn của N.Trường, dùng đúng token trong [docs/design-system.md](../design-system.md) để đồng bộ với các màn còn lại của nhóm.

Dữ liệu mẫu dùng xuyên suốt: 4 sân (Sân 1 đến Sân 4), giá 05:00–17:00 là 80.000đ/giờ, giờ vàng 17:00–22:00 là 120.000đ/giờ, tiền hiển thị dạng `320.000đ`, ngày `dd/MM/yyyy`, giờ `HH:mm` theo múi giờ Việt Nam.

## 1. Luồng người dùng

```mermaid
flowchart TD
  A[Đặt sân thành công] --> B[/thanh-toan/&lt;id&gt;/]
  H[Menu Lịch sử đặt] --> L[/lich-su/]
  L -- "Thanh toán" --> B
  L -- "Xem" --> B
  B --> C{Chọn phương thức}
  C -- "Trả tại sân" --> D[Giữ ON_SITE · UNPAID<br/>Thông báo thanh toán tại quầy]
  C -- "Chuyển khoản QR" --> E[Hiện QR · số tiền · nội dung<br/>Đếm ngược 10:00]
  E -- "Tôi đã thanh toán" --> F{Kết quả giả lập}
  F -- "Thành công" --> G[Thanh toán thành công<br/>PAID · CONFIRMED]
  F -- "Thất bại" --> E2[Thông báo đỏ<br/>Nút Thử lại]
  E -- "Hết 10 phút" --> X[Mã QR hết hạn<br/>Tạo mã QR mới]
  L -- "Hủy đặt + xác nhận" --> K[Đã hủy · CANCELLED]
  G --> L
  D --> L
```

## 2. Màn hình Thanh toán — `/thanh-toan/[id]`

### 2.1 Bố cục chung

- Nền trang `bg-slate-50`, header dùng chung cao 72px, nội dung trong khung `max-w-[1280px] px-4 lg:px-20 py-8`.
- Desktop (≥ 1024px): lưới 2 cột `360px` (trái) và phần còn lại (phải), cách nhau `gap-6`.
- Mobile: xếp dọc, thẻ "Thông tin đặt sân" lên trước.
- Thẻ dùng chung: `rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_4px_16px_rgba(0,0,0,0.07)]`.

```
┌─────────────────────────────── Header (logo CL · Cầu Lông Pro · menu · tài khoản) ───────────────────────────────┐
│                                                                                                                  │
│  ┌───────────────────────────┐   ┌──────────────────────────────────────────────────────────────────────────┐    │
│  │ THÔNG TIN ĐẶT SÂN         │   │ PHƯƠNG THỨC THANH TOÁN                                                   │    │
│  │ Sân 2            #A1B2C3  │   │ ┌──────────────────────────────────────────────────────────────────────┐ │    │
│  │ Ngày      21/12/2026      │   │ │ (●) Trả tại sân                                                      │ │    │
│  │ Giờ       17:00 – 19:00   │   │ │     Thanh toán trực tiếp tại quầy khi tới sân                        │ │    │
│  │ Trạng thái  [Chờ xác nhận]│   │ └──────────────────────────────────────────────────────────────────────┘ │    │
│  │ Thanh toán  [Chưa thanh toán]  │ ┌──────────────────────────────────────────────────────────────────────┐ │    │
│  │ Ghi chú    ...            │   │ │ ( ) Chuyển khoản QR (giả lập)                                        │ │    │
│  │ ────────────────────────  │   │ │     Quét mã và xác nhận đã chuyển khoản                              │ │    │
│  │ Tổng tiền      240.000đ   │   │ └──────────────────────────────────────────────────────────────────────┘ │    │
│  │ Vui lòng có mặt đúng giờ… │   │ [ Tiếp tục / Xem mã QR ]                                                 │    │
│  └───────────────────────────┘   └──────────────────────────────────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

### 2.2 Thẻ "Thông tin đặt sân" (trái)

| Thành phần | Nội dung / style |
| --- | --- |
| Nhãn nhỏ | `THÔNG TIN ĐẶT SÂN` — `text-xs font-semibold uppercase tracking-wide text-slate-500` |
| Tên sân | H2 `text-xl font-semibold text-slate-900` (ví dụ "Sân 2") |
| Mã đặt | Badge `#` + 6 ký tự cuối của id, nền `bg-slate-100 text-slate-700` |
| Dòng thông tin | Danh sách `dl`: Ngày (`formatDateVN`), Giờ (`formatTimeRange` → `17:00 – 19:00`), Trạng thái (badge `BookingStatusBadge`), Thanh toán (badge `PaymentStatusBadge`), Ghi chú (chỉ hiện khi khách có nhập) |
| Tổng tiền | Nhãn "Tổng tiền" bên trái, số `text-xl font-semibold text-green-700` bên phải |
| Ghi chú chân thẻ | "Vui lòng có mặt đúng giờ và xuất trình mã đặt #… khi thanh toán tại sân." — caption `text-xs text-slate-500` |

### 2.3 Thẻ chọn phương thức (phải)

Tiêu đề "Phương thức thanh toán" (H2). Hai ô chọn lớn xếp dọc, mỗi ô có vòng tròn radio, tên phương thức và mô tả ngắn; ô đang chọn có viền `border-green-600` + nền `bg-green-50`, ô chưa chọn `border-slate-200 bg-white`.

| Phương thức | Mô tả | Hành vi |
| --- | --- | --- |
| **Trả tại sân** (mặc định) | "Thanh toán trực tiếp tại quầy khi tới sân" | Gọi Server Action `chooseOnSite`: giữ `ON_SITE` + `UNPAID`, hiện thông báo xanh "Đặt sân thành công, vui lòng thanh toán tại quầy." và nút **Xem lịch sử đặt** |
| **Chuyển khoản QR (giả lập)** | "Quét mã và xác nhận đã chuyển khoản" | Mở khu QR bên dưới |

Khi chọn QR, hiện khối gồm:

```
┌─── QR (SVG tự vẽ, không gọi ngân hàng) ───┐   Số tiền:    240.000đ
│ ██ ▄▄▄▄▄ ██  ...                          │   Nội dung:   CLP A1B2C3
│ ██ █▄▄▄█ ██                               │   Hết hạn sau: 09:57
│ ██ █   █ ██                               │
└────────────────────────────────────────────┘   [ Tôi đã thanh toán ]
```

- Đồng hồ đếm ngược 10:00 (`mm:ss`), bắt đầu tính từ lúc mã QR hiển thị; hết giờ → khối đổi sang thông báo "Mã QR đã hết hạn sau 10 phút" kèm nút **Tạo mã QR mới**.
- Nút **Tôi đã thanh toán** (primary, `h-11 px-5 rounded-[10px] bg-green-600 text-white`), khi gửi hiện trạng thái "Đang xác nhận thanh toán…" và khóa nút (chống bấm lặp).

### 2.4 Các trạng thái của màn Thanh toán

| Trạng thái | Điều kiện | Hiển thị phía phải |
| --- | --- | --- |
| Chờ thanh toán | `PENDING` + `UNPAID` | Thẻ chọn phương thức như 2.3 |
| **Thanh toán thành công** | `paymentStatus = PAID` | Thẻ có dấu tích xanh, H2 "Thanh toán thành công", câu xác nhận đã thanh toán bằng phương thức tương ứng và không thể thanh toán lại; liệt kê Phương thức, Số tiền, Thời gian thanh toán (`HH:mm · dd/MM/yyyy`); nút **Đặt sân khác** (secondary) và **Xem lịch sử đặt** (primary) |
| **Thanh toán thất bại** | Server Action trả `ok: false` (ghi chú lượt đặt chứa "loi") | Hộp đỏ `bg-red-50 text-red-600` với nút **Thử lại**; khối QR và đồng hồ vẫn giữ nguyên nếu còn thời gian |
| **QR hết hạn** | Quá 10 phút kể từ lúc tạo mã | Thông báo vàng/hết hạn + nút **Tạo mã QR mới** đặt lại đồng hồ |
| Đã hủy | `status = CANCELLED` | Thẻ đỏ nhạt "Lượt đặt đã bị hủy"; nếu đã PAID thì ghi rõ khoản phí sẽ hoàn tại quầy; nút **Xem lịch sử đặt**, **Đặt sân khác** |
| Đã hoàn thành | `status = COMPLETED` | Thẻ trung tính "Lượt đặt không còn chờ thanh toán" + 2 nút như trên |
| Không tìm thấy | Không có booking / không thuộc user / chưa đăng nhập (chuyển `/dang-nhap?next=…`) | Trang `not-found`: "Không tìm thấy lượt đặt" + "Lượt đặt sân này không tồn tại hoặc không thuộc tài khoản của bạn." + nút **Xem lịch sử đặt**, **Tìm sân** |

Lúc đang tải dữ liệu (Suspense fallback) hiển thị skeleton cùng bố cục 2 cột để tránh nhảy trang.

## 3. Màn hình Lịch sử đặt sân — `/lich-su`

### 3.1 Bố cục

```
┌─────────────────────────────── Header dùng chung ───────────────────────────────┐
│ TÀI KHOẢN CỦA BẠN                                                               │
│ Lịch sử đặt sân                                          [ Đặt sân mới ]         │
│ Theo dõi và quản lý các lượt đặt sân của bạn.                                   │
│                                                                                 │
│ ( Tất cả 12 )  ( Sắp tới 4 )  ( Đã hoàn thành 3 )  ( Đã hủy 5 )                 │
│                                                                                 │
│ ┌─────────────────────────────────────────────────────────────────────────────┐ │
│ │ MÃ ĐẶT │ SÂN   │ NGÀY        │ GIỜ           │ TỔNG TIỀN │ TRẠNG THÁI │ THANH TOÁN │ THAO TÁC │
│ │ #A1B2C3│ Sân 2 │ 21/12/2026  │ 17:00 – 19:00 │  240.000đ │ [Chờ xác nhận] │ [Chưa thanh toán] │ [Thanh toán] [Hủy đặt] [Xem] │
│ └─────────────────────────────────────────────────────────────────────────────┘ │
│ Tổng cộng 12 lượt đặt · Trang 1 / 2                        [ Trước ] 1 2 [ Sau ]│
└─────────────────────────────────────────────────────────────────────────────────┘
```

- Đầu trang: nhãn nhỏ `TÀI KHOẢN CỦA BẠN`, H1 `Lịch sử đặt sân` (`text-[28px] leading-9 font-bold`), mô tả ngắn, nút **Đặt sân mới** (primary) trỏ `/san`.
- Trên mobile bảng cuộn ngang trong khung thẻ (`overflow-x-auto`, bảng `min-w-[920px]`), cả trang không bị tràn ngang.

### 3.2 Chip lọc

4 chip lấy từ `searchParams.loc`, mỗi chip là link (URL chia sẻ được, không cần JS):

| Chip | `loc` | Điều kiện lọc |
| --- | --- | --- |
| Tất cả | `tat-ca` (hoặc thiếu) | Không lọc |
| Sắp tới | `sap-toi` | `PENDING`/`CONFIRMED` và `endTime > now` |
| Đã hoàn thành | `da-hoan-thanh` | `status = COMPLETED` |
| Đã hủy | `da-huy` | `status = CANCELLED` |

Style: `rounded-full px-3.5 py-2 text-sm`; chip đang chọn `bg-green-600 text-white`, còn lại `border border-slate-300 bg-white text-slate-700 hover:border-green-600 hover:text-green-700`.

### 3.3 Bảng danh sách

Khung `rounded-xl border border-slate-200 bg-white overflow-hidden`; hàng tiêu đề `bg-slate-100` chữ nhỏ in hoa; mỗi dòng viền `border-slate-200`, hover `bg-slate-50`.

| Cột | Nội dung |
| --- | --- |
| Mã đặt | `#` + 6 ký tự cuối id, `font-semibold` |
| Sân | Tên sân, `font-medium` |
| Ngày | `formatDateVN(startTime)` → `21/12/2026` |
| Giờ | `formatTimeRange` → `17:00 – 19:00` |
| Tổng tiền | Căn phải, `font-semibold`, dạng `240.000đ` |
| Trạng thái | Badge: `PENDING` vàng, `CONFIRMED` xanh lá, `COMPLETED` xám, `CANCELLED` đỏ |
| Thanh toán | Badge: `UNPAID` vàng, `PAID` xanh dương |
| Thao tác | Nút nhỏ `h-10 px-4`: **Thanh toán** (primary → `/thanh-toan/[id]`, khi `canPay`); **Xem** (secondary → `/thanh-toan/[id]`, khi không còn thanh toán được); **Hủy đặt** (danger nhạt) khi `canCancel` (trạng thái `PENDING`/`CONFIRMED` và còn hơn 2 giờ trước giờ bắt đầu) |

Sắp xếp mới nhất trước (`createdAt desc`), phân trang 10 dòng/trang qua `searchParams.trang`, giữ nguyên bộ lọc khi đổi trang; chân bảng ghi "Tổng cộng N lượt đặt · Trang x / y" và cụm nút Trước / số trang / Sau (trang hiện tại tô `bg-green-600 text-white`).

### 3.4 Modal hủy đặt

Bấm **Hủy đặt** mở hộp thoại `role="dialog"` (nền mờ `bg-slate-900/50`):

- Tiêu đề "Hủy đặt sân?"; nhắc lại tên sân và khung giờ `17:00 – 19:00 ngày 21/12/2026`.
- Nếu lượt đặt đã thanh toán: hộp cảnh báo vàng "Lượt đặt đã được thanh toán. Khoản phí đã trả sẽ hoàn tiền tại quầy khi bạn tới hoặc liên hệ chủ sân."
- Nút **Giữ lại** (secondary) và **Hủy đặt sân** (danger, khi gửi đổi "Đang hủy…").
- Thành công: khung xanh "Đã hủy đặt sân" kèm thông báo (có câu hoàn tiền nếu đã PAID) và nút **Đóng**; bảng phía sau tự cập nhật qua `revalidatePath`.
- Lỗi (ví dụ đã quá mốc 2 giờ hoặc lượt đặt vừa đổi trạng thái): hộp đỏ báo lỗi tiếng Việt, modal vẫn mở để khách đọc.

### 3.5 Trạng thái rỗng

| Trường hợp | Hiển thị |
| --- | --- |
| Khách chưa có lượt đặt nào | Thẻ viền nét đứt: "Bạn chưa đặt sân nào" + mô tả ngắn + nút **Đặt sân ngay** (primary → `/san`) |
| Có lượt đặt nhưng bộ lọc rỗng | "Không có lượt đặt nào trong mục “<tên chip>”" + link **Xem tất cả lượt đặt** (→ `/lich-su`) |

Lúc tải dữ liệu hiển thị skeleton bảng.

## 4. Responsive & khả năng truy cập

- Breakpoint chính `lg` (1024px) cho lưới 2 cột ở trang thanh toán; mobile 390px: mọi thẻ rộng 100%, nút bấm cao ≥ 40px.
- Nút và chip có `focus:outline-none focus:ring-2 focus:ring-green-600/30`; chip đang chọn và trang hiện tại có `aria-current="page"`; modal có `aria-modal`, `aria-labelledby`, vùng thông báo kết quả có `role="status"`.
- Màu trạng thái luôn đi kèm chữ (badge ghi rõ "Chưa thanh toán"/"Đã thanh toán"…), không truyền tải chỉ bằng màu.
