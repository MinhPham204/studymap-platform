## ADDED Requirements

### Requirement: Chọn số lượng khi sinh nội dung
Hệ thống SHALL cho giáo viên chọn số lượng mỗi loại câu hỏi hoặc thẻ, tổng từ 1 đến 10 trong một lần sinh hoặc sinh lại.

#### Scenario: Tổng hợp lệ
- **WHEN** giáo viên chọn các số lượng hợp lệ với tổng không quá 10
- **THEN** hệ thống gửi yêu cầu sinh đúng số lượng từng loại

#### Scenario: Tổng không hợp lệ
- **WHEN** số lượng rỗng, không nguyên, âm, bằng không cho loại đã chọn, hoặc tổng lớn hơn 10
- **THEN** yêu cầu bị từ chối trước khi gọi AI hoặc lưu

### Requirement: Kiểm tra phản hồi và bảo toàn draft
Hệ thống SHALL từ chối kết quả không đúng số lượng từng loại và không thay thế draft cũ khi sinh lại thất bại.

#### Scenario: AI trả sai số lượng
- **WHEN** AI trả thiếu, thừa hoặc sai loại
- **THEN** hệ thống báo lỗi và không lưu kết quả

#### Scenario: Request cũ
- **WHEN** request hợp lệ không cung cấp counts
- **THEN** hệ thống yêu cầu một mục cho mỗi loại đã chọn
