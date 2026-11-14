# Spec Delta

## Purpose

Cho admin tìm và đối chiếu metadata roadmap trên toàn nền tảng trong phạm vi quyền hỗ trợ đã được backend thực thi.

## ADDED Requirements

### Requirement: Danh sách roadmap vận hành
Hệ thống SHALL trả danh sách roadmap phân trang theo chủ sở hữu, phạm vi public/private, trạng thái Draft/Published và thời điểm cập nhật; tổng SHALL khớp bộ lọc. Metadata tài nguyên SHALL phân biệt Draft và Published, không coi chúng là một bản.

#### Scenario: Tìm theo chủ sở hữu
- **WHEN** admin lọc owner và trạng thái Published
- **THEN** kết quả chỉ chứa roadmap khớp, có total và mốc cập nhật từ nguồn roadmap

#### Scenario: Không có quyền
- **WHEN** caller không có quyền admin tra cứu toàn nền tảng
- **THEN** API từ chối và không trả metadata private

### Requirement: Mở nội dung theo chính sách backend
Hệ thống SHALL chỉ cho mở Draft/private hoặc can thiệp nội dung khi API backend xác nhận chính sách quyền riêng biệt; frontend role `ADMIN` SHALL không tự cấp quyền xem file/node/private content.

#### Scenario: Chưa có quyền nội dung riêng tư
- **WHEN** admin chọn roadmap private mà chính sách chưa cho phép mở nội dung
- **THEN** màn hỗ trợ chỉ hiện metadata được phép và không trả URL/file nội dung

#### Scenario: Tài nguyên được phép
- **WHEN** quyền mở tài nguyên được backend xác nhận
- **THEN** đường info/access/download vẫn áp dụng kiểm tra tham chiếu và quyền của `learning-file-access`
