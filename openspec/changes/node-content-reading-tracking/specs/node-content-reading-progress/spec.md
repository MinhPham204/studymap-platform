# Node content learning specification

## Purpose

Quy định xác nhận hoàn thành nội dung Published và cách evidence tham gia tổng hợp trạng thái node.

## ADDED Requirements

### Requirement: Hoàn thành nội dung bằng xác nhận
STUDENT và TEACHER có quyền học MUST được nhấn Complete để xác nhận nội dung Published hiện hành. Backend MUST kiểm tra quyền, node, context và revision, lưu evidence idempotent. Không yêu cầu cuộn cuối, manifest, segment, dwell hoặc reading heartbeat.

#### Scenario: Xác nhận nội dung
- **WHEN** người học hợp lệ nhấn Complete
- **THEN** server lưu và trả completion evidence theo revision và scope hiện hành

#### Scenario: Preview hoặc quyền bị thu hồi
- **WHEN** người dùng xem preview hoặc không còn quyền học
- **THEN** preview không tạo evidence và server từ chối yêu cầu ghi trái quyền

### Requirement: Tách evidence nội dung và completion node
Evidence nội dung MUST không tự bỏ qua requirements khác. Backend MUST tổng hợp content, resources và activities bắt buộc theo Published và context; optional không chặn, client không quyết định DONE.

#### Scenario: Còn thành phần bắt buộc
- **WHEN** nội dung đã Complete nhưng một activity hoặc resource bắt buộc chưa hoàn thành
- **THEN** node chưa Done

#### Scenario: Đủ thành phần
- **WHEN** tất cả requirement hiện hành trong personal hoặc allocation scope đã được xác nhận
- **THEN** backend ghi Done trong đúng scope

### Requirement: Giữ evidence và revision
Backend MUST giữ evidence hợp lệ theo revision hiện hành; Draft không đổi evidence. Nội dung Published thay đổi MUST xử lý theo revision contract và không tạo evidence giả từ vị trí đọc cũ.

#### Scenario: Nội dung thay revision
- **WHEN** Published content thay đổi
- **THEN** xác nhận cũ không tự chứng nhận revision mới và dữ liệu lịch sử được giữ
