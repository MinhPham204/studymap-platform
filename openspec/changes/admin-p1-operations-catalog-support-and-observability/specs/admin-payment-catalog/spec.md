# Spec Delta

## Purpose

Cho admin quản trị catalog PRO và gói credit có lịch sử, trong khi mỗi order tiếp tục dùng giá và quyền lợi đã chụp lúc tạo.

## ADDED Requirements

### Requirement: Catalog có phiên bản và hiệu lực rõ ràng
Hệ thống SHALL cho admin có quyền lưu phiên bản giá VND, thời hạn, quyền lợi, số credit và trạng thái hiển thị của PRO/gói nạp; SHALL kiểm tra giá trị hợp lệ và ghi actor, thời điểm, trước/sau. Thay đổi SHALL chỉ ảnh hưởng order mới.

#### Scenario: Công bố giá mới
- **WHEN** admin lưu phiên bản catalog hợp lệ và bật hiển thị
- **THEN** public catalog trả giá mới cho lần tạo order tiếp theo và lịch sử giữ phiên bản cũ

#### Scenario: Order cũ giữ snapshot
- **WHEN** catalog thay đổi sau khi một order được tạo
- **THEN** đối soát và fulfillment của order đó vẫn dùng amount/quyền lợi đã chụp, không dùng catalog hiện tại

#### Scenario: Giá trị sai hoặc không có quyền
- **WHEN** giá, thời hạn hoặc credit không hợp lệ, hoặc caller không có quyền admin
- **THEN** hệ thống từ chối, không phát hành phiên bản mới và không đổi catalog public

### Requirement: Ẩn gói không làm mất lịch sử
Hệ thống SHALL loại gói bị ẩn khỏi lựa chọn mua mới nhưng SHALL giữ order, payment, subscription và credit ledger lịch sử có thể tra cứu theo quyền.

#### Scenario: Tắt hiển thị
- **WHEN** admin ẩn một gói đã có order
- **THEN** khách không thể tạo order mới cho gói đó và order cũ vẫn tra cứu được với snapshot ban đầu
