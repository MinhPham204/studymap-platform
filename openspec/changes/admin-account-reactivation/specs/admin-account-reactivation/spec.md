# Spec Delta

## Purpose

Cho phép Admin khôi phục tài khoản đã bị vô hiệu hóa bằng cách đồng bộ trạng thái Profile và danh tính Keycloak, đồng thời cập nhật giao diện và lưu lịch sử thao tác.

## ADDED Requirements

### Requirement: Admin kích hoạt lại tài khoản đã vô hiệu hóa
Hệ thống SHALL cho phép Admin chuyển tài khoản `REMOVED` về `ACTIVE` và bật đăng nhập Keycloak trước khi báo thành công. API SHALL từ chối tài khoản `BANED` và người gọi không có quyền Admin.

#### Scenario: Kích hoạt tài khoản thành công
- **WHEN** Admin xác nhận Activate một tài khoản `REMOVED`
- **THEN** Keycloak được bật, Profile chuyển sang `ACTIVE`, API trả trạng thái mới và ghi audit `REMOVED → ACTIVE`

#### Scenario: Khôi phục thất bại giữa các hệ thống
- **WHEN** Keycloak hoặc Profile không thể hoàn tất cập nhật trạng thái
- **THEN** API không báo thành công, ghi nhận lỗi an toàn và bù trạng thái Keycloak nếu Profile không lưu được

#### Scenario: Trạng thái không được phép hoặc ID không tồn tại
- **WHEN** Admin yêu cầu Activate tài khoản `BANED`, tài khoản không tồn tại, hoặc người không phải Admin gọi API
- **THEN** API từ chối có kiểm soát và không biến tài khoản thành `ACTIVE`

#### Scenario: Yêu cầu Activate lặp
- **WHEN** Admin kích hoạt tài khoản đã `ACTIVE`
- **THEN** API trả trạng thái hiện tại idempotent và không tạo audit thành công trùng

### Requirement: UI chỉ hiển thị thao tác phù hợp với trạng thái
Giao diện Admin User Management SHALL hiển thị Deactivate cho tài khoản `ACTIVE`, Activate cho tài khoản `REMOVED`, và không hiển thị hai thao tác cùng lúc. Tài khoản `BANED` không có thao tác Activate.

#### Scenario: Tài khoản Active
- **WHEN** Admin xem tài khoản `ACTIVE` trong bảng hoặc chi tiết
- **THEN** chỉ có thao tác Deactivate với tooltip và kiểu cảnh báo

#### Scenario: Tài khoản Deactivated
- **WHEN** Admin xem tài khoản `REMOVED` trong bảng hoặc chi tiết
- **THEN** chỉ có thao tác Activate với tooltip và kiểu tích cực

#### Scenario: Tài khoản Banned
- **WHEN** Admin xem tài khoản `BANED`
- **THEN** không có Activate hoặc Deactivate

### Requirement: Mutation được xác nhận, chống gửi trùng và đồng bộ giao diện
UI SHALL xác nhận rõ hành động, thể hiện trạng thái đang xử lý, chặn request lặp và cập nhật bảng/chi tiết sau thành công mà không tải lại trang hoặc làm mất filter, tìm kiếm hay trang hiện tại.

#### Scenario: Admin hủy xác nhận
- **WHEN** Admin hủy dialog Activate hoặc Deactivate
- **THEN** không gửi request và dữ liệu đang hiển thị không đổi

#### Scenario: Thao tác hoàn tất
- **WHEN** API xác nhận Activate hoặc Deactivate thành công
- **THEN** UI cập nhật status và action tương ứng, hiển thị thông báo thành công, đồng thời giữ trạng thái tìm kiếm/lọc/phân trang

#### Scenario: Request đang xử lý hoặc gặp lỗi
- **WHEN** Admin gửi liên tiếp cùng thao tác hoặc API trả lỗi
- **THEN** UI không gửi request trùng, hiển thị loading đến khi kết thúc và báo lỗi mà không cập nhật giả trạng thái
