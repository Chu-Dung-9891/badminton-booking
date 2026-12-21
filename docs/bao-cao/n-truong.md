# Báo cáo phần việc cá nhân — N.Trường

**Dự án:** Webapp đặt sân cầu lông (MVP) — repo `Chu-Dung-9891/badminton-booking`
**Phạm vi:** Thiết kế UI (Ngày 2), thanh toán giả lập & lịch sử đặt (Ngày 4–7), CI (Ngày 8), CD Docker/Vercel (Ngày 10).

## 1. Mở đầu

### 1.1 Bối cảnh

Nhóm xây dựng MVP webapp cho phép khách xem lịch trống và đặt sân cầu lông trực tuyến, thanh toán mặc định là **trả tại sân**. Repo dùng Next.js 16 (App Router, TypeScript), Tailwind CSS 4, Prisma 7 + PostgreSQL 17, đã có sẵn đăng nhập/phân quyền (`CUSTOMER`/`ADMIN`) và design system chung.

### 1.2 Mục tiêu và nhiệm vụ được giao

| Ngày | Nhiệm vụ | Nhánh | Kết quả |
| --- | --- | --- | --- |
| 2 | Wireframe + UI: Thanh toán, Lịch sử đặt (mục 4.1) | — | Đặc tả UI trong `docs/thiet-ke/thanh-toan-lich-su.md`, dựng thẳng bằng code theo design system |
| 4–7 | Thanh toán giả lập + lịch sử đặt (mục 4.2, 4.3) | `feature/payment` | Trang `/thanh-toan/[id]`, `/lich-su`, 3 Server Action, migration `add_bank_transfer` |
| 8 | Workflow CI build + test (mục 4.6) | `feature/ci` | Vitest + 27 test, `.github/workflows/ci.yml`, badge README, `docs/ci-cd.md` |
| 10 | Thêm Docker/Vercel, minh chứng pipeline bắt lỗi (mục 4.6) | `feature/cd` | Job `docker`, `deploy` trong workflow, hướng dẫn secrets & kịch bản fail → sửa |
| 11 | Báo cáo | — | Tài liệu này |

### 1.3 Công nghệ sử dụng

Next.js 16.5 (App Router, Server Actions, `cacheComponents`, Partial Prerendering), React 19, TypeScript, Tailwind CSS 4, Prisma 7 với driver adapter `pg`, PostgreSQL 17, Vitest 5, GitHub Actions, Docker (multi-stage, output `standalone`), Vercel CLI. Mọi giao diện, thông báo và comment đều viết bằng tiếng Việt; màu sắc và cỡ chữ lấy từ `docs/design-system.md`.

## 2. Phân tích và thiết kế

### 2.1 Yêu cầu chức năng

**Thanh toán (`/thanh-toan/[id]`)**
- Chỉ chủ lượt đặt xem được; chưa đăng nhập chuyển sang `/dang-nhap?next=…`, người khác hoặc id không tồn tại → trang không tìm thấy.
- Hiển thị thông tin đặt sân (sân, mã đặt, ngày, giờ, trạng thái, thanh toán, ghi chú, tổng tiền) ở cột trái; cột phải chọn 1 trong 2 phương thức:
  - **Trả tại sân:** giữ `ON_SITE`, `UNPAID`, báo "Đặt sân thành công, vui lòng thanh toán tại quầy."
  - **Chuyển khoản QR (giả lập):** mã QR tự vẽ bằng SVG (không gọi ngân hàng thật), số tiền, nội dung chuyển khoản `CLP <6 ký tự cuối mã đặt>`, đồng hồ đếm ngược 10 phút; nút "Tôi đã thanh toán" chờ ~1,5 giây rồi cập nhật `BANK_TRANSFER` + `PAID` + `paidAt` + `CONFIRMED`. Ghi chú lượt đặt chứa "loi" → giả lập thất bại để demo. Hết 10 phút → báo hết hạn, cho tạo mã mới.
  - Lượt đặt đã `PAID` hoặc `CANCELLED` (hoặc `COMPLETED`) không cho thanh toán lại.

**Lịch sử đặt (`/lich-su`)**
- Chỉ hiện lượt đặt của chính khách, mới nhất trước; lọc Tất cả / Sắp tới / Đã hoàn thành / Đã hủy qua query string; phân trang 10 dòng/trang.
- Cột: Mã đặt, Sân, Ngày, Giờ, Tổng tiền, Trạng thái, Thanh toán (badge), Thao tác: **Thanh toán** (khi còn nợ và chưa hủy), **Xem**, **Hủy đặt** (khi `PENDING`/`CONFIRMED` và còn hơn 2 giờ tới giờ chơi; có hộp thoại xác nhận, cảnh báo hoàn tiền tại quầy nếu đã trả).
- Có trạng thái rỗng khi chưa có lượt đặt và khi bộ lọc không khớp.

### 2.2 Thiết kế giao diện

Đặc tả chi tiết (bố cục, wireframe, màu, trạng thái, luồng người dùng) nằm ở `docs/thiet-ke/thanh-toan-lich-su.md`. Thay vì vẽ trên Figma, N.Trường thiết kế mới hoàn toàn bằng code Tailwind theo token của nhóm, nhờ đó giao diện trong tài liệu và giao diện chạy thật là một.

### 2.3 Thiết kế cơ sở dữ liệu

Chỉ sửa đúng phần thanh toán trong `prisma/schema.prisma`:

```prisma
enum PaymentMethod {
  ON_SITE
  BANK_TRANSFER
}

model Booking {
  // ... các cột cũ giữ nguyên, paymentMethod vẫn mặc định ON_SITE
  paidAt DateTime?
}
```

Migration `prisma/migrations/20261221163155_add_bank_transfer/migration.sql` gồm `ALTER TYPE "PaymentMethod" ADD VALUE 'BANK_TRANSFER'` và `ALTER TABLE "Booking" ADD COLUMN "paidAt" TIMESTAMP(3)`. Mặc định `ON_SITE` và `paymentStatus = UNPAID` không đổi, nên luồng đặt sân hiện có không bị ảnh hưởng.

### 2.4 Thiết kế Server Action và kiểm soát truy cập

```mermaid
sequenceDiagram
  actor KH as Khách
  participant UI as PaymentPanel (client)
  participant SA as simulateBankTransfer
  participant DB as PostgreSQL
  KH->>UI: Bấm "Tôi đã thanh toán"
  UI->>SA: useActionState(bookingId)
  SA->>SA: requireUser() + xác thực đầu vào
  SA->>DB: findUnique booking
  SA->>SA: userId === booking.userId? trạng thái còn nợ? trong 10 phút?
  alt hợp lệ
    SA->>SA: chờ 1,5 giây (giả lập ngân hàng)
    SA->>DB: updateMany (BANK_TRANSFER, PAID, paidAt, CONFIRMED)
    SA->>SA: revalidatePath("/thanh-toan/[id]", "/lich-su")
    SA-->>UI: { ok: true } → trang hiện "Thanh toán thành công"
  else sai
    SA-->>UI: { ok: false, message: "Thanh toán thất bại…" }
  end
```

- `chooseOnSite` / `simulateBankTransfer` / `cancelBooking` đều gọi `requireUser()` và kiểm tra `booking.userId === user.id` ở server; giao diện chỉ ẩn nút chứ không thay thế kiểm tra.
- Cập nhật bằng `updateMany` kèm điều kiện trạng thái hiện tại để tránh ghi đè khi bấm lặp hoặc hai tab cùng thao tác.
- `cancelBooking` chặn hủy nếu đã hủy/hoàn thành hoặc còn ≤ 2 giờ trước giờ bắt đầu; lượt đã PAID vẫn hủy được nhưng thông báo sẽ hoàn tiền tại quầy (nghiệp vụ không có cổng hoàn tiền thật).
- Mọi truy vấn đi qua `prisma` dùng chung trong `src/lib/prisma.ts`.

## 3. Triển khai

### 3.1 Nhánh `feature/payment`

| Nhóm file | Nội dung chính |
| --- | --- |
| `prisma/schema.prisma`, `prisma/migrations/20261221163155_add_bank_transfer/` | Enum `BANK_TRANSFER`, cột `paidAt` |
| `src/lib/format.ts` | `formatVnd` (`320.000đ`), `formatDateVN`, `formatTimeVN`, `formatTimeRange` theo múi giờ `Asia/Ho_Chi_Minh` |
| `src/lib/payment.ts` | Hằng số (cửa sổ QR 10 phút, mốc hủy 2 giờ, 10 dòng/trang), nhãn/badge theo design system, `shortBookingCode`, `transferContent`, `isAwaitingPayment`, `canPay`, `canCancel`, `shouldSimulateFailure`, `isQrWithinWindow`, `formatCountdown`, lọc và phân trang lịch sử (`parseHistoryFilter`, `matchesHistoryFilter`, `paginate`, `historyHref`) |
| `src/app/actions/payment.ts` | 3 Server Action kèm kiểu kết quả `{ ok, message }` |
| `src/app/thanh-toan/[id]/page.tsx`, `not-found.tsx` | Trang thanh toán: `BookingSummaryCard`, `PaymentPanel`, `PaidNotice`, `CancelledNotice`, `CompletedNotice`, skeleton |
| `src/components/payment/**` | `payment-panel.tsx` (chọn phương thức, QR SVG tự vẽ, đồng hồ đếm ngược, nút xác nhận, thử lại khi lỗi/hết hạn), `cancel-booking-button.tsx` (modal hủy), các thành phần badge/nút dùng chung |
| `src/app/lich-su/page.tsx` | Chip lọc, bảng, phân trang, trạng thái rỗng, skeleton |
| File chung sửa tối thiểu | `src/components/site-header.tsx`, `src/components/nav-links.tsx`, `src/components/user-menu.tsx`, `src/app/layout.tsx`: header theo design system, thêm link "Lịch sử đặt", nền trang `bg-slate-50`, bọc `NavLinks` trong `<Suspense>` |

Một số điểm kỹ thuật đáng chú ý khi làm với Next.js 16:

- `params` và `searchParams` là Promise; phần đọc CSDL/cookie/searchParams đặt trong component con bọc `<Suspense>` để build tĩnh được (Partial Prerendering).
- `usePathname()` trong client component cũng phải nằm trong `<Suspense>`, nếu không build báo lỗi `CLIENT_HOOK_DYNAMIC`.
- Khi Server Action thành công gọi `revalidatePath`, cây RSC được làm mới ngay; vì vậy thông báo "Thanh toán thành công" được đưa vào trạng thái server (`PaidNotice`) thay vì hộp xanh phía client — sau khi xác nhận QR thành công, trang tự chuyển sang thẻ `PAID` khóa thanh toán lại.
- Nút "Hủy đặt" luôn được giữ trong cây component để modal không biến mất khi bảng được revalidate.

### 3.2 Nhánh `feature/ci`

- `vitest.config.mts`: môi trường `node`, alias `@` → `src`, gom `src/**/*.test.ts`.
- `package.json`: thêm `"test": "vitest run"`, devDependency `vitest` và nâng `@types/node` lên `^22` cho khớp Node 22/Vitest 5.
- `src/lib/booking.test.ts` (14 test): `calcPrice` — giá thường, giờ vàng, vắt qua 2 khung giá (16–18h, 15–19h), ưu tiên giá theo thứ, khung giờ không có giá/sân đóng cửa, kết thúc không sau bắt đầu, quy đổi múi giờ Việt Nam; `isOverlap` — trùng, lồng nhau, trùng khít, chạm mép không trùng, rời nhau.
- `src/lib/auth-validation.test.ts` (13 test): `normalizePhone`, `validateRegister`, `safeNextPath` (chặn open redirect).
- `src/lib/booking.ts`: do nhánh `feature/booking` của K.Nam chưa gộp vào `develop`, bản hàm thuần tối thiểu (`calcPrice`, `isOverlap`) được viết theo đúng đặc tả `docs/prompts/k-nam.md` để CI có thể import và test. Khi gộp `feature/booking`, giữ một bản duy nhất và đối chiếu chữ ký `calcPrice` (hiện trả `{ ok: true, totalPrice } | { ok: false, error }`).
- `.github/workflows/ci.yml`: chạy trên `push`/`pull_request` vào `develop`, `main`; `concurrency` hủy lần chạy cũ; Node 22 cache npm; các bước `npm ci → npm run lint → npm run typecheck → npm test → npm run build`; biến môi trường giả (`DATABASE_URL`, `SESSION_SECRET`) để build không cần CSDL vì mọi truy vấn nằm sau `<Suspense>`.
- `package.json`: script `typecheck` đổi thành `next typegen && tsc --noEmit` — Next.js 16 sinh kiểu route (`LayoutProps`, kiểu `params`…) vào `.next/types`; trên máy sạch (CI) chưa có thư mục này nên `tsc` báo `TS2304: Cannot find name 'LayoutProps'`. Lỗi được phát hiện ở lần chạy workflow đầu tiên trên GitHub và đã sửa bằng bước `next typegen` trước khi kiểm tra kiểu.
- `README.md`: badge CI và dòng mô tả lệnh `npm test`.
- `docs/ci-cd.md`: hướng dẫn pipeline, chạy thử trên máy, cách bật Branch protection cho `develop` (bắt buộc PR + check `Lint, typecheck, test & build`).

### 3.3 Nhánh `feature/cd`

- Job `docker` (`needs: build`, chỉ khi `push` lên `main`): đăng nhập Docker Hub bằng `DOCKERHUB_USERNAME`/`DOCKERHUB_TOKEN`, `docker/build-push-action@v6` build stage `runner`, đẩy `<user>/badminton-booking:latest` và `<user>/badminton-booking:<sha 7 ký tự>`, cache Buildx qua GitHub Actions cache.
- Job `deploy` (`needs: docker`, chỉ khi `push` lên `main`): cài Vercel CLI, `vercel pull --environment=production`, `vercel build --prod`, `vercel deploy --prebuilt --prod` với `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` (Tr.Huyền tạo project và cung cấp các giá trị).
- `Dockerfile`: stage `builder` nhận `ARG` biến môi trường giả (mặc định trùng CI) để build image không phụ thuộc file `.env`; stage `runner` không chứa biến, khi chạy phải truyền `-e DATABASE_URL -e SESSION_SECRET`.
- Không có token nào nằm trong file; hướng dẫn thêm secrets và kịch bản minh chứng "pipeline bắt lỗi" (commit cố ý làm hỏng một test → CI đỏ → chụp log → revert → CI xanh) được ghi trong `docs/ci-cd.md`, kèm mẫu mô tả PR.

## 4. Kiểm thử

### 4.1 Kiểm thử tự động (Vitest)

`npm test` chạy 2 tệp, **27/27 test đạt**: `booking.test.ts` (14) và `auth-validation.test.ts` (13). Các test viết thuần theo đặc tả (giờ Việt Nam), không phụ thuộc múi giờ máy chạy và không cần CSDL.

### 4.2 Kiểm thử thủ công / end-to-end

Đã chạy bản production (`next start`) với PostgreSQL thật và điều khiển trình duyệt bằng Playwright trên dữ liệu thử (12 lượt đặt đủ trạng thái, 2 tài khoản khách):

| Kịch bản | Kết quả |
| --- | --- |
| Chưa đăng nhập vào `/lich-su`, `/thanh-toan/[id]` | Chuyển tới `/dang-nhap?next=…`, sau đăng nhập quay lại đúng trang |
| Khách B vào booking của khách A; booking không tồn tại | Hiện trang "Không tìm thấy lượt đặt" |
| Lịch sử: phân trang 10/trang với 12 booking; đổi trang giữ bộ lọc | Đúng số dòng, trang 2 còn 2 dòng |
| Lọc Tất cả / Sắp tới / Đã hoàn thành / Đã hủy | Đúng số lượng từng nhóm; bộ lọc rỗng có thông báo + link "Xem tất cả lượt đặt" |
| Khách chưa có booking | Trạng thái rỗng "Bạn chưa đặt sân nào" + nút "Đặt sân ngay" |
| Cột Thao tác theo từng trạng thái | Chỉ hiện nút hợp lệ (Thanh toán khi còn nợ chưa hủy; Hủy đặt khi còn > 2 giờ; Xem với lượt đã khóa) |
| Trả tại sân | Báo "Đặt sân thành công, vui lòng thanh toán tại quầy." + nút xem lịch sử |
| Chuyển khoản QR thành công | Sau ~1,5 giây chuyển sang thẻ "Thanh toán thành công", khóa thanh toán lại, lịch sử cập nhật `BANK_TRANSFER`/`PAID` |
| QR thất bại (ghi chú chứa "loi") | Hộp đỏ "Thanh toán thất bại. Vui lòng thử lại." + nút "Thử lại" |
| QR hết hạn sau 10 phút | Báo "Mã QR đã hết hạn sau 10 phút" + nút "Tạo mã QR mới" đặt lại đồng hồ |
| Hủy lượt đã thanh toán | Modal cảnh báo hoàn tiền tại quầy; sau xác nhận dòng đổi "Đã hủy", trang thanh toán chuyển thông báo hủy kèm ghi chú hoàn tiền |
| Hủy lượt chưa thanh toán | Thành công, không có câu hoàn tiền |
| Mobile 390px | Không tràn ngang ở `/lich-su` và `/thanh-toan/[id]` |

Toàn bộ ảnh chụp từng bước đã được kiểm tra để đối chiếu với đặc tả thiết kế.

### 4.3 Kết quả chạy local trước khi commit

Trên cả 3 nhánh, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` đều đạt; build chạy được với biến môi trường giả và không có PostgreSQL (giống môi trường CI).

## 5. CI/CD

Xem chi tiết ở [docs/ci-cd.md](../ci-cd.md): sơ đồ pipeline, vai trò từng bước, nơi thêm secrets (Settings → Secrets and variables → Actions), hướng dẫn Branch protection cho `develop` và kịch bản minh chứng CI đỏ → sửa → CI xanh. Tóm tắt luồng:

```mermaid
flowchart LR
  P[PR / push develop] --> B["build: lint → typecheck → test → build"]
  M[push main] --> B --> D[docker: push latest + sha] --> V[deploy: Vercel production]
```

## 6. Hạn chế và hướng phát triển

- Thanh toán chỉ là giả lập: QR tự vẽ, không kết nối ngân hàng/cổng thanh toán thật; "hoàn tiền" chỉ là thông báo tại quầy. Hướng phát triển: tích hợp cổng thanh toán, webhook xác nhận giao dịch, trạng thái hoàn tiền trong CSDL.
- `src/lib/booking.ts` trên nhánh `feature/ci` là bản tạm để test chạy được; cần đối chiếu và gộp một bản duy nhất với nhánh `feature/booking` của K.Nam.
- Khu vực quản trị (`/admin`) hiện chưa có màn hình xác nhận/hoàn tất lượt đặt hay thu tiền mặt; khi có, cần cập nhật `paymentStatus = PAID`, `paidAt` tương ứng.
- Thông báo/nhắc lịch (n8n) và thư điện tử chưa làm; pipeline CD cần secrets thật của Docker Hub và Vercel mới chạy được trên `main`.

## 7. Kết luận

Phần việc của N.Trường đã hoàn thành đầy đủ: đặc tả và dựng giao diện 2 màn hình Thanh toán, Lịch sử đặt sân; triển khai thanh toán giả lập (trả tại sân và QR 10 phút, có kịch bản thành công/thất bại/hết hạn/hủy) cùng lịch sử đặt có lọc, phân trang, hủy đặt; viết 27 test tự động và workflow CI báo cáo rõ ràng; bổ sung job Docker và Vercel CLI cho nhánh `main`.

## 8. Tài liệu tham khảo

- `docs/design-system.md` — token màu, chữ, component dùng chung.
- `docs/thiet-ke/thanh-toan-lich-su.md` — đặc tả UI 2 màn hình.
- `docs/ci-cd.md` — pipeline CI/CD và hướng dẫn vận hành.
- `docs/prompts/n-truong.md` — yêu cầu chi tiết từng ngày.
- Tài liệu Next.js 16 trong `node_modules/next/dist/docs/` (đọc khi triển khai để nắm API mới: `params` là Promise, `cacheComponents`, `<Suspense>` cho dữ liệu động).
