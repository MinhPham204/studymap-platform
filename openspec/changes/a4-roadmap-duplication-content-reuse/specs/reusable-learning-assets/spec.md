# Spec Delta

## Purpose

Giáo viên tìm và dùng lại Quiz/Assignment/Flashcard mà không làm thay đổi asset hoặc kết quả đã dùng ở nơi khác ngoài phạm vi xác nhận.

## ADDED Requirements

### Requirement: Thư viện và nơi dùng asset

Asset tạo từ roadmap/node MUST xuất hiện trong thư viện của giáo viên sở hữu; thư viện MUST cho xem nơi dùng theo Draft, Published hiện hành và placement allocation mà giáo viên có quyền, không lộ lớp/người học ngoài quyền.

#### Scenario: Tạo trong node
- **WHEN** giáo viên tạo Quiz/Assignment/Flashcard trong node
- **THEN** asset có identity độc lập và xuất hiện trong thư viện của giáo viên

#### Scenario: Dùng lại ở nhiều nơi
- **WHEN** một asset gắn vào nhiều roadmap hoặc lớp
- **THEN** danh sách nơi dùng phân biệt roadmap, node, allocation và trạng thái Draft/Published

### Requirement: Sửa bằng bản sao và thay có xác nhận

Sửa asset đã dùng MUST tạo asset ID mới và giữ asset/snapshot kết quả cũ. Giáo viên MUST xem tác động và chọn chính xác một attachment hoặc placement cần thay trong mỗi thao tác; Draft, Published hiện hành và lớp khác MUST không đổi nếu không được chọn. Retry cùng request MUST không tạo nhiều bản sao hoặc event trùng.

#### Scenario: Thay trong Draft
- **WHEN** giáo viên xác nhận thay một attachment Draft
- **THEN** chỉ Draft đó trỏ ID mới; Published hiện hành và lớp khác giữ nguyên

#### Scenario: Thay trong Published hoặc placement
- **WHEN** giáo viên chọn Published hiện hành hoặc một allocation riêng và xác nhận
- **THEN** chỉ nơi đã chọn được patch, lớp bị tác động nhận thông báo sau commit và attempt/submission cũ giữ snapshot ban đầu

#### Scenario: Từ chối quyền
- **WHEN** actor không có quyền với asset hoặc nơi dùng đã chọn
- **THEN** patch bị từ chối và không lộ dữ liệu nơi dùng riêng tư
