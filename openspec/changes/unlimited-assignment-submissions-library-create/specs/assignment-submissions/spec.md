# Spec Delta

## Purpose

Cho phép người học nộp Assignment nhiều lần trong đúng scope hiện hành, đồng thời giữ riêng từng round để xem lại lịch sử và xác định round mới nhất.

## ADDED Requirements

### Requirement: Assignment nhận không giới hạn round nộp
Người học MUST có thể tạo round nộp mới cho Assignment bất cứ lúc nào trong cửa sổ nộp hiện hành, kể cả khi round trước đang chờ chấm hoặc đã chấm. Mỗi lần submit MUST giữ nguyên round trước; round mới nhất MUST là trạng thái hiện hành của người học trong cùng activity và scope.

#### Scenario: Nộp lại khi round trước đang chờ chấm
- **WHEN** người học nộp Assignment lần nữa khi round trước đang chờ chấm
- **THEN** hệ thống lưu bài mới ở round riêng, giữ round đang chờ chấm và trả round mới làm trạng thái hiện hành

#### Scenario: Nộp lại sau khi round trước đã chấm
- **WHEN** người học nộp Assignment mới sau khi round trước đã được chấm
- **THEN** hệ thống lưu round mới riêng; điểm và feedback của round cũ không bị sửa, round mới là trạng thái hiện hành

#### Scenario: Round mới theo yêu cầu làm lại
- **WHEN** có yêu cầu làm lại của giáo viên cho activity hiện hành
- **THEN** lần nộp tiếp theo tạo round mới và hoàn tất đúng yêu cầu làm lại, không ghi đè round cũ

#### Scenario: Round mới thuộc scope/version khác
- **WHEN** người học cố nộp vào allocation, activity hoặc version không còn được phép nhận bài mới
- **THEN** hệ thống từ chối; các round lịch sử hiện có giữ nguyên

#### Scenario: Nộp lại sau khi hết cửa sổ nộp
- **WHEN** người học gửi round mới ngoài cửa sổ nộp đang áp dụng
- **THEN** hệ thống từ chối theo chính sách thời gian hiện hành và không tạo round
