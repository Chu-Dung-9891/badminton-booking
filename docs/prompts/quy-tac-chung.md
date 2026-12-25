# Quy tắc chung khi code (AI đọc file này trước mỗi bước)

File này dành cho AI (Antigravity, v.v.). Mỗi prompt theo bước trong docs/prompts/ đều bảo AI đọc lại file này, nên mở chat mới vẫn không quên luật.

1. **Git**: chỉ làm trên nhánh feature của mình (tạo từ `develop`). Commit nhỏ, message tiếng Việt. Push nhánh của mình rồi mở Pull Request vào `develop`. Không push thẳng vào `develop`/`main`, không `git push --force`, không rebase nhánh đã push.
2. **Giao diện**: đúng `docs/design-system.md`, kể cả mục "Mobile". Chỉ dùng class Tailwind có trong file đó (green, slate, amber, red, blue). Không dùng emerald/zinc/gray, không tự thêm màu hex, font, thư viện UI (shadcn, MUI...) hay thư viện biểu đồ.
3. **Ngôn ngữ**: chữ hiển thị, thông báo lỗi, comment, message commit bằng tiếng Việt. Tiền dạng `320.000đ`, giờ theo `Asia/Ho_Chi_Minh`.
4. **CSDL**: chỉ dùng `prisma` từ `src/lib/prisma.ts`, kiểu từ `@/generated/prisma/client`. Chỉ N.Trường được sửa `prisma/schema.prisma`; người khác cần thêm cột thì báo nhóm trước.
5. **Đăng nhập**: dùng `getCurrentUser` / `requireUser` / `requireAdmin` trong `src/lib/dal.ts`. Component gọi các hàm này (hoặc đọc cookies, searchParams) phải nằm trong `<Suspense>` vì dự án bật `cacheComponents`. Mỗi Server Action tự gọi `requireUser`/`requireAdmin` và tự kiểm tra dữ liệu ở server.
6. **Phạm vi**: chỉ tạo/sửa file thuộc phần của mình (ghi trong file prompt của người đó). Bắt buộc sửa file chung thì sửa tối thiểu và ghi rõ trong mô tả PR.
7. **Next.js 16** khác nhiều so với bản AI đã học: không chắc API nào thì đọc `node_modules/next/dist/docs/` thay vì đoán.
8. **Kiểm tra**: trước mỗi commit chạy `npm run lint && npm run typecheck && npm run build`, phải qua hết. Thử bằng `npm run dev`; dữ liệu mẫu `npm run db:seed` (chủ sân `0900000000` / `admin123`).
9. **Cách làm**: mỗi lần chỉ làm đúng bước được giao. Xong thì dừng, liệt kê file đã đổi, cách thử trên trình duyệt (cả khổ desktop và điện thoại), rồi chờ người dùng bảo làm bước tiếp. Gặp lỗi thì giải thích trước khi sửa. Không xoá thay đổi chưa commit khi chưa hỏi.
