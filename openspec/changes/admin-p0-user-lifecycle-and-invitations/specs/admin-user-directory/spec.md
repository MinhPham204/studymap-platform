# Spec Delta

## Purpose

Cung cấp cho quản trị viên danh bạ và chi tiết tài khoản đáng tin cậy để tra cứu người dùng ở quy mô lớn mà không làm sai trạng thái, vai trò hoặc tổng số sau lọc.

## ADDED Requirements

### Requirement: Danh sách người dùng có quyền và phân trang server
Hệ thống SHALL chỉ cho admin đọc danh sách người dùng theo trang, kích thước trang và bộ lọc được kiểm tra hợp lệ; `totalElements` và `totalPages` SHALL phản ánh toàn bộ tập sau lọc, không chỉ các dòng trên trang hiện tại.

#### Scenario: Chuyển trang trên tập lớn
- **WHEN** admin lọc `TEACHER` và yêu cầu trang thứ hai của tập có nhiều hơn một trang
- **THEN** hệ thống trả đúng trang đã yêu cầu cùng tổng số sau lọc và UI cho phép chuyển tiếp/lùi theo tổng đó

#### Scenario: Tìm kiếm và lọc kết hợp
- **WHEN** admin nhập email và chọn vai trò, trạng thái
- **THEN** kết quả và tổng số chỉ gồm tài khoản thỏa cả ba điều kiện; thay bộ lọc đưa UI về trang đầu

#### Scenario: Trang hoặc tham số không hợp lệ
- **WHEN** admin gửi trang/kích thước/bộ lọc không hợp lệ
- **THEN** API trả lỗi xác định và UI không trình bày trang rỗng như kết quả thành công

#### Scenario: Người không có quyền admin
- **WHEN** người dùng không có quyền admin gọi API danh sách trực tiếp
- **THEN** yêu cầu bị từ chối và không trả dữ liệu tài khoản

### Requirement: Trường hiển thị lấy từ dữ liệu thật
Hệ thống SHALL trả và hiển thị định danh ổn định, tên, email, vai trò, trạng thái và ngày tham gia từ Profile; trường chưa có dữ liệu SHALL được biểu diễn là chưa có, không tự gán `ACTIVE` hoặc một ngày giả.

#### Scenario: Tài khoản đã vô hiệu hóa
- **WHEN** admin xem danh sách có tài khoản `REMOVED`
- **THEN** dòng đó hiển thị trạng thái `REMOVED`, không hiển thị `ACTIVE`

#### Scenario: Ngày tham gia chưa có
- **WHEN** bản ghi không có `joinAt`
- **THEN** UI biểu diễn là chưa có ngày và không suy từ thời điểm tải trang

### Requirement: Chi tiết tài khoản theo cùng định danh
Hệ thống SHALL cho admin mở chi tiết bằng định danh được trả ở danh sách và SHALL trả lỗi rõ khi tài khoản không tồn tại; dữ liệu chi tiết không chứa mật khẩu, token hoặc secret.

#### Scenario: Mở chi tiết từ danh sách
- **WHEN** admin mở một dòng người dùng
- **THEN** chi tiết thuộc đúng người dùng đó và khớp vai trò/trạng thái hiện tại của Profile

#### Scenario: Không có quyền đọc chi tiết
- **WHEN** người dùng không có quyền admin truy cập trực tiếp chi tiết bằng ID
- **THEN** hệ thống từ chối mà không trả thông tin cá nhân
