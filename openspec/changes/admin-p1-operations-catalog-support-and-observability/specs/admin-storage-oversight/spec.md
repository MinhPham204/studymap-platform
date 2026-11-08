# Spec Delta

## Purpose

Giúp admin phát hiện vượt quota và file có vấn đề mà vẫn bảo toàn quyền truy cập và vòng đời tham chiếu tài nguyên.

## ADDED Requirements

### Requirement: Tổng quan dung lượng và quota
Hệ thống SHALL cho admin có quyền xem dung lượng theo giáo viên/roadmap, quota hiệu lực và thời điểm đo; số liệu tổng SHALL được suy ra từ service sở hữu dữ liệu, có phân trang và bộ lọc.

#### Scenario: Quota gần hoặc vượt giới hạn
- **WHEN** admin lọc tài khoản có usage đạt/vượt quota hiệu lực
- **THEN** màn hình trả usage, limit, nguồn tính và mốc cập nhật để hỗ trợ đối chiếu

#### Scenario: Caller không có quyền
- **WHEN** caller không có quyền vận hành storage
- **THEN** API từ chối dữ liệu usage của người khác

### Requirement: File lỗi và tham chiếu cần xem xét
Hệ thống SHALL liệt kê file lỗi hoặc nghi không còn tham chiếu bằng trạng thái kiểm tra có giải thích; SHALL không tự xóa và SHALL giữ quyền info/access/download theo hợp đồng tài nguyên hiện hành.

#### Scenario: File nghi mồ côi
- **WHEN** kiểm tra phát hiện file không có tham chiếu Draft, Published hoặc bằng chứng cần giữ
- **THEN** file được đánh dấu cần xem xét kèm bằng chứng kiểm tra, không bị xóa tự động

#### Scenario: Kiểm tra file không có quyền
- **WHEN** admin không có quyền mở nội dung file
- **THEN** hệ thống chỉ trả metadata hỗ trợ được phép, không cấp đường tải
