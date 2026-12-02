# Spec Delta

## Purpose

Giúp giáo viên tạo câu hỏi Quiz từ nội dung bài học bằng AI, chỉnh sửa chúng trong editor Quiz hiện có và chỉ lưu khi xác nhận Save.

## ADDED Requirements

### Requirement: Sinh Quiz AI không lưu draft riêng
Khi giáo viên tạo Quiz bằng AI, hệ thống MUST chỉ trả câu hỏi tạm đã xác thực nguồn và quyền; việc sinh hoặc chỉnh sửa tạm MUST NOT tạo AI draft, Quiz hoặc Question được lưu bền vững.

#### Scenario: Sinh thành công
- **WHEN** giáo viên được phép sinh câu hỏi từ nguồn bài học còn hiệu lực
- **THEN** hệ thống trả nội dung tạm để chuyển sang editor mà không ghi AI draft hoặc Quiz

#### Scenario: Nguồn thay đổi hoặc AI lỗi
- **WHEN** nguồn đổi, người dùng mất quyền hoặc quá trình AI thất bại
- **THEN** hệ thống từ chối kết quả, không lưu draft/Quiz và giao diện giữ ở bước sinh với thông báo lỗi

### Requirement: Quiz AI dùng editor và quy tắc lưu chung
Hệ thống MUST đưa câu hỏi AI hợp lệ vào trạng thái chưa lưu của trang chỉnh sửa Quiz chung, cùng metadata và đích tạo đã chọn.

#### Scenario: Teacher lưu Quiz AI
- **WHEN** giáo viên sửa câu hỏi AI rồi chọn Save
- **THEN** Quiz và câu hỏi được tạo bằng luồng lưu hiện có, gắn đúng NODE, ROADMAP hoặc LIBRARY đã chọn và mở Quiz đã lưu

#### Scenario: Teacher bỏ Quiz AI chưa lưu
- **WHEN** giáo viên rời editor có thay đổi chưa lưu và xác nhận bỏ
- **THEN** Quiz và câu hỏi tạm bị bỏ, không còn AI draft để mở lại

#### Scenario: Chặn rời editor
- **WHEN** giáo viên rời trang có thay đổi chưa lưu nhưng hủy xác nhận
- **THEN** editor tiếp tục hiển thị cùng các câu hỏi và chỉnh sửa hiện tại
