# Spec Delta

## Purpose

Giúp quản trị viên tìm và xử lý lời mời trên toàn bộ tập dữ liệu, thấy đúng trạng thái và nguyên nhân thao tác thất bại mà không phụ thuộc trang đầu tiên.

## ADDED Requirements

### Requirement: Danh sách lời mời dùng phân trang và lọc server
Hệ thống SHALL cho admin tìm theo email, lọc trạng thái và chuyển trang trên toàn bộ lời mời; số tổng SHALL là tổng sau lọc từ backend.

#### Scenario: Lời mời ở trang sau
- **WHEN** admin chuyển sang trang có lời mời nằm ngoài 10 bản ghi đầu
- **THEN** UI yêu cầu trang tương ứng từ server và hiển thị đúng lời mời cùng tổng số

#### Scenario: Kết hợp email và trạng thái
- **WHEN** admin lọc `EXPIRED` và nhập một phần email
- **THEN** UI hiển thị chỉ lời mời khớp cả hai điều kiện, về trang đầu khi bộ lọc đổi

#### Scenario: Lỗi tải danh sách
- **WHEN** server trả lỗi hoặc từ chối truy cập
- **THEN** UI phân biệt lỗi với danh sách rỗng và cung cấp cách thử lại

#### Scenario: Người không có quyền admin
- **WHEN** người dùng không có quyền admin gọi API danh sách lời mời
- **THEN** hệ thống từ chối và không trả email hoặc token lời mời

### Requirement: Trạng thái và kết quả thao tác lời mời trung thực
Hệ thống SHALL giữ luồng tạo, gửi lại và thu hồi hiện có; sau thao tác thành công UI SHALL làm mới trang/bộ lọc hiện tại hoặc chuyển về trang hợp lệ. Khi thao tác bị từ chối hoặc lỗi, UI SHALL nêu lý do an toàn từ backend và không báo thành công.

#### Scenario: Gửi lại lời mời đã hết hạn
- **WHEN** admin gửi lại lời mời `EXPIRED` và backend xác nhận thành công
- **THEN** lời mời hiển thị trạng thái/thời hạn mới theo dữ liệu server

#### Scenario: Thu hồi lời mời không còn hợp lệ
- **WHEN** admin thu hồi lời mời đã được chấp nhận hoặc đã thu hồi
- **THEN** UI hiển thị lý do không thực hiện được và không tự đổi trạng thái cục bộ thành `REVOKED`

#### Scenario: Lỗi gửi email hoặc lỗi server
- **WHEN** thao tác tạo/gửi lại lời mời thất bại
- **THEN** UI giữ dữ liệu nhập và cho thử lại theo trạng thái thực, không hiển thị thông báo đã gửi
