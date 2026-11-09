## ADDED Requirements

### Requirement: Workspace Học liệu theo nguồn
Hệ thống SHALL cung cấp trang riêng cho teacher chọn roadmap/node và Draft/Published, xem bản nháp ACTIVE đúng owner và nguồn, không tự gọi AI.
#### Scenario: Mở từ menu hoặc node
- **WHEN** teacher mở Học liệu hoặc link từ node
- **THEN** nguồn được chọn hoặc điền sẵn, backend kiểm tra owner, loading/error/empty phân biệt.
#### Scenario: Người ngoài truy cập
- **WHEN** learner hoặc teacher ngoài owner yêu cầu danh sách
- **THEN** bị từ chối, không lộ đáp án.

### Requirement: Tạo quiz và flashcard riêng
Hệ thống SHALL chỉ gửi MCQ/TF/SA ở luồng quiz và FLASHCARD ở luồng thẻ, tạo bộ mới độc lập và tái sử dụng CRUD B1.
#### Scenario: Tạo hai loại cùng nguồn
- **WHEN** teacher tạo quiz rồi flashcard
- **THEN** cả hai bộ tìm lại được và một bộ không thay thế bộ kia.
#### Scenario: Bản mixed cũ
- **WHEN** mở bộ cũ có quiz và thẻ
- **THEN** toàn bộ item vẫn sửa/lưu được, không âm thầm xóa nhóm khác.

### Requirement: Giữ nguồn và chỉnh sửa an toàn
Hệ thống SHALL giữ source/version và kiểm tra nội dung node đã lưu trước link nhanh; cảnh báo rời bản đang sửa, không nhận response từ context cũ.
#### Scenario: Nguồn local chưa lưu
- **WHEN** nội dung node chưa khớp server
- **THEN** link nhanh báo cần lưu/chờ đồng bộ trước khi mở.
#### Scenario: Sinh hoặc lưu lỗi
- **WHEN** API sinh/lưu thất bại
- **THEN** hiển thị lỗi, giữ chỉnh sửa, không báo thành công hay tự publish.
