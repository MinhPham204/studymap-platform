# Spec Delta

## Purpose

Quản lý trạng thái tham gia lớp bền vững để lớp phân biệt được học sinh hiện tại và cựu học sinh, đồng thời thu hồi quyền truy cập học tập khi membership kết thúc mà vẫn giữ lịch sử.

## ADDED Requirements

### Requirement: Membership được lưu bền vững
Hệ thống SHALL giữ membership sau khi học sinh rời lớp hoặc giáo viên gỡ học sinh, đồng thời lưu trạng thái ACTIVE, LEFT hoặc REMOVED cùng thời điểm chuyển trạng thái. Membership cũ thiếu trạng thái MUST được xem là ACTIVE.

#### Scenario: Dữ liệu membership cũ
- **WHEN** hệ thống đọc membership hiện có nhưng chưa có trạng thái
- **THEN** membership được xử lý là ACTIVE và enrollmentId cũ được giữ nguyên

#### Scenario: Học sinh rời lớp
- **WHEN** Student chủ động rời một lớp đang hoạt động
- **THEN** membership chuyển thành LEFT, được giữ để tra cứu lịch sử và quyền class learning bị thu hồi

#### Scenario: Giáo viên gỡ học sinh
- **WHEN** Teacher gỡ Student khỏi lớp đang hoạt động
- **THEN** membership chuyển thành REMOVED, được giữ lại và Student không thể tự tham gia lại

### Requirement: Rejoin và restore membership
Hệ thống SHALL chỉ cho phép rejoin/restore theo trạng thái membership, Class lifecycle và Enrollment policy hiện hành; thao tác khôi phục MUST giữ logical membership và lịch sử học nhưng cấp enrollmentId mới.

#### Scenario: Student rejoin sau khi tự rời
- **WHEN** Student có membership LEFT gửi code hợp lệ trong lớp ACTIVE có Enrollment mở
- **THEN** membership hiện có chuyển thành ACTIVE với enrollmentId mới, không tạo record trùng và không xóa learning records

#### Scenario: Student không thể tự khôi phục sau khi bị gỡ
- **WHEN** Student có membership REMOVED thử tham gia bằng Class Code
- **THEN** hệ thống từ chối và yêu cầu Teacher có quyền quản lý khôi phục membership

#### Scenario: Teacher restore Removed Student
- **WHEN** Teacher sở hữu lớp ACTIVE khôi phục membership REMOVED
- **THEN** membership đó chuyển thành ACTIVE với enrollmentId mới kể cả khi Enrollment đóng, không khôi phục Group membership cũ

### Requirement: Quyền truy cập phụ thuộc Active Membership
Chỉ membership ACTIVE SHALL cấp class/allocation learning access và được tính trong current-member metrics. LEFT hoặc REMOVED MUST không được tạo learning writes mới hoặc nhận quyền qua group allocation legacy.

#### Scenario: Former Student thử ghi hoạt động học
- **WHEN** Student có trạng thái LEFT hoặc REMOVED gửi yêu cầu start, submit hoặc ghi learning progress qua lớp
- **THEN** hệ thống từ chối, kể cả attempt đã bắt đầu trước khi membership kết thúc

#### Scenario: Allocation legacy theo Group
- **WHEN** Former Student còn tham chiếu group cũ của một class allocation
- **THEN** Group membership cũ không khôi phục class/allocation learning access

### Requirement: Student và Teacher chỉ xem kết quả được phép
Teacher SHALL xem được historical results của Former Student trong lớp mình sở hữu; Student SHALL chỉ xem kết quả cá nhân theo quyền hiện có và MUST không xem result của học sinh khác.

#### Scenario: Teacher mở historical result
- **WHEN** Teacher sở hữu lớp có Former Student và mở kết quả học tập cũ của người đó
- **THEN** historical result và hồ sơ lớp được hiển thị mà không cấp quyền learning mới cho Former Student

#### Scenario: Student yêu cầu kết quả của peer
- **WHEN** Student yêu cầu historical result thuộc về Student khác trong cùng lớp
- **THEN** hệ thống từ chối truy cập
