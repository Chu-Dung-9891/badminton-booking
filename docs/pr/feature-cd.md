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

1. **Lần chạy đỏ** — commit cố ý làm hỏng test `src/lib/booking.test.ts` (đổi kỳ vọng `160_000` → `999_000`):
   - Link Actions: `<dán link>`
   - Ảnh chụp log bước **Chạy test**: `<đính ảnh>` (thấy `FAIL src/lib/booking.test.ts` và `expected ... to deeply equal`)
2. **Lần chạy xanh** — commit `git revert` khôi phục test:
   - Link Actions: `<dán link>`
   - Ảnh chụp tab Actions xanh + log `Tests 27 passed`: `<đính ảnh>`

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
