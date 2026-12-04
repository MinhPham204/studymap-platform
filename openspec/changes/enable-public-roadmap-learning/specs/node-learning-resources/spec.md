# Spec Delta

## MODIFIED Requirements

### Requirement: Learner đọc tài nguyên Published hiện hành
Màn học MUST hiển thị tài nguyên của node thuộc Published hiện hành theo quyền personal hoặc allocation, kèm loại, mục đích, cờ bắt buộc/tham khảo và thứ tự; thay đổi Draft MUST không làm thay đổi danh sách người học thấy.

#### Scenario: Hai lớp cùng roadmap
- **WHEN** hai allocation cùng tham chiếu một roadmap đã Publish
- **THEN** học sinh có quyền ở mỗi allocation thấy tài nguyên Published hiện hành của cùng node

#### Scenario: Giáo viên gỡ file ở Draft
- **WHEN** giáo viên gỡ tài nguyên khỏi Draft nhưng chưa Publish
- **THEN** learner vẫn thấy tài nguyên trong Published hiện hành

#### Scenario: Học cá nhân PDF
- **WHEN** người có quyền học mở PDF Published và nhấn Complete
- **THEN** backend lưu completion theo personal scope mà không yêu cầu zone, dwell hoặc cuộn tới cuối
