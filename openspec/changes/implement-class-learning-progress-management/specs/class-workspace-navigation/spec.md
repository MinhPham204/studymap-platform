# Spec Delta

## MODIFIED Requirements

### Requirement: Điều hướng chi tiết lớp

Chi tiết lớp SHALL tổ chức các khu vực Lộ trình, Học sinh & nhóm, Thông báo và Cài đặt thành điều hướng rõ ràng; chủ lớp SHALL có thêm khu vực Learning Progress. Khu vực đang chọn SHALL được nhận biết bằng chữ và trạng thái, không chỉ bằng màu.

#### Scenario: Mở allocation
- **WHEN** người dùng chọn một roadmap được giao trong lớp
- **THEN** họ thấy liên kết mở roadmap/assignment và có thể mở phần chi tiết allocation gồm nội dung riêng lớp, lịch sử thay đổi và yêu cầu làm lại theo quyền hiện có

#### Scenario: Mở Learning Progress với vai trò chủ lớp
- **WHEN** chủ lớp mở Class Detail
- **THEN** họ có thể chọn tab Learning Progress và tab hiển thị trạng thái chọn theo quy tắc điều hướng hiện có

#### Scenario: Người không phải chủ lớp truy cập Class Detail
- **WHEN** học sinh hoặc thành viên không phải chủ lớp mở Class Detail
- **THEN** họ không thấy tab Learning Progress và vẫn chỉ thấy các khu vực được phép theo vai trò hiện có

#### Scenario: Chuyển khu vực
- **WHEN** người dùng chọn một khu vực khác trong chi tiết lớp
- **THEN** nội dung tương ứng được hiển thị, tiêu điểm và trạng thái chọn được công bố cho người dùng bàn phím và trình đọc màn hình

#### Scenario: Truy cập lớp trái quyền
- **WHEN** người dùng không có quyền xem lớp hoặc một tác vụ của chủ lớp
- **THEN** UI không hiển thị hành động quản lý trái vai trò và lỗi truy cập từ server được trình bày rõ, không tiết lộ dữ liệu lớp khác
