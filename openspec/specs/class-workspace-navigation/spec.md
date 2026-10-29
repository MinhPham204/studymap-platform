# class-workspace-navigation Specification

## Purpose

Giúp giáo viên và học sinh tìm lớp, mở nội dung được giao và quản lý các phần của lớp bằng một giao diện rõ thứ bậc, nhất quán và có thể dùng bằng bàn phím.

## Requirements

### Requirement: Danh sách lớp theo vai trò
Trang danh sách lớp SHALL cho người dùng tìm lớp trong tập lớp họ được phép xem và hiển thị hành động chính theo vai trò. Mỗi lớp SHALL có tên, vai trò và thông tin tóm tắt đủ để phân biệt.

#### Scenario: Giáo viên có nhiều lớp
- **WHEN** giáo viên mở danh sách và nhập từ khóa khớp tên một lớp
- **THEN** trang chỉ hiển thị các lớp khớp trong tập đã tải, giữ đường mở lớp rõ ràng và cho xóa từ khóa

#### Scenario: Học sinh chưa tham gia lớp
- **WHEN** học sinh không có lớp
- **THEN** trang hiển thị trạng thái rỗng và hành động tham gia lớp, không hiện hành động tạo lớp của giáo viên

#### Scenario: Danh sách lỗi
- **WHEN** tải danh sách lớp thất bại
- **THEN** trang báo lỗi dễ nhận biết và có hành động thử lại mà không trình bày trạng thái rỗng như kết quả thành công

### Requirement: Điều hướng chi tiết lớp
Chi tiết lớp SHALL tổ chức các khu vực Lộ trình, Học sinh & nhóm, Thông báo và Cài đặt thành điều hướng rõ ràng; khu vực đang chọn SHALL được nhận biết bằng chữ và trạng thái, không chỉ bằng màu.

#### Scenario: Mở allocation
- **WHEN** người dùng chọn một roadmap được giao trong lớp
- **THEN** họ thấy liên kết mở roadmap/assignment và có thể mở phần chi tiết allocation gồm nội dung riêng lớp, lịch sử thay đổi và yêu cầu làm lại theo quyền hiện có

#### Scenario: Chuyển khu vực
- **WHEN** người dùng chọn một khu vực khác trong chi tiết lớp
- **THEN** nội dung tương ứng được hiển thị, tiêu điểm và trạng thái chọn được công bố cho người dùng bàn phím và trình đọc màn hình

#### Scenario: Truy cập lớp trái quyền
- **WHEN** người dùng không có quyền xem lớp hoặc một tác vụ của chủ lớp
- **THEN** UI không hiển thị hành động quản lý trái vai trò và lỗi truy cập từ server được trình bày rõ, không tiết lộ dữ liệu lớp khác

### Requirement: Thiết kế và trạng thái có thể truy cập
Các màn lớp SHALL dùng font UI, màu/token và component state theo quy định Memap; SHALL dùng được ở màn hình nhỏ và lớn, với bàn phím và nội dung dài.

#### Scenario: Tương tác bàn phím
- **WHEN** người dùng Tab qua card, tab, nút và form rồi dùng Enter/Space phù hợp
- **THEN** thứ tự tiêu điểm hợp lý, focus-visible rõ và thao tác tương đương chuột; điều khiển disabled không nhận hành động

#### Scenario: Dữ liệu dài hoặc chưa tải xong
- **WHEN** tên lớp, mô tả, tên roadmap dài hoặc dữ liệu đang tải
- **THEN** nội dung không tràn khung, trạng thái loading/empty/error phân biệt được và không che thao tác chính

#### Scenario: Màn hình hẹp
- **WHEN** chi tiết lớp hiển thị ở breakpoint nhỏ nhất được hỗ trợ
- **THEN** điều hướng, card và hành động vẫn đọc và thao tác được, không cần cuộn ngang trang
