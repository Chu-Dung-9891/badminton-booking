# Mô tả PR `feature/ci → develop`

**Tiêu đề:** ci: thêm Vitest, test cho booking/auth-validation và workflow GitHub Actions (lint, typecheck, test, build)

> Lưu ý thứ tự gộp: nhánh này tạo từ `develop`; `feature/cd` được tách tiếp từ nhánh này nên hãy gộp `feature/ci` trước rồi mới gộp `feature/cd` (hoặc review cả hai theo thứ tự).

## Tóm tắt

- Thêm **Vitest 5** (`devDependency`), script `"test": "vitest run"`, cấu hình `vitest.config.mts` (môi trường `node`, alias `@` → `src`, gom `src/**/*.test.ts`).
- Nâng `@types/node` từ `^20` lên `^22` cho khớp Node 22 trên CI và yêu cầu peer của Vitest 5.
- Test tự động (27 test, không cần CSDL, không phụ thuộc múi giờ máy chạy):
  - `src/lib/booking.test.ts` (14 test): `calcPrice` — giá thường, giờ vàng, vắt qua 2 khung giá, ưu tiên khung giá theo thứ, khung giờ không có giá (sân đóng cửa), kết thúc ≤ bắt đầu, quy đổi theo giờ Việt Nam; `isOverlap` — trùng, lồng nhau, trùng khít, chạm mép không trùng, rời nhau.
  - `src/lib/auth-validation.test.ts` (13 test): `normalizePhone`, `validateRegister`, `safeNextPath` (chống open redirect).
- Thêm `.github/workflows/ci.yml`:
  - Kích hoạt khi `push` và `pull_request` vào `develop`, `main`; `concurrency` hủy lần chạy cũ trên cùng nhánh.
  - `ubuntu-latest`, Node 22 có cache npm, `timeout-minutes: 15`.
  - Các bước: `npm ci` → `npm run lint` → `npm run typecheck` (`next typegen && tsc --noEmit`) → `npm test` → `npm run build`.
  - Biến môi trường giả `DATABASE_URL=postgresql://ci:ci@localhost:5432/ci`, `SESSION_SECRET` dài 32+ ký tự: build không cần PostgreSQL vì các trang đọc CSDL đều nằm trong `<Suspense>` (Partial Prerendering).
- `README.md`: thêm badge CI đầu trang và dòng `npm test` trong bảng lệnh.
- `docs/ci-cd.md`: mô tả pipeline, cách chạy thử trên máy, hướng dẫn bật Branch protection cho `develop` (bắt buộc PR + check `Lint, typecheck, test & build`).

## ⚠️ Lưu ý file tạm `src/lib/booking.ts`

Ở thời điểm mở PR, nhánh `feature/booking` của K.Nam chưa được gộp vào `develop`, nên PR này bổ sung **bản hàm thuần tối thiểu** `src/lib/booking.ts` (`calcPrice`, `isOverlap`) theo đúng đặc tả trong `docs/prompts/k-nam.md` để CI import và chạy test được. Chữ ký hiện tại: `calcPrice(priceRules, startTime, endTime)` trả `{ ok: true, totalPrice } | { ok: false, error }`. Khi gộp `feature/booking`, cần giữ **một bản duy nhất** (ưu tiên bản của K.Nam) và đối chiếu lại chữ ký/kết quả trả về với `booking.test.ts`; nếu khác, cập nhật test theo bản chính thức.

## Cách kiểm thử

```bash
npm ci
npm run lint
npm run typecheck
npm test
DATABASE_URL=postgresql://ci:ci@localhost:5432/ci \
  SESSION_SECRET=ci-secret-key-for-github-actions-0123456789abcdef \
  npm run build
```

Kết quả local: lint/typecheck sạch, Vitest 2 tệp / 27 test đạt, build production thành công (route `/`, `/_not-found`, `/admin`, `/api/health`, `/dang-ky`, `/dang-nhap`).

## Việc làm sau khi PR được gộp

1. Vào tab **Actions** kiểm tra workflow `CI` chạy xanh cho commit trên `develop` → chụp màn hình lần chạy thành công.
2. Bật **Branch protection** cho `develop`: Settings → Branches → Add branch protection rule → pattern `develop` → Require a pull request before merging → Require status checks to pass → chọn `Lint, typecheck, test & build` → Require branches to be up to date → (khuyến nghị) Do not allow bypassing.
