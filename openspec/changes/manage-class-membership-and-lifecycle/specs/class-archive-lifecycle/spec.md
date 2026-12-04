# Spec Delta

## Purpose

Cho phép giáo viên lưu trữ và khôi phục lớp mà giữ nguyên membership, allocation và lịch sử học, đồng thời ngăn thao tác mới hoặc xóa dữ liệu phụ thuộc không an toàn.

## ADDED Requirements

### Requirement: Class có lifecycle state tương thích dữ liệu cũ
Class SHALL có trạng thái ACTIVE hoặc ARCHIVED và archivedAt khi lưu trữ. Class cũ thiếu trạng thái MUST được xử lý là ACTIVE; archive/restore SHALL giữ nguyên Class ID.

#### Scenario: Class record cũ
- **WHEN** lớp được tải nhưng không có lifecycle status
- **THEN** hệ thống xử lý lớp là ACTIVE

#### Scenario: Archive và restore
- **WHEN** chủ lớp lưu trữ rồi khôi phục lớp
- **THEN** lớp dùng lại cùng Class ID và giữ membership, enrollment, allocation, schedule, activity và learning data

### Requirement: Archived Class không nhận thao tác mới
Archived Class SHALL chặn student join, allocation mới, schedule/activity/membership mutations thông thường và các learning writes mới; Teacher SHALL được đọc thông tin, roster và lịch sử rồi restore lớp.

#### Scenario: Student mới tham gia
- **WHEN** Student dùng code hợp lệ để tham gia Archived Class
- **THEN** hệ thống từ chối kể cả Enrollment trước archive đang mở

#### Scenario: Teacher thử chỉnh sửa Archived Class
- **WHEN** Teacher thử giao Roadmap, sửa schedule/activity hoặc quản lý membership thông thường trong Archived Class
- **THEN** hệ thống từ chối và lớp chỉ giữ ở chế độ đọc lịch sử/restore

#### Scenario: Active Student mở Archived Class
- **WHEN** Student có membership ACTIVE mở Archived Class
- **THEN** Student chỉ xem thông tin và kết quả cá nhân được phép, có thể rời lớp, và không thể ghi learning data mới

### Requirement: Quiz Attempt trước Archive có ngoại lệ giới hạn
Quiz Attempt hợp lệ bắt đầu trước archivedAt MAY được submit trong thời hạn hiện hành nếu attempt thuộc đúng Student và allocation/activity, attempt identity/snapshot còn hợp lệ và membership vẫn ACTIVE. Quyền này MUST không mở các learning write khác.

#### Scenario: Attempt hợp lệ đang diễn ra
- **WHEN** Student ACTIVE submit attempt đã bắt đầu trước archivedAt và còn trong time limit
- **THEN** hệ thống chấp nhận submit và grading hợp lệ có thể hoàn tất sau archive

#### Scenario: Attempt bắt đầu sau Archive
- **WHEN** Student thử bắt đầu Quiz mới trong Archived Class
- **THEN** hệ thống từ chối

#### Scenario: Membership kết thúc trước khi submit
- **WHEN** Student LEFT hoặc REMOVED submit Quiz Attempt đã bắt đầu trước archive
- **THEN** hệ thống từ chối submit

### Requirement: Archive giữ deadline history đúng mốc
Historical overdue của Archived Class MUST tham chiếu archivedAt để việc xem lại sau này không biến công việc chưa tới hạn tại thời điểm archive thành overdue.

#### Scenario: Hạn hoàn thành sau archive
- **WHEN** Teacher xem lớp đã archive sau thời điểm deadline nhưng deadline nằm sau archivedAt
- **THEN** hệ thống không tính nhiệm vụ đó là overdue chỉ do thời gian trôi qua sau archive

### Requirement: Permanent Delete được bảo vệ
Hệ thống SHALL chỉ cho phép permanent delete khi backend xác minh tại thời điểm xóa rằng lớp chưa có membership, allocation, activity, learning record, legacy data hoặc protected file reference. Yêu cầu xóa MUST xác nhận tên lớp; dependency không xác minh được MUST làm thao tác bị từ chối, không cascade-delete.

#### Scenario: Lớp trống và không có dependency
- **WHEN** Owner xác nhận chính xác tên lớp và backend xác minh không có dependency cần bảo toàn
- **THEN** lớp được xóa theo thao tác có bảo vệ concurrency

#### Scenario: Có membership hoặc dữ liệu phụ thuộc
- **WHEN** Owner yêu cầu xóa lớp có membership, allocation, activity, learning record, legacy data hoặc protected file reference
- **THEN** hệ thống từ chối và hướng Owner sử dụng Archive

#### Scenario: Không thể chứng minh lớp an toàn để xóa
- **WHEN** bất kỳ dependency nào chưa được kiểm tra hoặc trạng thái/race với writer không thể bảo đảm
- **THEN** hệ thống từ chối permanent delete và không xóa dây chuyền dữ liệu
