# Mô tả PR `feature/cd → develop`

**Tiêu đề:** ci(cd): thêm job build/push Docker Hub và deploy Vercel trên nhánh `main`

> Nhánh này tách từ `feature/ci` (cần `.github/workflows/ci.yml` của CI). Gộp theo thứ tự: `feature/payment` → `feature/ci` → `feature/cd`. Nếu `feature/ci` đã được gộp trước, PR này có thể đổi base sang `develop` (diff thực chất chỉ còn commit CD).

## Tóm tắt

- **Job `docker`** (`needs: build`, chỉ chạy khi `push` lên `main`):
  - Đăng nhập Docker Hub bằng secrets `DOCKERHUB_USERNAME` và `DOCKERHUB_TOKEN`.
  - Build stage `runner` trong `Dockerfile` bằng `docker/build-push-action@v6`, cache Buildx qua GitHub Actions cache.
  - Push 2 tag: `<DOCKERHUB_USERNAME>/badminton-booking:latest` và `<DOCKERHUB_USERNAME>/badminton-booking:<mã commit ngắn 7 ký tự>`.
- **Job `deploy`** (`needs: docker`, chỉ chạy trên `main`):
  - Cài Vercel CLI, `vercel pull --yes --environment=production`, `vercel build --prod`, `vercel deploy --prebuilt --prod`.
  - Dùng secrets `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` (Tr.Huyền tạo project Vercel và cung cấp).
- **`Dockerfile`**: stage `builder` nhận `ARG DATABASE_URL`/`ARG SESSION_SECRET` (giá trị giả mặc định trùng CI, truyền qua `build-args` của workflow) vì lúc build không có `.env` và không gọi CSDL; stage `runner` giữ nguyên, không chứa biến môi trường — khi chạy image thật phải truyền `-e DATABASE_URL=... -e SESSION_SECRET=...`.
- **`docs/ci-cd.md`**: thêm mục CD — sơ đồ pipeline đầy đủ, bảng secrets, hướng dẫn thêm secrets tại **Settings → Secrets and variables → Actions → New repository secret**, hướng dẫn tạo 2 lần chạy minh chứng "pipeline bắt lỗi" và ghi vào mô tả PR.
- **Không ghi token vào file**: mọi token chỉ nằm trong GitHub Secrets. Trên PR (kể cả PR vào `develop`) hai job `docker`/`deploy` bị bỏ qua nên CI vẫn xanh không cần secrets.

## Secrets cần cấu hình (trước khi chạy trên `main`)

| Secret | Nguồn |
| --- | --- |
| `DOCKERHUB_USERNAME` | Tài khoản Docker Hub của N.Trường |
| `DOCKERHUB_TOKEN` | Docker Hub → Account settings → Personal access tokens (Read & Write) |
| `VERCEL_TOKEN` | Tr.Huyền: Vercel → Account settings → Tokens |
| `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` | Tr.Huyền: chạy `vercel link` rồi lấy trong `.vercel/project.json` |

## Minh chứng "pipeline bắt lỗi" (điền sau khi push)

1. **Lần chạy đỏ** — commit cố ý làm hỏng test `src/lib/booking.test.ts` (đổi kỳ vọng `160_000` → `999_000`, commit `0713cd2`):
   - Link Actions: https://github.com/MeowNgu-1808/badminton-booking/actions/runs/50857182736
   - Job `Lint, typecheck, test & build` đỏ ở bước **Chạy test**: `FAIL src/lib/booking.test.ts > calcPrice > tính giá thường trong khung 05:00–17:00` — `AssertionError: expected { ok: true, totalPrice: 160000 } to deeply equal { ok: true, totalPrice: 999000 }` (`Tests 1 failed | 26 passed (27)`).
2. **Lần chạy xanh** — commit `git revert` khôi phục test (commit `14d44f9`):
   - Link Actions: https://github.com/MeowNgu-1808/badminton-booking/actions/runs/50857388084
   - Toàn bộ các bước xanh, log bước **Chạy test**: `Test Files 2 passed (2)`, `Tests 27 passed (27)`.

> Ghi chú: tài khoản `MeowNgu-1808` hiện chỉ có quyền đọc ở repo gốc `Chu-Dung-9891/badminton-booking` (không push/không tạo nhánh `develop`, không cấu hình được Actions/Secrets/Branch protection) nên 2 lần chạy trên được thực hiện trên fork `MeowNgu-1808/badminton-booking` nhánh `develop` (dùng đúng `.github/workflows/ci.yml` của nhánh này). Khi được cấp quyền ghi và duyệt workflow ở repo gốc, có thể chạy lại kịch bản tương tự trực tiếp trên nhánh PR.

Lệnh thực hiện:

```bash
# 1) Gây lỗi
# sửa tạm kỳ vọng trong src/lib/booking.test.ts
git add src/lib/booking.test.ts
git commit -m "test: cố ý làm hỏng test để minh chứng CI bắt lỗi"
git push origin feature/cd
# 2) Sửa lại
git revert --no-edit HEAD
git push origin feature/cd
```

Lưu ý: commit cố ý hỏng chỉ đẩy lên nhánh PR `feature/cd`, không đẩy vào `develop`/`main`.

## Cách kiểm thử local

- Lint/typecheck/test/build trên nhánh: tất cả đạt (Vitest 27/27, build không cần CSDL).
- Kiểm tra YAML workflow bằng trình soạn thảo/`actionlint` nếu có; không thể chạy `docker build` tại máy không có Docker — sẽ kiểm chứng lần đầu khi push lên `main` (hoặc chạy tay workflow bằng `workflow_dispatch` nếu bổ sung sau).
