# Delta Spec

## ADDED Requirements

### Requirement: Cổng nội bộ không mở ra mạng ngoài
Cấu hình Compose của dự án SHALL chỉ publish trên địa chỉ loopback của máy host các cổng REST nội bộ, gRPC, Redis, RabbitMQ và Spring Boot Admin. Chỉ gateway và máy chủ cộng tác realtime, là hai điểm client truy cập, được giữ mở. Giao tiếp giữa các container MUST tiếp tục hoạt động.

#### Scenario: Truy cập từ máy khác
- **WHEN** một máy khác trong mạng kết nối tới một cổng nội bộ của host
- **THEN** không kết nối được

#### Scenario: Công cụ trên máy host
- **WHEN** người vận hành chạy script hoặc mở giao diện quản trị trên chính máy host qua `localhost`
- **THEN** vẫn truy cập được

#### Scenario: Đường client
- **WHEN** trình duyệt dùng ứng dụng qua gateway và mở editor cộng tác
- **THEN** đăng nhập, tải file, thông báo và chỉnh sửa realtime hoạt động như trước

### Requirement: Endpoint vận hành không cho thay đổi hoặc đọc cấu hình
Các service nghiệp vụ MUST NOT cho người gọi thay đổi trạng thái qua actuator và MUST NOT expose endpoint đọc biến môi trường, dù request đi thẳng hay qua gateway. Kiểm tra sức khỏe và theo dõi chỉ đọc SHALL tiếp tục hoạt động.

#### Scenario: Đổi mức log
- **WHEN** người gọi, đã đăng nhập hoặc chưa, gửi yêu cầu đổi mức log của một service
- **THEN** yêu cầu bị từ chối và mức log không đổi

#### Scenario: Đọc biến môi trường
- **WHEN** người gọi yêu cầu endpoint biến môi trường của một service nghiệp vụ
- **THEN** không nhận được danh sách cấu hình

#### Scenario: Theo dõi
- **WHEN** healthcheck của Compose và Spring Boot Admin truy vấn trạng thái service
- **THEN** vẫn nhận được trạng thái
