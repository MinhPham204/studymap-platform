# Tasks

## 1. Khởi tạo Published và Draft trong roadmap-service

- [x] 1.1 [A/A1] Cập nhật luồng import AI trong `roadmap-service` để tạo Published baseline và Draft cùng `roadmapId`, dùng cùng metadata/nodes/edges AI; xác minh bằng biên dịch service và đọc lại cả hai snapshot trong môi trường thử.
- [x] 1.2 [A/A1] Đảm bảo lỗi khi lưu một trong các trạng thái không trả thành công và không để roadmap thiếu Published/Draft; xác minh rollback/cleanup trong Mongo replica set thử, đồng thời kiểm tra quota reservation/release không đổi.

## 2. Tích hợp Apply & Edit và quyền truy cập

- [x] 2.1 [A/A1] Giữ API response và điều hướng hiện tại của `memap-frontend` hoặc chỉ sửa nếu cần để editor chỉ mở sau khi API tạo đủ snapshot; xác minh thao tác thành công mở editor, lỗi vẫn hiển thị tại trang Apply.
- [x] 2.2 [A/A1] Xác minh Published preview đọc graph AI ban đầu, editor tải cùng graph từ Draft, và người chưa được cấp quyền vẫn bị từ chối; xác minh `Apply & Edit` không đổi scope/quyền riêng tư hoặc danh mục công khai.

## 3. Quyết định và review

- [ ] 3.1 [A/A1] Ghi ngoại lệ khởi tạo AI vào quyết định D09/hợp đồng F05 tại tài liệu dự án nếu có trong checkout; xác minh nội dung vẫn yêu cầu thao tác Publish từ checkpoint đã lưu cho mọi chỉnh sửa sau khởi tạo.
- [ ] 3.2 [A/C] Review thay đổi backend, frontend và dữ liệu khởi tạo; xác minh diff chỉ tác động roadmap-service, memap-frontend và artifact liên quan, sau đó bàn giao kết quả cùng lệnh kiểm tra và trạng thái PASS/FAIL/NOT RUN.
