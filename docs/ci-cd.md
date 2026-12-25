# CI/CD — GitHub Actions

Tài liệu mô tả pipeline CI (và CD ở phần dưới) của repo `badminton-booking`.

## 1. CI (`feature/ci`)

### Kích hoạt

Workflow `.github/workflows/ci.yml` chạy khi:

- `push` vào nhánh `develop` hoặc `main`
- `pull_request` vào nhánh `develop` hoặc `main`

Mỗi lần push mới lên cùng nhánh, lần chạy cũ đang dở sẽ bị hủy (`concurrency`) để tiết kiệm thời gian.

### Các bước

```mermaid
flowchart LR
  A[Checkout mã nguồn] --> B[Node.js 22 + cache npm]
  B --> C[npm ci]
  C --> D[npm run lint]
  D --> E[npm run typecheck]
  E --> F["npm test<br/>(Vitest)"]
  F --> G[npm run build]
```

| Bước | Lệnh | Ý nghĩa |
| --- | --- | --- |
| Cài thư viện | `npm ci` | Cài đúng phiên bản trong `package-lock.json`; `postinstall` tự chạy `prisma generate` |
| Lint | `npm run lint` | ESLint (cấu hình Next.js) |
| Typecheck | `npm run typecheck` | `next typegen` (sinh kiểu route như `LayoutProps` vào `.next/types`) rồi `tsc --noEmit` |
| Test | `npm test` | Vitest chạy toàn bộ `src/**/*.test.ts` |
| Build | `npm run build` | Build production Next.js |

### Biến môi trường giả

Build không cần CSDL thật vì các trang đọc CSDL (`/admin`, `/lich-su`, `/thanh-toan/[id]`…) đều đặt phần truy vấn trong `<Suspense>` (dự án bật `cacheComponents`): lúc build Next.js chỉ tạo vỏ tĩnh, không gọi Prisma. Vì vậy workflow đặt:

```yaml
env:
  DATABASE_URL: postgresql://ci:ci@localhost:5432/ci
  SESSION_SECRET: ci-secret-key-for-github-actions-0123456789abcdef
  NEXT_TELEMETRY_DISABLED: "1"
```

Nếu sau này có trang gọi CSDL ngay lúc build (không nằm trong `<Suspense>`), thêm service PostgreSQL vào job và chạy `npm run db:deploy` trước bước build:

```yaml
services:
  postgres:
    image: postgres:17
    env:
      POSTGRES_USER: ci
      POSTGRES_PASSWORD: ci
      POSTGRES_DB: ci
    ports:
      - 5432:5432
    options: >-
      --health-cmd pg_isready --health-interval 10s --health-timeout 5s --health-retries 5
```

### Chạy thử trên máy

```bash
npm ci
npm run lint
npm run typecheck
npm test
DATABASE_URL=postgresql://ci:ci@localhost:5432/ci \
  SESSION_SECRET=ci-secret-key-for-github-actions-0123456789abcdef \
  npm run build
```

### Test đã thêm

- `src/lib/booking.test.ts` — `calcPrice` (giá thường, giờ vàng, vắt qua 2 khung giá, ưu tiên giá theo thứ, khung giờ không có giá / sân đóng cửa, múi giờ Việt Nam) và `isOverlap` (trùng, chạm mép không trùng, không trùng).
- `src/lib/auth-validation.test.ts` — `normalizePhone`, `validateRegister`, `safeNextPath`.

> Ghi chú: ở thời điểm viết test, nhánh `feature/booking` của K.Nam chưa được gộp vào `develop` nên `src/lib/booking.ts` được bổ sung bản hàm thuần tối thiểu theo đúng đặc tả trong `docs/prompts/k-nam.md` (`calcPrice`, `isOverlap`) để CI có thể import và chạy test. Khi gộp `feature/booking`, giữ một bản duy nhất và đối chiếu lại chữ ký hàm `calcPrice` (hiện trả về `{ ok: true, totalPrice } | { ok: false, error }`).

### Bật Branch protection cho `develop`

Vào GitHub repo → **Settings → Branches → Add branch protection rule** (hoặc Rulesets):

1. Branch name pattern: `develop`
2. Bật **Require a pull request before merging** (nên bật thêm ít nhất 1 review).
3. Bật **Require status checks to pass before merging** → chọn check `Lint, typecheck, test & build` của workflow `CI` (check chỉ xuất hiện sau khi workflow chạy ít nhất một lần).
4. Bật **Require branches to be up to date before merging**.
5. (Khuyến nghị) Bật **Do not allow bypassing the above settings** để mọi người đều phải qua PR + CI.

Như vậy không ai push thẳng vào `develop`/`main` được và mọi PR phải xanh CI mới merge được.

### Mô tả PR `feature/ci → develop`

- Thêm Vitest + script `npm test`; cấu hình `vitest.config.mts` (alias `@` → `src`).
- Test cho `src/lib/booking.ts` (`calcPrice`, `isOverlap`) và `src/lib/auth-validation.ts`.
- Bổ sung `src/lib/booking.ts` bản hàm thuần theo đặc tả K.Nam (chờ gộp `feature/booking` để đối chiếu).
- Thêm `.github/workflows/ci.yml` (lint → typecheck → test → build, Node 22, cache npm, env giả, không cần CSDL).
- Thêm badge CI vào đầu `README.md`; nâng `@types/node` lên `^22` cho khớp Node 22 và yêu cầu của Vitest 5.
- Sau khi PR được gộp: chụp màn hình tab Actions xanh và bật Branch protection cho `develop` như mục trên.

## 2. CD (`feature/cd`)

Nhánh `feature/cd` được tách từ `feature/ci` (cần `ci.yml` của CI), nên khi mở PR hãy gộp `feature/ci` trước hoặc review chung theo thứ tự `feature/ci → feature/cd → develop`. Phần CD được thêm ngay vào `.github/workflows/ci.yml` dưới dạng 2 job nối tiếp job `build`.

### Sơ đồ pipeline đầy đủ

```mermaid
flowchart LR
  subgraph PR / push develop
    A[build: lint → typecheck → test → build]
  end
  subgraph push main
    B[build] --> C[docker: build stage runner & push Docker Hub]
    C --> D[deploy: Vercel CLI production]
  end
```

| Job | Chạy khi | Việc làm |
| --- | --- | --- |
| `build` | mọi `push`/`pull_request` vào `develop`, `main` | Lint, typecheck, test, build (như mục 1) |
| `docker` | chỉ `push` lên `main`, sau `build` | Đăng nhập Docker Hub, build stage `runner` của `Dockerfile`, push 2 tag: `latest` và mã commit ngắn 7 ký tự (`<user>/badminton-booking:<sha>`) |
| `deploy` | chỉ `push` lên `main`, sau `docker` | `vercel pull` → `vercel build --prod` → `vercel deploy --prebuilt --prod` |

Lý do chỉ chạy trên `main`: `develop` là nhánh tích hợp, mỗi PR đều chạy CI nhưng chưa phát hành; image `latest` và bản production trên Vercel chỉ được cập nhật khi code đã được gộp vào `main`. Trên PR vào `develop`, 2 job `docker`/`deploy` bị bỏ qua (`if`), nên không cần secrets để CI xanh.

### Secrets cần thêm

Vào GitHub repo → **Settings → Secrets and variables → Actions → New repository secret** (mục **Secrets**, không phải Variables). Không ghi token vào bất kỳ file nào trong repo.

| Secret | Ai cung cấp | Lấy ở đâu |
| --- | --- | --- |
| `DOCKERHUB_USERNAME` | N.Trường | Tên đăng nhập Docker Hub |
| `DOCKERHUB_TOKEN` | N.Trường | Docker Hub → Account settings → Personal access tokens → Generate new token (quyền Read & Write) |
| `VERCEL_TOKEN` | Tr.Huyền | Vercel → Account settings → Tokens → Create |
| `VERCEL_ORG_ID` | Tr.Huyền | Chạy `vercel link` trong máy rồi xem `.vercel/project.json` (hoặc Vercel → Team/Project Settings) |
| `VERCEL_PROJECT_ID` | Tr.Huyền | Như trên (cùng file `.vercel/project.json`) |

Ghi chú build Docker: stage `builder` trong `Dockerfile` nhận `ARG DATABASE_URL` và `ARG SESSION_SECRET` giả (giá trị mặc định trùng với biến giả của CI) vì lúc build Next.js không gọi CSDL; image `runner` không chứa 2 biến này, khi chạy thật phải truyền `-e DATABASE_URL=... -e SESSION_SECRET=...` như hướng dẫn trong README. Với Vercel, biến môi trường thật đặt trong Project Settings → Environment Variables (do Tr.Huyền cấu hình), `vercel pull` sẽ kéo về cho bước build.

### Minh chứng "pipeline bắt lỗi"

Sau khi đã mở PR và CI chạy xanh bình thường, tạo 1 commit cố ý sai để thấy CI đỏ rồi sửa lại:

```bash
# 1) Cố ý làm hỏng test: sửa tạm kết quả mong đợi trong src/lib/booking.test.ts
#    ví dụ đổi 160_000 thành 999_000 ở test "tính giá thường trong khung 05:00–17:00"
git add src/lib/booking.test.ts
git commit -m "test: cố ý làm hỏng test để minh chứng CI bắt lỗi"
git push origin feature/cd
```

Mở tab **Actions** của repo → vào lần chạy mới nhất → job `Lint, typecheck, test & build` đỏ ở bước **Chạy test** → chụp màn hình log lỗi (đoạn `FAIL src/lib/booking.test.ts` và dòng `expected ... to deeply equal`).

```bash
# 2) Sửa lại kết quả đúng
git revert --no-edit HEAD
git push origin feature/cd
```

Tab **Actions** → lần chạy mới xanh hết các bước → chụp màn hình tab Actions xanh (và/hoặc log bước `Chạy test` hiện `Test Files 2 passed`, `Tests 27 passed`).

Ghi 2 lần chạy này vào mô tả PR (mẫu ở dưới). Lưu ý: commit cố ý làm hỏng chỉ đẩy lên nhánh `feature/cd` (PR), không đẩy vào `develop`/`main`.

### Mô tả PR `feature/cd → develop`

- `Dockerfile`: thêm `ARG`/`ENV` biến giả cho stage `builder` để build trong Docker không phụ thuộc `.env` (stage `runner` giữ nguyên, không chứa biến).
- `.github/workflows/ci.yml`: thêm job `docker` (chạy sau `build`, chỉ push `main`; đăng nhập Docker Hub bằng `DOCKERHUB_USERNAME`/`DOCKERHUB_TOKEN`; build stage `runner` bằng `docker/build-push-action@v6`; push tag `latest` và mã commit ngắn 7 ký tự; cache Buildx qua GHA) và job `deploy` (chạy sau `docker`, chỉ trên `main`; dùng Vercel CLI với `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`).
- `docs/ci-cd.md`: bổ sung mục CD — sơ đồ pipeline, bảng secrets và chỗ thêm secrets trong GitHub (Settings → Secrets and variables → Actions), hướng dẫn tạo 2 lần chạy minh chứng pipeline bắt lỗi.
- Không ghi token vào file; mọi token chỉ nằm trong GitHub Secrets.

**Minh chứng pipeline bắt lỗi**

1. Lần chạy đỏ (cố ý làm hỏng test): `<dán link Actions + ảnh chụp log lỗi bước Chạy test>`
2. Lần chạy xanh sau khi sửa: `<dán link Actions + ảnh chụp tab Actions xanh>`
