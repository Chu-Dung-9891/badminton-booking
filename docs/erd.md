# Sơ đồ thực thể liên kết (ERD) — Hệ thống đặt sân cầu lông

Tài liệu mô tả cấu trúc cơ sở dữ liệu PostgreSQL được định nghĩa trong [`prisma/schema.prisma`](../prisma/schema.prisma), phục vụ báo cáo đồ án và tra cứu khi phát triển các chức năng.

## 1. Sơ đồ ERD (Mermaid)

```mermaid
erDiagram
    User ||--o{ Booking : "đặt sân (userId)"
    Court ||--o{ Booking : "được đặt (courtId)"
    Court ||--o{ PriceRule : "có bảng giá (courtId)"

    User {
        String id PK "cuid(), mặc định tự sinh"
        String name "Họ tên người dùng"
        String phone UK "Số điện thoại duy nhất"
        String email UK "Nullable, email duy nhất"
        String passwordHash "Nullable, băm scrypt (salt:hash)"
        Role role "Mặc định CUSTOMER"
        DateTime createdAt "Mặc định now()"
        DateTime updatedAt "Tự cập nhật"
    }

    Court {
        String id PK "cuid(), mặc định tự sinh"
        String name "Tên sân, VD: Sân 1"
        String description "Nullable, mô tả sân"
        Boolean isActive "Mặc định true"
        DateTime createdAt "Mặc định now()"
        DateTime updatedAt "Tự cập nhật"
    }

    PriceRule {
        String id PK "cuid(), mặc định tự sinh"
        String courtId FK "Tham chiếu Court.id, Cascade, Index"
        Int dayOfWeek "Nullable, 0=CN..6=T7, null=mọi ngày"
        Int startMinute "Phút tính từ 00:00 (VD: 17:00=1020)"
        Int endMinute "Phút tính từ 00:00"
        Int pricePerHour "Đơn giá theo giờ (VND)"
    }

    Booking {
        String id PK "cuid(), mặc định tự sinh"
        String courtId FK "Tham chiếu Court.id, Index(courtId,startTime)"
        String userId FK "Tham chiếu User.id, Index(userId)"
        DateTime startTime "Thời điểm bắt đầu"
        DateTime endTime "Thời điểm kết thúc"
        Int totalPrice "Tổng tiền (VND)"
        BookingStatus status "Mặc định PENDING"
        PaymentMethod paymentMethod "Mặc định ON_SITE"
        PaymentStatus paymentStatus "Mặc định UNPAID"
        DateTime paidAt "Nullable, thời điểm thanh toán"
        String note "Nullable, ghi chú đơn đặt"
        DateTime createdAt "Mặc định now()"
        DateTime updatedAt "Tự cập nhật"
    }

    Role {
        enum CUSTOMER "Khách hàng (mặc định)"
        enum ADMIN "Chủ sân / Quản trị viên"
    }

    BookingStatus {
        enum PENDING "Vừa đặt, chờ xác nhận (mặc định)"
        enum CONFIRMED "Đã xác nhận"
        enum CANCELLED "Đã huỷ"
        enum COMPLETED "Đã chơi xong"
    }

    PaymentMethod {
        enum ON_SITE "Trả tại sân (mặc định)"
        enum BANK_TRANSFER "Chuyển khoản QR giả lập"
    }

    PaymentStatus {
        enum UNPAID "Chưa thanh toán (mặc định)"
        enum PAID "Đã thanh toán"
    }
```

## 2. Giải thích các bảng

### `User` — Người dùng
Lưu thông tin tài khoản khách hàng (`CUSTOMER`) và chủ sân/quản trị viên (`ADMIN`). `phone` là khoá duy nhất (`@unique`) dùng làm định danh đăng nhập chính; `email` không bắt buộc nhưng nếu có phải duy nhất. `passwordHash` lưu mật khẩu đã băm bằng `scrypt` theo định dạng `salt:hash` — nếu giá trị là `null` thì tài khoản chưa đặt mật khẩu và không thể đăng nhập.

### `Court` — Sân cầu lông
Lưu danh sách các sân cầu lông đang khai thác (tên sân, mô tả ngắn, trạng thái hoạt động). Cột `isActive` (mặc định `true`) cho phép tạm ngừng nhận đặt hoặc ẩn sân mà không phải xoá bản ghi khỏi CSDL, nhờ đó giữ nguyên lịch sử các đơn đặt cũ.

### `PriceRule` — Quy tắc bảng giá theo khung giờ
Lưu đơn giá thuê sân theo giờ (VND) gắn với từng sân cụ thể. `dayOfWeek` nhận giá trị từ `0` (Chủ nhật) đến `6` (Thứ bảy), hoặc `null` để áp dụng cho mọi ngày trong tuần. Thời gian được lưu bằng số phút tính từ `00:00` (`startMinute`, `endMinute`; ví dụ `17:00 = 1020`) giúp tính tiền theo khung giờ thường/giờ vàng nhanh và không phụ thuộc múi giờ. Có chỉ mục `@@index([courtId])` để truy vấn bảng giá theo sân nhanh hơn.

### `Booking` — Đơn đặt sân
Lưu thông tin từng lượt đặt sân của người dùng: sân được đặt, người đặt, khoảng thời gian (`startTime` → `endTime`), tổng tiền đã tính (`totalPrice`, đơn vị VND), trạng thái xử lý đơn, phương thức và trạng thái thanh toán, thời điểm thanh toán (`paidAt`) và ghi chú (`note`). Bảng có hai chỉ mục:
- `@@index([courtId, startTime])`: tăng tốc kiểm tra trùng lịch và hiển thị lịch đặt theo sân/ngày.
- `@@index([userId])`: tăng tốc tra cứu lịch sử đặt sân của từng khách hàng.

## 3. Giải thích các quan hệ (1–n)

- **`User` 1 – n `Booking`** (`Booking.userId` → `User.id`): Một người dùng có thể tạo nhiều đơn đặt sân; mỗi đơn đặt sân thuộc về đúng một người dùng. Không bật `onDelete: Cascade` nhằm tránh vô tình làm mất lịch sử đơn đặt khi thao tác với tài khoản.
- **`Court` 1 – n `Booking`** (`Booking.courtId` → `Court.id`): Một sân có thể có nhiều đơn đặt sân ở các khung giờ khác nhau; mỗi đơn đặt sân gắn với đúng một sân. Không bật `onDelete: Cascade` để bảo toàn dữ liệu lịch sử đặt sân và doanh thu (khi ngưng dùng sân sẽ cập nhật `isActive = false`).
- **`Court` 1 – n `PriceRule`** (`PriceRule.courtId` → `Court.id`): Một sân có thể có nhiều quy tắc giá theo các khung giờ và ngày trong tuần; mỗi quy tắc giá chỉ thuộc về một sân. Quan hệ này cấu hình `onDelete: Cascade`, nghĩa là nếu một sân bị xoá hẳn thì toàn bộ bảng giá gắn với sân đó cũng tự động bị xoá theo.

## 4. Tổng hợp các Enum

| Enum | Giá trị | Ý nghĩa |
| --- | --- | --- |
| `Role` | `CUSTOMER` *(mặc định)* | Khách hàng đặt sân |
| | `ADMIN` | Chủ sân / Quản trị viên hệ thống |
| `BookingStatus` | `PENDING` *(mặc định)* | Đơn vừa tạo, chờ chủ sân xác nhận |
| | `CONFIRMED` | Đơn đã được xác nhận |
| | `CANCELLED` | Đơn đã bị huỷ |
| | `COMPLETED` | Khách đã chơi xong |
| `PaymentMethod` | `ON_SITE` *(mặc định)* | Thanh toán trực tiếp tại sân |
| | `BANK_TRANSFER` | Chuyển khoản QR giả lập |
| `PaymentStatus` | `UNPAID` *(mặc định)* | Chưa thanh toán |
| | `PAID` | Đã thanh toán |
