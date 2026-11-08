# Spec Delta

## Purpose

Cho phép quản trị viên vô hiệu hóa đúng tài khoản với kết quả có thể kiểm chứng, chặn sử dụng ngay sau khi hoàn tất và tra cứu được lịch sử thao tác mà không xóa dữ liệu người dùng.

## ADDED Requirements

### Requirement: Vô hiệu hóa đúng tài khoản sau xác nhận
Hệ thống SHALL yêu cầu xác nhận rõ tài khoản đích trước khi vô hiệu hóa; định danh dùng cho chi tiết và thao tác SHALL cùng chỉ một tài khoản. Chỉ admin được thực hiện; thao tác không xóa hồ sơ hoặc dữ liệu học tập.

#### Scenario: Vô hiệu hóa thành công
- **WHEN** admin xác nhận vô hiệu hóa một tài khoản `ACTIVE`
- **THEN** tài khoản đích chuyển sang `REMOVED`, UI đọc lại trạng thái thật và không hiển thị tài khoản khác là đích thao tác

#### Scenario: Hủy xác nhận
- **WHEN** admin đóng hoặc từ chối hộp xác nhận
- **THEN** không có request vô hiệu hóa và trạng thái tài khoản không đổi

#### Scenario: Người không có quyền admin
- **WHEN** người dùng không có quyền admin gọi API vô hiệu hóa trực tiếp
- **THEN** hệ thống từ chối và không thay đổi trạng thái

#### Scenario: ID không tồn tại hoặc thao tác lặp
- **WHEN** ID đích không tồn tại hoặc tài khoản đã `REMOVED`
- **THEN** API trả kết quả xác định, không vô hiệu hóa tài khoản khác và không tạo lịch sử thành công giả

### Requirement: Chặn phiên đang mở sau vô hiệu hóa
Sau khi API báo vô hiệu hóa hoàn tất, hệ thống SHALL từ chối đăng nhập mới và các request được bảo vệ tiếp theo bằng phiên/token đã mở của tài khoản đó; UI SHALL không coi việc ẩn nút là biện pháp bảo vệ.

#### Scenario: Token cũ còn hạn
- **WHEN** tài khoản đã bị vô hiệu hóa gửi một request được bảo vệ với access token cấp trước đó còn hạn
- **THEN** request bị từ chối trước khi thực hiện hành động nghiệp vụ

#### Scenario: Tài khoản khác tiếp tục hoạt động
- **WHEN** một tài khoản khác còn `ACTIVE` gửi request hợp lệ
- **THEN** yêu cầu không bị chặn bởi trạng thái của tài khoản đã vô hiệu hóa

### Requirement: Bảo vệ admin hiện tại và admin cuối cùng
Hệ thống SHALL từ chối vô hiệu hóa tài khoản admin đang thực hiện thao tác và tài khoản admin `ACTIVE` cuối cùng; thao tác bị từ chối SHALL không đổi trạng thái hoặc tạo nhật ký thành công.

#### Scenario: Admin tự vô hiệu hóa
- **WHEN** admin yêu cầu vô hiệu hóa tài khoản của chính mình
- **THEN** API từ chối thao tác và tài khoản vẫn `ACTIVE`

#### Scenario: Admin cuối cùng
- **WHEN** admin yêu cầu vô hiệu hóa tài khoản admin `ACTIVE` cuối cùng
- **THEN** API từ chối thao tác và giữ lại ít nhất một admin `ACTIVE`

### Requirement: Kết quả và nhật ký thao tác có thể truy vết
Hệ thống SHALL ghi admin thực hiện, tài khoản đích, thời điểm, trạng thái trước/sau và kết quả của thao tác; admin có quyền SHALL xem được lịch sử này. Lỗi cập nhật danh tính hoặc hồ sơ SHALL không được báo là vô hiệu hóa hoàn tất.

#### Scenario: Xem lịch sử tài khoản
- **WHEN** admin mở chi tiết tài khoản đã vô hiệu hóa
- **THEN** UI hiển thị bản ghi thao tác tương ứng với người thực hiện, thời điểm và kết quả

#### Scenario: Bước cập nhật thất bại
- **WHEN** một bước vô hiệu hóa ở hệ thống danh tính, Profile hoặc chặn phiên thất bại
- **THEN** API không báo hoàn tất; trạng thái lỗi được lưu/hiển thị để xử lý lại mà không tạo thêm một lần vô hiệu hóa thành công giả

#### Scenario: Người không có quyền xem lịch sử
- **WHEN** người không có quyền admin yêu cầu lịch sử thao tác
- **THEN** hệ thống từ chối và không trả thông tin quản trị
