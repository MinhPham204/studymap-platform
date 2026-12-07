# roadmap-node-resource-presentation Specification Delta

## Modified Requirements

### Requirement: Người học thấy tài liệu ngay tại node
Khi người có quyền xem mở Topic hoặc Resource node, hệ thống MUST hiển thị tài liệu của node trong section Resources của Learning Workspace theo Published hiện hành, theo `order`, với tiêu đề, loại, mục đích và dấu hiệu bắt buộc/tham khảo. Danh mục toàn roadmap MAY tiếp tục tổng hợp cùng dữ liệu nhưng MUST không là đường duy nhất để xem tài liệu node.

#### Scenario: Topic có tài liệu
- **WHEN** người học mở section Resources của Topic có PDF và URL trong Published hiện hành
- **THEN** workspace hiển thị hai tài liệu theo thứ tự đã lưu và cho mở theo quyền hiện hành

#### Scenario: Resource node có tài liệu
- **WHEN** người học mở section Resources của Resource node trong Published hiện hành
- **THEN** họ mở được danh sách đầy đủ của chính node đó; liên kết tài liệu trên thẻ node vẫn hoạt động

#### Scenario: Node chưa có tài liệu
- **WHEN** node Published không có tài liệu
- **THEN** section Resources hiển thị trạng thái rỗng rõ ràng mà không hiện tài liệu của node khác

#### Scenario: Draft chưa Publish
- **WHEN** giáo viên thêm, sửa, sắp xếp hoặc gỡ tài liệu trong Draft nhưng chưa Publish
- **THEN** workspace learner và danh mục toàn roadmap tiếp tục hiển thị Published cũ
