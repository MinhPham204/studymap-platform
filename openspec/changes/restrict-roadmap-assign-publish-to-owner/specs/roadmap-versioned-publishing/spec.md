# Spec Delta

## MODIFIED Requirements

### Requirement: Quyền truy cập Draft và Published được kiểm tra
Hệ thống MUST kiểm tra quyền của người gọi trước khi đọc hoặc thay đổi Draft, Publish Published hiện hành, hoặc đọc Published; truy cập trái quyền MUST bị từ chối mà không làm thay đổi dữ liệu. Publish và việc xem trước tác động Publish MUST chỉ dành cho chủ roadmap; quyền `EDIT` MUST NOT đủ.

#### Scenario: Người không có quyền yêu cầu Publish
- **WHEN** người gọi không phải chủ roadmap, kể cả người có quyền `EDIT`, gửi yêu cầu Publish
- **THEN** hệ thống từ chối yêu cầu và không thay đổi Published

#### Scenario: Người đồng biên soạn xem trước tác động Publish
- **WHEN** người chỉ có quyền `EDIT` yêu cầu xung đột hoặc tác động tới bài riêng của lớp trước Publish
- **THEN** hệ thống từ chối và không trả dữ liệu lớp

#### Scenario: Chủ roadmap Publish
- **WHEN** chủ roadmap gửi yêu cầu Publish hợp lệ
- **THEN** hệ thống thực hiện Publish theo các quy tắc checkpoint hiện hành

#### Scenario: Người không có quyền đọc Draft
- **WHEN** người gọi không có quyền xem Draft yêu cầu đọc Draft
- **THEN** hệ thống từ chối yêu cầu và không trả nội dung Draft
