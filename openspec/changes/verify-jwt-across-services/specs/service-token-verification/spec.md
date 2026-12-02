# Delta Spec

## ADDED Requirements

### Requirement: Service chỉ tin JWT đã được xác minh
`profile-service`, `roadmap-service`, `notification-serice` và `storage-service` SHALL tự xác minh mọi JWT người dùng trước khi dùng claim: chữ ký theo khóa công khai của Keycloak realm được cấu hình, issuer khớp cấu hình, chưa hết hạn, có `exp` và `sub`. Việc này MUST áp dụng như nhau cho request qua gateway và request gọi thẳng service. Request không đạt MUST bị từ chối trước mọi tác vụ có tác dụng phụ.

#### Scenario: Token Keycloak hợp lệ
- **WHEN** người dùng gửi token còn hạn do realm được cấu hình ký
- **THEN** request được xử lý với `sub`, tên và role trong token như trước

#### Scenario: Giả danh bằng khóa khác
- **WHEN** token mang `sub` của người khác hoặc role cao hơn, ký bằng khóa không thuộc realm
- **THEN** hệ thống trả 401 và không đọc hay thay đổi dữ liệu của người bị giả

#### Scenario: Token sai hoặc thiếu thông tin
- **WHEN** token sai issuer, hết hạn ngoài độ lệch đồng hồ cho phép, thiếu `exp` hoặc `sub`, dùng `alg=none`, hoặc payload bị sửa sau khi ký
- **THEN** hệ thống trả 401

### Requirement: Kiểm tra sau xác thực được giữ nguyên
Xác minh token MUST NOT thay thế hay nới lỏng các kiểm tra quyền hiện có, gồm trạng thái tài khoản, quyền trên roadmap/lớp/file, internal API key và danh tính service dành cho đồng bộ embedding.

#### Scenario: Tài khoản bị khóa
- **WHEN** tài khoản không còn hoạt động gửi token hợp lệ tới endpoint được bảo vệ của `profile-service`
- **THEN** request bị từ chối như trước

#### Scenario: Đường internal
- **WHEN** service gọi đường internal bằng internal API key đúng, không kèm token người dùng
- **THEN** request được xử lý như trước

#### Scenario: Đồng bộ embedding
- **WHEN** service ingest dùng token service hợp lệ đọc nguồn embedding
- **THEN** quy tắc kiểm tra riêng của đường đó giữ nguyên, và token người dùng thường vẫn không đọc được

### Requirement: Endpoint công khai
Endpoint đang cho khách truy cập SHALL tiếp tục phục vụ request không kèm token. Request kèm token không xác minh được MUST bị từ chối, không được xử lý như thể token hợp lệ.

#### Scenario: Khách đọc Community
- **WHEN** khách không gửi token đọc Community hoặc roadmap công khai
- **THEN** nhận dữ liệu công khai như trước

#### Scenario: Token giả trên endpoint công khai
- **WHEN** request tới endpoint công khai kèm token giả mang `sub` của owner một roadmap riêng
- **THEN** hệ thống trả 401 và không trả dữ liệu riêng

### Requirement: Kênh không gửi được header
Token truyền qua tham số `token` của luồng thông báo SSE SHALL được xác minh cùng điều kiện với token ở header.

#### Scenario: Luồng thông báo hợp lệ
- **WHEN** người dùng mở luồng thông báo bằng token hợp lệ
- **THEN** chỉ nhận thông báo của chính mình

#### Scenario: Token giả
- **WHEN** mở luồng bằng token giả mang `sub` của người khác
- **THEN** hệ thống trả 401 và không phát thông báo

### Requirement: Cộng tác realtime dùng danh tính đã xác minh
Hocuspocus SHALL chỉ cho vào phòng soạn roadmap khi token được `roadmap-service` xác minh và người đó có quyền sửa.

#### Scenario: Người có quyền sửa
- **WHEN** người có quyền sửa kết nối bằng token hợp lệ
- **THEN** tải được Draft và chỉnh sửa được lưu như trước

#### Scenario: Token giả
- **WHEN** client kết nối bằng token tự tạo mang `sub` của owner
- **THEN** kết nối bị từ chối, không tải Draft và không ghi thay đổi

#### Scenario: Kết nối lại
- **WHEN** client mất kết nối rồi kết nối lại sau khi token cũ hết hạn nhưng phiên đăng nhập còn hiệu lực
- **THEN** client kết nối lại được bằng token mới mà không phải tải lại trang

### Requirement: Đóng khi không xác minh được
Service MUST NOT quay về chấp nhận token chưa xác minh khi thiếu cấu hình hoặc không lấy được khóa công khai.

#### Scenario: Cấu hình rỗng
- **WHEN** issuer hoặc địa chỉ JWKS được cấu hình rỗng
- **THEN** service không khởi động và báo tên cấu hình bị thiếu

#### Scenario: Keycloak không truy cập được
- **WHEN** service chưa có khóa trong bộ nhớ đệm và địa chỉ JWKS không phản hồi
- **THEN** request có token bị từ chối và không tạo tác dụng phụ

### Requirement: Yêu cầu chạy lâu không bị hỏng vì token sắp hết hạn
Trước một yêu cầu AI chạy lâu, frontend SHALL bảo đảm token còn hạn ít nhất bằng thời gian chờ tối đa của yêu cầu đó, hoặc dài nhất mà phiên đăng nhập cấp được.

#### Scenario: Token gần hết hạn
- **WHEN** người dùng hỏi chat hoặc sinh nội dung khi token chỉ còn ít hơn thời gian chờ tối đa
- **THEN** frontend làm mới token trước khi gửi, và bước đọc lại nguồn giữa chừng không bị từ chối vì hết hạn
