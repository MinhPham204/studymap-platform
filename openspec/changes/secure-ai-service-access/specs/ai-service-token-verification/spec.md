# Delta Spec

## ADDED Requirements

### Requirement: Chỉ tin JWT đã được xác minh
`roadmap-ai-service` SHALL tự xác minh mọi JWT trước khi dùng claim: chữ ký theo khóa công khai của Keycloak realm được cấu hình, issuer khớp cấu hình, chưa hết hạn, có `exp` và `sub`. Việc này MUST áp dụng bất kể request đến qua gateway hay gọi thẳng service, và cho cả token ở header `Authorization` lẫn tham số `token` của đường stream. Request không đạt MUST bị từ chối trước mọi tác vụ có tác dụng phụ.

#### Scenario: Token Keycloak hợp lệ
- **WHEN** người dùng gửi token còn hạn do realm được cấu hình ký
- **THEN** request được xử lý với `sub` và role trong token như trước

#### Scenario: Giả sub bằng khóa khác
- **WHEN** token mang `sub` của người khác được ký bằng khóa không thuộc realm
- **THEN** hệ thống trả 401
- **AND** credit và lượt chat của người bị giả không thay đổi

#### Scenario: Sai issuer, hết hạn hoặc thiếu claim
- **WHEN** token có issuer khác cấu hình, đã quá hạn ngoài độ lệch đồng hồ cho phép, thiếu `exp` hoặc thiếu `sub`
- **THEN** hệ thống trả 401

#### Scenario: Token không ký hoặc bị sửa payload
- **WHEN** token dùng `alg=none` hoặc payload bị sửa sau khi ký
- **THEN** hệ thống trả 401

#### Scenario: Token trên đường stream
- **WHEN** client mở stream tiến độ job bằng `?token=` không hợp lệ
- **THEN** hệ thống từ chối và không phát sự kiện nào

#### Scenario: Token được chuyển tiếp từ service khác
- **WHEN** `roadmap-service` gọi sinh knowledge check với internal key đúng nhưng token giáo viên không xác minh được
- **THEN** hệ thống trả 401 và không trừ credit

### Requirement: Đóng khi không xác minh được
Hệ thống MUST NOT quay về chấp nhận token chưa xác minh khi thiếu cấu hình hoặc không lấy được khóa công khai.

#### Scenario: Cấu hình rỗng
- **WHEN** issuer hoặc địa chỉ JWKS được cấu hình rỗng
- **THEN** service không khởi động và báo tên cấu hình bị thiếu

#### Scenario: Keycloak không truy cập được
- **WHEN** service chưa có khóa trong bộ nhớ đệm và địa chỉ JWKS không phản hồi
- **THEN** request cần xác thực bị từ chối và không tạo tác dụng phụ

### Requirement: Cổng AI service không mở ra mạng ngoài
Cấu hình Compose của dự án SHALL chỉ publish cổng 8085 trên địa chỉ loopback của máy host. Giao tiếp giữa các container và qua gateway MUST tiếp tục hoạt động.

#### Scenario: Truy cập từ máy khác
- **WHEN** stack chạy bằng Compose và một máy khác trong mạng kết nối tới cổng 8085 của host
- **THEN** không kết nối được

#### Scenario: Đường nội bộ
- **WHEN** gateway, `roadmap-service` hoặc Spring Boot Admin gọi AI service trong mạng Compose
- **THEN** các đường gọi đó vẫn hoạt động
