# Spec Delta

## Purpose

Giúp nhân sự hỗ trợ tra cứu và theo dõi các giao dịch cần điều tra mà không tự sửa bằng chứng thanh toán hoặc cấp quyền lợi.

## ADDED Requirements

### Requirement: Tra cứu giao dịch theo người dùng
Hệ thống SHALL cho admin có quyền tra cứu phân trang order, payment, subscription và credit ledger theo userId/orderCode/trạng thái, hiển thị liên kết giữa các bản ghi và thời điểm cập nhật. DTO SHALL loại secret, raw webhook và dữ liệu nhạy cảm không cần hỗ trợ.

#### Scenario: Giao dịch cần xử lý
- **WHEN** admin lọc `PENDING` hoặc `REVIEW_REQUIRED`
- **THEN** kết quả và tổng sau lọc khớp dữ liệu nguồn, cho thấy lý do đối soát và các bản ghi liên quan

#### Scenario: Caller không có quyền
- **WHEN** caller không có quyền admin gọi API hỗ trợ
- **THEN** hệ thống từ chối và không tiết lộ dữ liệu giao dịch của người khác

### Requirement: Case hỗ trợ có người phụ trách
Hệ thống SHALL cho admin nhận case, ghi chú điều tra và đánh dấu kết quả xử lý hỗ trợ kèm actor/time/audit; thao tác này SHALL không tự đổi trạng thái thanh toán, cộng/trừ credit hoặc hoàn tiền.

#### Scenario: Nhận xử lý
- **WHEN** admin nhận một case chưa có người phụ trách
- **THEN** case hiển thị người phụ trách và audit ghi thay đổi

#### Scenario: Thao tác tài chính chưa được chốt
- **WHEN** admin cố thực hiện hoàn tiền hoặc chuyển order sang PAID từ màn hỗ trợ
- **THEN** hệ thống không cung cấp thao tác đó trong change này
