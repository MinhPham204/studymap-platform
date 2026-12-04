# Spec Delta

## MODIFIED Requirements

### Requirement: Thư viện nội dung dùng lại
Giáo viên MUST có thư viện Quiz, Assignment và Flashcard; nội dung tạo trong thư viện hoặc bằng `Tạo tại đây` trên Draft MUST được lưu để dùng lại. Nội dung được tạo từ thư viện MUST được lưu trong Library trước; giáo viên có thể gắn asset vào roadmap hoặc node sau đó.

#### Scenario: Tạo Quiz tại node
- **WHEN** giáo viên tạo Quiz tại node N trong Draft
- **THEN** Quiz xuất hiện trong thư viện và được gắn vào N của Draft

#### Scenario: Tạo Assignment từ Content Library
- **WHEN** giáo viên tạo Assignment mới từ Content Library
- **THEN** hệ thống ẩn lựa chọn Roadmap và lưu Assignment vào Library mà không tự gắn vào roadmap

#### Scenario: Gắn Assignment đã lưu
- **WHEN** giáo viên chọn Assignment đã lưu trong Library để gắn vào Draft hoặc roadmap
- **THEN** hệ thống gắn đúng asset vào scope đã chọn, không tạo bản sao ngoài yêu cầu

#### Scenario: Dùng lại Flashcard
- **WHEN** giáo viên gắn Flashcard từ thư viện vào roadmap khác
- **THEN** hai nơi dùng cùng asset nhưng giữ attachment độc lập

#### Scenario: Node sai hoặc trái quyền
- **WHEN** người gọi gắn asset trái quyền hoặc vào node không thuộc Draft
- **THEN** hệ thống từ chối và không để attachment mồ côi
