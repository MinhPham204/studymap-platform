# Spec Delta

## MODIFIED Requirements

### Requirement: Thay tài nguyên trực tiếp trên Published
Chủ roadmap MUST được thay asset tại một attachment Quiz/Assignment/Flashcard trên Published hiện hành sau khi xem trước tác động và xác nhận. Người không phải chủ roadmap, kể cả người có quyền `EDIT`, MUST bị từ chối. Thao tác MUST chỉ thay attachment được chọn, giữ logical activity identity, không Publish thay đổi khác trong Draft và không sửa tài nguyên nguồn.

#### Scenario: Draft đang chứa thay đổi khác
- **WHEN** Draft có node mới chưa Publish và chủ roadmap thay Quiz Q bằng bản sao Q2 tại node N của Published
- **THEN** học sinh thấy Q2 ở N, không thấy node mới; Draft, Q và kết quả cũ không đổi

#### Scenario: Hai lớp cùng thấy bài chung
- **WHEN** hai allocations dùng Q chung trên Published và không có override riêng
- **THEN** sau xác nhận cả hai lớp thấy Q2 tại cùng vị trí và nhận thông báo theo lớp

#### Scenario: Lớp có override riêng
- **WHEN** lớp 2 đang dùng bài riêng thay Q
- **THEN** preview cho biết lớp 2 không bị patch Q chung tác động; override lớp 2 giữ nguyên và không nhận yêu cầu làm lại cho Q2

#### Scenario: Người sửa đồng thời hoặc trái quyền
- **WHEN** attachment đã đổi sau lúc mở preview, người gọi không phải chủ roadmap hoặc không được dùng Q2
- **THEN** hệ thống từ chối patch, giữ Published và không gửi thông báo thành công

#### Scenario: Thay Flashcard trực tiếp
- **WHEN** chủ roadmap xác nhận thay Flashcard F bằng bản sao F2 ở một attachment Published
- **THEN** học sinh bị tác động thấy F2 và nhận thông báo; Draft, F và attachment khác không đổi, không có lựa chọn yêu cầu làm lại
