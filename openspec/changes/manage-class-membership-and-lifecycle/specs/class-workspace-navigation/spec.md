# Spec Delta

## MODIFIED Requirements

### Requirement: Danh sách lớp theo vai trò
Trang danh sách lớp SHALL cho người dùng tìm lớp trong tập lớp họ được phép xem, lọc lifecycle và hiển thị hành động chính theo vai trò. Mỗi lớp SHALL có tên, trạng thái phù hợp và thông tin tóm tắt đủ để phân biệt.

#### Scenario: Giáo viên có nhiều lớp
- **WHEN** giáo viên mở danh sách và nhập từ khóa khớp tên một lớp
- **THEN** trang chỉ hiển thị các lớp khớp trong tập đã tải, giữ đường mở lớp rõ ràng và cho xóa từ khóa

#### Scenario: Học sinh chưa tham gia lớp
- **WHEN** học sinh không có lớp
- **THEN** trang hiển thị trạng thái rỗng và hành động tham gia lớp, không hiện hành động tạo lớp của giáo viên

#### Scenario: Danh sách lỗi
- **WHEN** tải danh sách lớp thất bại
- **THEN** trang báo lỗi dễ nhận biết và có hành động thử lại mà không trình bày trạng thái rỗng như kết quả thành công

#### Scenario: Mặc định chỉ hiển thị Active
- **WHEN** giáo viên mở danh sách lớp
- **THEN** filter Active được chọn mặc định; lớp thiếu lifecycle status được xem là Active

#### Scenario: Lọc Archived và All
- **WHEN** giáo viên chuyển filter sang Archived hoặc All
- **THEN** danh sách hiển thị đúng lớp archived hoặc toàn bộ lớp và vẫn kết hợp search/role filters
