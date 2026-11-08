# Báo cáo triển khai: Roadmap Category Groups

Ngày: 2026-11-08

## Đã triển khai

- `roadmap-service`: thêm dữ liệu và API quản lý Category Group; chỉ ADMIN được tạo, sửa, xóa; TEACHER và ADMIN được đọc. Không xóa nhóm còn category đang hoạt động.
- Category lưu `groupId`; API category trả thêm `groupId` và `groupName`, đồng thời xác thực nhóm khi tạo/sửa.
- Category cũ không có nhóm vẫn xuất hiện trong nhóm tổng hợp `Chưa phân nhóm` và có thể được chuyển vào nhóm thật từ trang admin.
- Admin frontend có màn hình hai cột: nhóm bên trái, danh sách category của nhóm được chọn bên phải; thêm/sửa nhóm và category bằng dialog nhỏ.
- Teacher/admin frontend có popover chọn category trong form roadmap, gồm tìm kiếm, accordion theo nhóm, trạng thái tải/lỗi/rỗng và giữ nguyên `roadmapCategoryId` trong dữ liệu form.
- Bổ sung style theo token giao diện hiện có, responsive, hover và focus-visible.
- Cập nhật hướng dẫn tích hợp API tại `roadmap-service/docs/ROADMAP_CATEGORY_CONTROLLER_FRONTEND.md`.

## Kiểm chứng

| Phạm vi | Lệnh | Kết quả |
| --- | --- | --- |
| Backend compile | `roadmap-service: .\\mvnw.cmd -DskipTests compile` | PASS |
| Admin TypeScript | `memap-admin-frontend: .\\node_modules\\.bin\\tsc.cmd --noEmit` | PASS |
| Admin lint trang category | `memap-admin-frontend: npx eslint 'app/(protected)/admin/roadmap-categories/page.tsx' --no-warn-ignored` | PASS |
| Lint toàn admin frontend | `npm.cmd run lint -- --no-warn-ignored` | FAIL do lỗi lint có sẵn ở các file ngoài thay đổi; trang category mới đã được lint riêng và PASS |
| Teacher frontend TypeScript | `npm.cmd run type-check` | FAIL do nhiều lỗi TypeScript ở module không liên quan; lọc đầu ra không thấy lỗi tại `RoadmapCategoryPicker.tsx`, `CreateRoadmapForm.tsx` hoặc `roadmap.dto.ts` |
| OpenSpec strict validation | `openspec validate organize-roadmap-categories --strict` | PASS |
| Diff whitespace | `git diff --check` tại repo gốc và ba submodule | PASS; Git báo chuẩn hóa LF/CRLF cho trang category trên Windows |
| Unit/integration/E2E tests | Không chạy | NOT RUN |
| Kiểm tra giao diện thủ công trên trình duyệt | Không chạy | NOT RUN |

## Hạn chế cần biết

- Chưa xác minh luồng end-to-end với các service đang chạy hoặc môi trường dữ liệu dùng riêng; không chạy migration hay seed.
- API guide được cập nhật, nhưng cần triển khai `roadmap-service` trước khi hai frontend dùng endpoint groups trên môi trường tích hợp.
- Checklist OpenSpec giữ mở các mục có yêu cầu chạy test hoặc xác minh end-to-end chưa thực hiện.
