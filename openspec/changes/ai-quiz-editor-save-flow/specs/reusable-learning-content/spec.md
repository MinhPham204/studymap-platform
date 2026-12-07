# Spec Delta

## MODIFIED Requirements

### Requirement: Thư viện nội dung dùng lại
Giáo viên MUST có thư viện Quiz, Assignment và Flashcard; nội dung được tạo thủ công hoặc Quiz được tạo từ câu hỏi AI chỉ MUST được lưu để dùng lại và gắn vào roadmap hoặc node được chọn sau khi giáo viên xác nhận Save trên editor tương ứng. Kết quả Quiz AI trước Save MUST chỉ tồn tại tạm trong editor; bỏ thao tác MUST không tạo AI draft riêng hoặc learner asset.

#### Scenario: Tạo Quiz tại node
- **WHEN** giáo viên tạo thủ công hoặc bằng AI Quiz tại node N trong Draft và xác nhận Save
- **THEN** Quiz xuất hiện trong thư viện và được gắn vào N của Draft

#### Scenario: Tạo Quiz AI rồi bỏ
- **WHEN** giáo viên sinh Quiz AI nhưng rời editor và xác nhận bỏ trước khi Save
- **THEN** không tạo Quiz/Question, AI draft hoặc attachment

#### Scenario: Dùng lại Flashcard
- **WHEN** giáo viên gắn Flashcard từ thư viện vào roadmap khác
- **THEN** hai nơi dùng cùng asset nhưng giữ attachment độc lập

#### Scenario: Node sai hoặc trái quyền
- **WHEN** người gọi gắn asset trái quyền hoặc vào node không thuộc Draft
- **THEN** hệ thống từ chối và không để attachment mồ côi
