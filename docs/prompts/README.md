# Prompt cho từng thành viên

Mỗi người mở file của mình, copy từng khối code dán vào Antigravity (code) hoặc Figma AI (thiết kế).
Tất cả prompt đều bắt AI theo [docs/design-system.md](../design-system.md), nên giao diện cả nhóm cùng màu, cùng font, cùng kiểu nút/bảng/badge.

| Thành viên | File | Nhánh chính |
| --- | --- | --- |
| Q.Phước | [q-phuoc.md](q-phuoc.md) | `feature/court-management` |
| K.Nam | [k-nam.md](k-nam.md) | `feature/booking` |
| N.Trường | [n-truong.md](n-truong.md) | `feature/payment` |
| Tr.Huyền | [tr-huyen.md](tr-huyen.md) | `feature/admin-dashboard` |

Chia file để không đụng nhau: mỗi người chỉ sửa thư mục của mình (ghi trong prompt). Chỉ N.Trường được sửa `prisma/schema.prisma`. Khung admin (`src/app/admin/layout.tsx`) do Tr.Huyền làm, nên Huyền đẩy PR khung admin sớm.

Trước khi cả nhóm bắt đầu: gộp nhánh đăng nhập vào `main`, rồi tạo nhánh `develop` từ `main`.
