# Spec Delta

## Purpose

Cho người có quyền đối chiếu ai đã thay đổi dữ liệu quản trị, kết quả ra sao và trạng thái trước/sau mà không lộ bí mật.

## ADDED Requirements

### Requirement: Audit thao tác admin
Mỗi mutation admin được triển khai trong phạm vi tài khoản, catalog, danh mục, case giao dịch hoặc nội dung SHALL tạo bản ghi actor, target, action, before/after đã lược dữ liệu nhạy cảm, timestamp, outcome và correlation ID. Audit SHALL không chứa token, secret hoặc raw payment payload.

#### Scenario: Thay đổi thành công
- **WHEN** admin sửa catalog hoặc nhận case hỗ trợ
- **THEN** audit ghi actor, đối tượng, kết quả và giá trị trước/sau theo trường được phép

#### Scenario: Thao tác thất bại
- **WHEN** mutation bị từ chối hoặc lỗi sau khi bắt đầu xử lý
- **THEN** audit ghi outcome và mã lỗi an toàn, không ghi secret hoặc raw exception nhạy cảm

### Requirement: Tra cứu audit có quyền
Hệ thống SHALL cho admin có quyền tra cứu audit theo actor, target, action, thời gian và outcome có phân trang; người không có quyền SHALL không xem được lịch sử của người khác.

#### Scenario: Lọc theo đối tượng
- **WHEN** admin lọc lịch sử của một order hoặc tài khoản
- **THEN** kết quả và tổng sau lọc khớp, sắp thứ tự thời điểm ổn định

#### Scenario: Truy cập trái quyền
- **WHEN** caller không có quyền audit truy vấn lịch sử
- **THEN** API từ chối và không trả before/after
