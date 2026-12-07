## MODIFIED Requirements

### Requirement: Create khởi tạo Published và Draft cùng roadmap
Khi chủ sở hữu tạo roadmap thủ công hoặc giáo viên chọn `Apply & Edit` cho roadmap AI, hệ thống MUST tạo `RoadMap`, Published hiện hành ban đầu và Draft hiện hành với cùng `roadmapId` trước khi trả thành công. Với Create thủ công, Published ban đầu MUST chứa metadata đã tạo và graph rỗng. Với Apply & Edit, Published và Draft ban đầu MUST chứa cùng metadata và graph AI đã được áp dụng; Draft MUST có baseline trỏ tới Published đó. Quyền riêng tư/hiển thị hiện hành MUST được giữ nguyên. Hệ thống MUST không trả thành công nếu thiếu một trong ba trạng thái.

#### Scenario: Tạo roadmap mới thành công
- **WHEN** giáo viên có quyền tạo roadmap gửi Create hợp lệ
- **THEN** API trả cùng `roadmapId` có thể đọc qua Draft và Published; bản Published ban đầu có tên, mô tả, category và graph rỗng

#### Scenario: Giáo viên áp dụng roadmap AI
- **WHEN** giáo viên chọn `Apply & Edit` cho roadmap AI hợp lệ
- **THEN** API trả `roadmapId` chỉ sau khi Published và Draft ban đầu cùng được khởi tạo với metadata, nodes và edges đã áp dụng; Draft lấy Published đó làm baseline

#### Scenario: Một bước ghi Create thất bại
- **WHEN** việc ghi RoadMap, Published hoặc Draft của Create thủ công hoặc Apply & Edit thất bại
- **THEN** Create trả lỗi và không để lại roadmap thiếu một trong ba trạng thái

#### Scenario: Apply & Edit không làm roadmap công khai
- **WHEN** giáo viên chọn `Apply & Edit` cho roadmap đang ở chế độ riêng tư
- **THEN** hệ thống tạo Published snapshot nhưng giữ nguyên quyền riêng tư và không đưa roadmap vào danh mục công khai do thao tác này

#### Scenario: Tải lại roadmap vừa tạo
- **WHEN** chủ sở hữu rời editor rồi mở lại roadmap vừa tạo thủ công hoặc từ Apply & Edit
- **THEN** trang xem đọc được Published ban đầu và editor đọc được Draft theo cùng identity; với roadmap AI, cả hai chứa graph AI đã áp dụng

#### Scenario: Người không có quyền tạo
- **WHEN** người không có quyền tạo gửi Create hoặc yêu cầu Apply & Edit
- **THEN** hệ thống từ chối và không tạo RoadMap, Published hoặc Draft
