# Spec Delta

## MODIFIED Requirements

### Requirement: Publish thay Published hiện hành từ đúng checkpoint đã xác nhận
Publish MUST được giáo viên khởi tạo rõ ràng và MUST thay Published hiện hành từ đúng checkpoint đã được xác nhận lưu bền vững, bao gồm tài nguyên node trong checkpoint. Nếu checkpoint không thể xác nhận trong thời hạn xử lý, hệ thống MUST từ chối Publish.

#### Scenario: Publish thành công từ checkpoint
- **WHEN** giáo viên yêu cầu Publish và hệ thống xác nhận checkpoint đích đã lưu bền vững
- **THEN** hệ thống thay Published hiện hành nguyên tử từ nội dung chính xác của checkpoint đó và ghi một publish event/diff gọn

#### Scenario: Checkpoint Publish timeout hoặc thất bại
- **WHEN** checkpoint đích không được xác nhận trước thời hạn hoặc có lỗi lưu
- **THEN** hệ thống từ chối Publish và không thay Published bằng snapshot cũ hơn

#### Scenario: Draft tiếp tục được sửa sau khi chốt checkpoint
- **WHEN** checkpoint đã được chụp để Publish và giáo viên tiếp tục chỉnh sửa Draft
- **THEN** nội dung Published dùng checkpoint đã chụp, còn các chỉnh sửa mới chỉ thuộc Draft và không bị mất

#### Scenario: Tài nguyên node nằm trong checkpoint
- **WHEN** giáo viên Publish checkpoint có tài nguyên node được thêm, sửa, gỡ hoặc đổi thứ tự
- **THEN** Published hiện hành phản ánh đúng tài nguyên node của checkpoint đó, còn Draft mới hơn không lọt vào Published
