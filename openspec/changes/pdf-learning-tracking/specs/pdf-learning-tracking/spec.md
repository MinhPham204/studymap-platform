# PDF learning specification

## Purpose

Cho người học xác nhận hoàn thành PDF Published theo quyền và lưu evidence có thể phục hồi theo scope và revision.

## ADDED Requirements

### Requirement: Xác nhận PDF thủ công
STUDENT và TEACHER có quyền học MUST được nhấn Complete trên PDF Published. Backend MUST kiểm tra quyền, resource, scope và revision rồi lưu evidence idempotent. Không yêu cầu cuộn cuối, PDF zone, dwell hoặc reading heartbeat.

#### Scenario: Xác nhận PDF
- **WHEN** người học hợp lệ nhấn Complete
- **THEN** server lưu SELF_CONFIRMED và trả evidence của revision hiện hành

#### Scenario: Xác nhận lại
- **WHEN** PDF đã có completion evidence
- **THEN** server giữ timestamp và loại evidence đã lưu

#### Scenario: Truy cập bị thu hồi
- **WHEN** người gọi không còn quyền hoặc resource không thuộc Published hiện hành
- **THEN** server từ chối ghi và không tiết lộ nội dung riêng

### Requirement: PDF reader hiển thị trạng thái xác thực
Reader MUST giữ continuous scrolling, lazy rendering và page navigation; MUST tải evidence trước khi cho Complete và chỉ hiển thị Done sau server xác nhận. Mở hoặc cuộn không ghi completion.

#### Scenario: Mở lại PDF
- **WHEN** người học mở PDF đã Complete
- **THEN** UI hiển thị completion theo evidence đã lưu

### Requirement: Evidence PDF tham gia node completion
PDF completion MUST không bỏ qua các điều kiện bắt buộc khác; backend MUST tổng hợp node completion theo Published và scope tương ứng.

#### Scenario: PDF hoàn thành trước activity
- **WHEN** PDF đã Complete nhưng activity bắt buộc chưa đạt
- **THEN** node chưa Done

### Requirement: Giữ video tracking hiện hành
Thay đổi PDF MUST NOT thay thế hoặc vô hiệu hóa video tracking hiện hành.

#### Scenario: Video trong cùng node
- **WHEN** learner xem video và hoàn thành PDF
- **THEN** video evidence tiếp tục tuân theo video tracking hiện hành độc lập với PDF
