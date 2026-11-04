# Spec Delta

## ADDED Requirements

### Requirement: Create khởi tạo Published và Draft cùng roadmap
Khi chủ sở hữu tạo roadmap thủ công, hệ thống MUST tạo `RoadMap`, Published hiện hành ban đầu và Draft hiện hành với cùng `roadmapId` như một thao tác nguyên tử. Published ban đầu MUST chứa metadata đã tạo và graph rỗng; Draft MUST có baseline chỉ tới Published đó. Hệ thống MUST chỉ trả Create thành công sau khi cả ba trạng thái đã được ghi bền vững.

#### Scenario: Tạo roadmap mới thành công
- **WHEN** giáo viên có quyền tạo roadmap gửi Create hợp lệ
- **THEN** API trả cùng `roadmapId` có thể đọc qua Draft và Published; bản Published ban đầu có tên, mô tả, category và graph rỗng

#### Scenario: Một bước ghi Create thất bại
- **WHEN** việc ghi RoadMap, Published hoặc Draft thất bại
- **THEN** Create trả lỗi và không để lại roadmap thiếu một trong ba trạng thái

#### Scenario: Người không có quyền tạo
- **WHEN** người không có quyền tạo gửi Create
- **THEN** hệ thống từ chối và không tạo RoadMap, Published hoặc Draft

#### Scenario: Tải lại roadmap vừa tạo
- **WHEN** chủ sở hữu rời editor rồi mở lại roadmap vừa tạo
- **THEN** trang xem đọc được Published ban đầu và editor đọc được Draft theo cùng identity

## MODIFIED Requirements

### Requirement: Publish thay Published hiện hành từ đúng checkpoint đã xác nhận
Sau Published khởi tạo lúc Create, mọi thao tác thay Published bằng nội dung Draft MUST được giáo viên khởi tạo rõ ràng và MUST dùng đúng checkpoint đã được xác nhận lưu bền vững. Nếu checkpoint không thể xác nhận trong thời hạn xử lý, hệ thống MUST từ chối Publish.

#### Scenario: Publish thành công từ checkpoint
- **WHEN** giáo viên yêu cầu Publish và hệ thống xác nhận checkpoint đích đã lưu bền vững
- **THEN** hệ thống thay Published hiện hành nguyên tử từ nội dung chính xác của checkpoint đó và ghi một publish event/diff gọn

#### Scenario: Checkpoint Publish timeout hoặc thất bại
- **WHEN** checkpoint đích không được xác nhận trước thời hạn hoặc có lỗi lưu
- **THEN** hệ thống từ chối Publish và không thay Published bằng snapshot cũ hơn

#### Scenario: Draft tiếp tục được sửa sau khi chốt checkpoint
- **WHEN** checkpoint đã được chụp để Publish và giáo viên tiếp tục chỉnh sửa Draft
- **THEN** nội dung Published dùng checkpoint đã chụp, còn các chỉnh sửa mới chỉ thuộc Draft và không bị mất
