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
