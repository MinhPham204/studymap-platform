# Công việc

Owner chính: A (taxonomy roadmap), reviewer C theo phân công; repository gồm `roadmap-service`, `memap-admin-frontend`, `memap-frontend`. Giữ nguyên `roadmapCategoryId` khi tạo roadmap; không truy cập DB chéo service.

## 1. Backend taxonomy và hợp đồng API

- [ ] 1.1 [A/A1] Thêm entity/repository lưu Category Group và CRUD chỉ dành cho admin; từ chối xóa group còn category đang hoạt động. Đã triển khai và backend compile PASS; test service/controller chưa chạy.
- [ ] 1.2 [A/A1] Gắn `groupId` cho category; trả `groupId`/`groupName`, xác thực group khi tạo/sửa và giữ category cũ trong `Chưa phân nhóm`. Đã triển khai, backend compile PASS và cập nhật hướng dẫn API; backend test chưa chạy.

## 2. Trang quản lý category cho admin

- [ ] 2.1 [A/A1] Thay màn hình category phẳng bằng quản lý hai cột, dialog tạo/sửa gọn, trạng thái tải/rỗng/lỗi và style responsive/hover/focus theo MeMap. Đã triển khai; TypeScript và lint riêng trang PASS. Lint toàn repo có lỗi ngoài phạm vi; build chưa chạy (xem `IMPLEMENTATION_REPORT.md`).

## 3. Bộ chọn category trong form roadmap

- [ ] 3.1 [A/A1] Thay select phẳng bằng popover tại chỗ có tìm kiếm và accordion theo group; giữ nguyên category ID trong draft và payload. Đã triển khai; typecheck toàn repo có lỗi baseline không liên quan và không báo lỗi ở file picker/form/DTO đã sửa; test picker và roadmap-create chưa chạy.

## 4. Tích hợp và bàn giao

- [ ] 4.1 [A/A1] Xác minh tương thích response và luồng đầu cuối trong môi trường test riêng: tạo group/category → tải màn admin/teacher đã phân nhóm → tạo roadmap bằng category ID đã chọn. Ghi PASS/FAIL/NOT RUN; không chạy migration/seed trên dữ liệu thật.
- [x] 4.2 [A/A1] Chạy `openspec validate organize-roadmap-categories --strict`, đồng bộ báo cáo và checklist; chỉ hoàn tất sau khi các kiểm tra cần thiết được ghi rõ. Đã validate và tạo báo cáo; các kiểm tra còn lại được ghi là chưa chạy.
