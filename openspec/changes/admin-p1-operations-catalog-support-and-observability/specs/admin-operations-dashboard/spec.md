# Spec Delta

## Purpose

Cho admin nhìn nhanh các vấn đề vận hành và đi tới danh sách nguồn mà không dựa vào trang đầu của bảng dữ liệu.

## ADDED Requirements

### Requirement: Chỉ số vận hành có nguồn
Dashboard SHALL hiển thị số user theo trạng thái, lời mời chờ/hết hạn, roadmap public/private, dung lượng/quota, giao dịch cần xử lý và lỗi tác vụ nền từ nguồn dữ liệu server tương ứng; mỗi khối SHALL có mốc cập nhật và trạng thái lỗi riêng.

#### Scenario: Làm mới thành công
- **WHEN** admin làm mới dashboard
- **THEN** mỗi khối hiển thị số liệu và thời điểm truy xuất từ service sở hữu, không tính bằng số hàng của trang đầu

#### Scenario: Một nguồn không khả dụng
- **WHEN** payment-service không trả chỉ số
- **THEN** khối giao dịch hiện trạng thái không tải được, còn các khối khác vẫn hiển thị số liệu riêng của chúng

### Requirement: Drill-down giữ bộ lọc
Hệ thống SHALL cho mở danh sách nguồn tương ứng với mỗi chỉ số và mang theo bộ lọc đã tạo ra chỉ số đó.

#### Scenario: Mở giao dịch cần xử lý
- **WHEN** admin chọn số `REVIEW_REQUIRED`
- **THEN** trang hỗ trợ mở với filter `REVIEW_REQUIRED` và tổng khớp chỉ số theo cùng mốc dữ liệu hoặc cho biết dữ liệu đã thay đổi
