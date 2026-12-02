# Spec Delta

## MODIFIED Requirements

### Requirement: Danh sách lớp theo vai trò
Trang danh sách lớp SHALL cho người dùng tìm lớp trong tập lớp họ được phép xem, lọc theo vai trò và lifecycle, đồng thời hiển thị card gọn có thông tin phù hợp với quyền.

#### Scenario: Giáo viên có nhiều lớp
- **WHEN** giáo viên mở danh sách và nhập từ khóa khớp tên một lớp
- **THEN** trang chỉ hiển thị lớp phù hợp trong tập đã tải, giữ đường mở lớp rõ ràng và cho xóa từ khóa

#### Scenario: Lọc lifecycle
- **WHEN** người dùng mở trang Classes
- **THEN** bộ lọc Active được chọn mặc định và có thể chuyển sang Archived hoặc All; bộ lọc kết hợp với search và role context

#### Scenario: Class card
- **WHEN** người dùng xem lớp trong grid hoặc list
- **THEN** card hiển thị generated avatar, màu lớp, tên, thông tin owner/teacher và số student/roadmap khi có quyền, không biến card thành dashboard thu nhỏ

#### Scenario: Học sinh chưa tham gia lớp
- **WHEN** học sinh không có lớp
- **THEN** trang hiển thị trạng thái rỗng và hành động tham gia lớp, không hiện hành động tạo lớp của giáo viên

#### Scenario: Danh sách lỗi
- **WHEN** tải danh sách lớp thất bại
- **THEN** trang báo lỗi dễ nhận biết và có hành động thử lại mà không trình bày trạng thái rỗng như kết quả thành công

### Requirement: Điều hướng chi tiết lớp
Class Detail SHALL lưu khu vực đang chọn trong URL. Teacher SHALL thấy Overview, Roadmaps, Students, Submissions và Settings; Student giữ Overview, Roadmaps, Deadlines, Submissions và Leaderboard khi setting hiện có bật. Groups, Announcements và Class Activity Log SHALL không xuất hiện trong navigation mới.

#### Scenario: Teacher chuyển khu vực
- **WHEN** teacher chọn Overview, Roadmaps, Students, Submissions hoặc Settings
- **THEN** nội dung tương ứng được hiển thị, URL phản ánh khu vực và trạng thái điều hướng được công bố cho bàn phím/trình đọc màn hình

#### Scenario: Mở trực tiếp và quay lại
- **WHEN** teacher tải trực tiếp URL của một khu vực hoặc dùng browser back/forward
- **THEN** khu vực tương ứng được khôi phục, các bộ lọc được hỗ trợ vẫn nằm trong URL và dữ liệu không lẫn classId khác

#### Scenario: Mở allocation
- **WHEN** người dùng chọn Manage trên roadmap được giao
- **THEN** Teacher mở workspace riêng của allocation; hành động Open roadmap for this class mở Published hiện tại trong allocation context

#### Scenario: Chuyển khu vực
- **WHEN** người dùng chọn một khu vực khác trong chi tiết lớp
- **THEN** nội dung tương ứng được hiển thị, tiêu điểm và trạng thái chọn được công bố cho người dùng bàn phím và trình đọc màn hình

#### Scenario: Student chuyển khu vực
- **WHEN** student mở Class Detail
- **THEN** Overview, Roadmaps, Deadlines, Submissions và Leaderboard khi được bật khả dụng theo hành vi hiện tại; teacher-only data không được tải

#### Scenario: Student refresh và browser history
- **WHEN** student tải trực tiếp một tab hoặc dùng browser back/forward
- **THEN** tab được khôi phục từ URL cùng class context, không tải dữ liệu teacher-only và không lẫn dữ liệu lớp khác

#### Scenario: Student mở tab quản trị
- **WHEN** student sửa URL để mở Students hoặc Settings
- **THEN** nội dung quản trị không được tải và backend tiếp tục từ chối mọi request trái quyền

#### Scenario: Truy cập khu vực teacher trái quyền
- **WHEN** student sửa URL để mở Students, Submissions hoặc Settings
- **THEN** dữ liệu teacher-only không được tải hoặc trả về; backend từ chối quyền thay vì chỉ ẩn link

#### Scenario: Truy cập lớp trái quyền
- **WHEN** người dùng không có quyền xem lớp hoặc một tác vụ của chủ lớp
- **THEN** UI không hiển thị hành động quản lý trái vai trò và lỗi truy cập từ server được trình bày rõ, không tiết lộ dữ liệu lớp khác

#### Scenario: Khu vực legacy hoãn
- **WHEN** người dùng mở Class Detail mới
- **THEN** Groups, Announcements và Class Activity Log không xuất hiện trong navigation; dữ liệu/API hiện hữu vẫn giữ nguyên

#### Scenario: Truy cập lớp trái quyền
- **WHEN** người dùng không có quyền xem lớp hoặc một tác vụ của chủ lớp
- **THEN** UI không hiển thị hành động quản lý trái vai trò và lỗi truy cập từ server được trình bày rõ, không tiết lộ dữ liệu lớp khác

## ADDED Requirements

### Requirement: Header lớp gọn
Class Detail SHALL giữ App Sidebar và dùng header gọn với breadcrumb, generated avatar, tên lớp, metadata cần thiết, mô tả phù hợp và context actions.

#### Scenario: Header lớp
- **WHEN** người dùng mở lớp
- **THEN** header không dùng banner lớn hoặc lặp hành động Edit class đã có trong Settings

### Requirement: Overview hiển thị progress cá nhân đúng phạm vi
Student Overview SHALL chỉ hiển thị tiến độ cá nhân trong các allocation hiện tại của class và SHALL phân biệt số 0 với chưa có dữ liệu.

#### Scenario: Student xem Overview
- **WHEN** student mở Overview
- **THEN** chỉ tiến độ cá nhân được hiển thị và không có dữ liệu của student khác hoặc self-learning ngoài lớp

#### Scenario: Student chưa có dữ liệu
- **WHEN** API không có progress cá nhân trong class
- **THEN** UI hiển thị trạng thái chưa có dữ liệu và không giả làm số 0 đã được tính

#### Scenario: Progress API lỗi
- **WHEN** không tải được progress cá nhân
- **THEN** UI phân biệt lỗi với trạng thái chưa có dữ liệu và cho phép thử lại

### Requirement: Bảo toàn legacy khi ẩn giao diện
Ẩn Groups, Announcements, Class Activity Log hoặc Learning Requirements khỏi workspace mới SHALL không xóa source, API, dữ liệu, quyền truy cập legacy hay thay đổi semantics học hiện tại.

#### Scenario: Allocation nhóm legacy
- **WHEN** allocation cũ đang nhắm một group
- **THEN** giao diện mới không chuyển group thành whole-class và backend tiếp tục kiểm tra quyền theo membership hiện hành

#### Scenario: Legacy requirement override
- **WHEN** allocation có requirement override được tạo trước khi UI cấu hình bị ẩn
- **THEN** hệ thống giữ nguyên override và completion behavior; UI không âm thầm xóa hoặc vô hiệu hóa nó

### Requirement: Tạo lớp nhanh và cài đặt theo khu vực
Tạo lớp SHALL dùng form đơn giản với tên, mô tả và preset color; thông tin lớp SHALL lưu riêng khỏi thao tác Enrollment.

#### Scenario: Tạo lớp
- **WHEN** teacher tạo lớp thành công
- **THEN** backend hiện tại sinh Class Code và giao diện mở Class Overview

#### Scenario: Lỗi lưu thông tin
- **WHEN** lưu Class Information thất bại
- **THEN** form giữ nguyên nội dung nhập và không báo đã lưu

#### Scenario: Enrollment operation riêng
- **WHEN** teacher đổi Enrollment hoặc regenerate Class Code
- **THEN** thao tác đó không ghi đè thông tin lớp chưa lưu
