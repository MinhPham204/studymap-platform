# Spec Delta

## ADDED Requirements

### Requirement: Tạo Flashcard tạm và lưu theo xác nhận
Khi giáo viên tạo một Flashcard set mới bằng nhập tay, nhập file hoặc AI, hệ thống MUST giữ set và cards ở trạng thái tạm cho tới khi giáo viên chọn Save. Discard MUST không tạo hoặc để lại asset, AI draft hay attachment.

#### Scenario: Lưu bộ thẻ nhập tay
- **WHEN** giáo viên hoàn tất set và cards nhập tay rồi chọn Save
- **THEN** hệ thống tạo một Flashcard asset chứa set cùng các cards và chỉ gắn vào đích Draft/Library đã chọn

#### Scenario: Bỏ bộ thẻ nhập tay
- **WHEN** giáo viên chọn Discard hoặc xác nhận rời editor khi còn nội dung mới chưa lưu
- **THEN** editor đóng và không có asset, AI draft hay attachment nào được tạo

#### Scenario: Tạo bộ thẻ từ AI
- **WHEN** AI sinh cards từ bài học được giáo viên có quyền truy cập
- **THEN** cards được đưa vào cùng editor tạm để giáo viên xem/sửa; thao tác sinh không ghi AI draft hoặc Flashcard asset

#### Scenario: Bỏ cards do AI sinh
- **WHEN** giáo viên bỏ editor sau khi AI trả cards nhưng trước Save
- **THEN** hệ thống không lưu các cards, AI draft, asset hoặc attachment

#### Scenario: Lưu cards do AI sinh
- **WHEN** giáo viên xem/sửa cards AI rồi chọn Save
- **THEN** hệ thống tạo một Flashcard asset bằng đúng nội dung hiện có trong editor và gắn theo đích đã chọn

#### Scenario: Lỗi sinh hoặc nguồn không còn hợp lệ
- **WHEN** AI lỗi, nguồn rỗng/đã đổi hoặc giáo viên mất quyền trước khi kết quả được trả về
- **THEN** editor không coi kết quả là hợp lệ, không ghi draft/asset/attachment và hiển thị lỗi để giáo viên thử lại hoặc bỏ

#### Scenario: Save lỗi hoặc được retry
- **WHEN** yêu cầu Save thất bại hoặc được gửi lại sau timeout
- **THEN** editor giữ nội dung; retry cùng payload không tạo nhiều asset hoặc attachment
