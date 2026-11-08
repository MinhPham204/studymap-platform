# Spec Delta

## Purpose

Nhắc đúng người về hoạt động học bắt buộc còn thiếu và việc ngừng hoạt động trong từng lớp, bảo toàn quyền riêng tư khi thay đổi thành viên hoặc nội dung giao.

## ADDED Requirements

### Requirement: Nhắc học sinh theo deadline lúc 08 giờ
Hệ thống SHALL quét lúc 08:00 Asia/Bangkok, nhắc học sinh khi node còn thiếu hoạt động bắt buộc có hạn trong 24 giờ tới hoặc đã quá hạn.

#### Scenario: Còn thiếu bài bắt buộc
- **WHEN** tới lịch quét và hạn node còn 24 giờ hoặc ít hơn nhưng chưa quá hạn
- **THEN** học sinh đang được giao nhận cảnh báo sắp đến hạn.

#### Scenario: Bài đang chờ chấm hoặc toàn optional
- **WHEN** node đã hoàn thành theo D01, bao gồm assignment nộp chờ chấm
- **THEN** hệ thống không nhắc thiếu hoạt động.

### Requirement: Báo ngừng hoạt động cho giáo viên
Hệ thống SHALL gửi giáo viên cảnh báo khi học sinh trong lớp không có hoạt động học đủ 7 ngày, tính từ lần hoạt động cuối hoặc ngày gia nhập nếu muộn hơn.

#### Scenario: Không nhầm chấm bài là hoạt động học
- **WHEN** giáo viên chấm bài nhưng học sinh đã ngừng hoạt động đủ 7 ngày
- **THEN** cảnh báo inactive vẫn được gửi giáo viên lúc 08:00.

### Requirement: Chống gửi lặp và bảo vệ quyền hiện tại
Hệ thống SHALL lưu cảnh báo trước gửi, chống trùng khi retry và kiểm tra lại quyền/enrollment/nhóm/phiên bản/deadline. Nội dung riêng tư chỉ hiện qua API lớp được phân quyền.

#### Scenario: Redis lỗi rồi thành viên bị gỡ
- **WHEN** lần gửi lỗi và học sinh bị gỡ trước lần gửi lại
- **THEN** không gửi cảnh báo cũ và học sinh không đọc được chi tiết lớp.

#### Scenario: Hai lớp và thông báo lặp
- **WHEN** cùng học sinh có cảnh báo hai lớp hoặc một event được phát lại
- **THEN** cảnh báo giữ scope lớp, event lặp không tạo thêm thông báo và link mở đúng lớp.
