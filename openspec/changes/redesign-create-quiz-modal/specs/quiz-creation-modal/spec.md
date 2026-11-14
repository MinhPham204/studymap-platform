## ADDED Requirements

### Requirement: Tạo quiz trong modal theo ngữ cảnh bài học
Modal SHALL hiển thị phương thức Manual và AI-assisted, ngữ cảnh bài học thật, số lượng câu hỏi và độ khó theo thiết kế MeMap.

#### Scenario: Cấu hình AI
- **WHEN** giáo viên cấu hình AI
- **THEN** giáo viên chọn loại và số lượng với tổng từ 1 đến 10, và thấy thao tác generate rõ ràng

### Requirement: Review trước khi publish
Modal SHALL cho giáo viên xem, sửa và lưu draft, duyệt và publish thông qua hành vi hiện hữu.

#### Scenario: Draft chưa lưu
- **WHEN** draft có thay đổi chưa lưu
- **THEN** modal không cho duyệt hoặc publish cho đến khi lưu thành công

#### Scenario: Publish thành công
- **WHEN** backend xác nhận publish
- **THEN** modal hiển thị trạng thái thành công và liên kết tới quiz
