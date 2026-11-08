# Thay đổi đặc tả

## ADDED Requirements

### Requirement: Category thuộc một group
Mỗi category đang hoạt động MUST thuộc một group đang hoạt động. Category hiện có chưa có group MUST tiếp tục dùng được trong nhóm `Chưa phân nhóm` cho đến khi được gán nhóm.

#### Kịch bản: Tạo category trong một group
- **WHEN** admin tạo category và chọn group
- **THEN** category xuất hiện trong group đó và ID category vẫn dùng được khi tạo roadmap

#### Kịch bản: Đọc category cũ
- **WHEN** category được tạo trước khi có group nên chưa có tham chiếu group
- **THEN** category vẫn đọc được và xuất hiện trong `Chưa phân nhóm`

### Requirement: Admin quản lý group và category
Admin MUST quản lý group và category trong giao diện hai cột, có thể tạo/sửa group, tạo/sửa/xóa category gắn với group. Không được xóa group còn category hoạt động.

#### Kịch bản: Duyệt một group
- **WHEN** admin chọn một group
- **THEN** cột bên phải chỉ liệt kê category thuộc group đó cùng số lượng

#### Kịch bản: Xóa group còn category
- **WHEN** admin cố xóa group vẫn có category hoạt động
- **THEN** thao tác bị từ chối kèm giải thích và category không bị thay đổi

#### Kịch bản: Dialog tạo category
- **WHEN** admin chọn thêm category
- **THEN** dialog gọn yêu cầu tên và group, đồng thời hiển thị lỗi xác thực/API

### Requirement: Bộ chọn category roadmap có tìm kiếm và phân nhóm
Form tạo roadmap của giáo viên/admin MUST có popover tại chỗ, hỗ trợ tìm kiếm và accordion theo group; khi chọn, form hiển thị category và gửi ID hiện có.

#### Kịch bản: Tìm kiếm giữa các group
- **WHEN** giáo viên hoặc admin tìm category
- **THEN** category khớp vẫn hiển thị trong group tương ứng và group không liên quan được ẩn

#### Kịch bản: Chọn category
- **WHEN** người dùng chọn category trong một group đang mở
- **THEN** popover đóng, form hiển thị category đã chọn và gửi category ID hiện có

#### Kịch bản: Không tải được category
- **WHEN** API category lỗi hoặc không trả category nào
- **THEN** form thông báo đúng trạng thái lỗi/rỗng và có thể thử lại khi tải lỗi
