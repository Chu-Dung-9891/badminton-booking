# Prompt theo từng bước cho từng thành viên

Mỗi người mở file của mình và làm lần lượt **Bước 1, 2, 3...** Mỗi khối code là một lần dán vào AI (Figma AI hoặc Antigravity). Làm xong, tự thử trên trình duyệt, thấy ổn mới dán bước tiếp.

| Thành viên | File | Nhánh |
| --- | --- | --- |
| Q.Phước | [q-phuoc.md](q-phuoc.md) | `feature/court-management`, `feature/docker-hub` |
| K.Nam | [k-nam.md](k-nam.md) | `feature/booking`, `feature/n8n-notify` |
| N.Trường | [n-truong.md](n-truong.md) | `feature/payment`, `feature/ci`, `feature/cd` |
| Tr.Huyền | [tr-huyen.md](tr-huyen.md) | `feature/admin-dashboard`, `feature/admin-pages`, `feature/vercel` |

- Luật chung cho AI nằm ở [quy-tac-chung.md](quy-tac-chung.md). Bước nào cũng bảo AI đọc lại file này, nên mở chat mới vẫn đúng luật.
- Màu, font, component, và cách làm bản mobile nằm ở [docs/design-system.md](../design-system.md).
- Bản mobile: màn của ai thì người đó tự thiết kế (bước Figma đầu tiên) và tự code responsive. Header khách và khung admin trên mobile do Tr.Huyền làm.
- Mỗi người chỉ sửa file của mình. Chỉ N.Trường được sửa `prisma/schema.prisma`.
- Mọi PR mở vào `develop`. Khi nhóm báo có PR vừa gộp, dùng bước cuối "Cập nhật khi develop có code mới".
