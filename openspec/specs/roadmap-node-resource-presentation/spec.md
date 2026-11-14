# roadmap-node-resource-presentation Specification

## Purpose

Giáo viên quản lý tài liệu cùng bài học của node; người học mở node và thấy ngay tài liệu Published cần dùng mà không phải tìm trong danh mục toàn roadmap.

## Requirements

### Requirement: Người học thấy tài liệu ngay tại node
Khi người có quyền xem mở Topic hoặc Resource node, hệ thống MUST hiển thị tài liệu thuộc node đó từ Published hiện hành, theo `order`, với tiêu đề, loại, mục đích và dấu hiệu bắt buộc/tham khảo. Danh mục toàn roadmap MAY tiếp tục tổng hợp cùng dữ liệu nhưng MUST không là đường duy nhất để xem tài liệu node.

#### Scenario: Topic có tài liệu
- **WHEN** người học mở Topic node có PDF và URL trong Published hiện hành
- **THEN** panel của Topic hiển thị hai tài liệu theo thứ tự đã lưu và cho mở theo quyền hiện hành

#### Scenario: Resource node có tài liệu
- **WHEN** người học chọn Resource node trong Published hiện hành
- **THEN** họ mở được danh sách đầy đủ của chính node đó; liên kết tài liệu trên thẻ node vẫn hoạt động

#### Scenario: Node chưa có tài liệu
- **WHEN** node Published không có tài liệu
- **THEN** panel hiển thị trạng thái rỗng rõ ràng mà không hiện tài liệu của node khác

#### Scenario: Draft chưa Publish
- **WHEN** giáo viên thêm, sửa, sắp xếp hoặc gỡ tài liệu trong Draft nhưng chưa Publish
- **THEN** panel node của người học và danh mục toàn roadmap tiếp tục hiển thị Published cũ

### Requirement: Giáo viên quản lý tài liệu trong luồng biên tập node
Giáo viên có quyền sửa MUST quản lý tài liệu của Topic trong panel biên tập nội dung của Topic và tài liệu của Resource node trong một luồng quản lý tài liệu tương đương. Mỗi node MUST chỉ có một danh sách tài liệu được ghi vào Draft; các lối mở quản lý cùng dẫn tới danh sách đó. Người không có quyền sửa MUST không thay đổi được Draft.

#### Scenario: Biên tập Topic
- **WHEN** giáo viên mở Edit Content của Topic và thêm file hoặc URL, sửa metadata hoặc đổi thứ tự
- **THEN** tài liệu được ghi vào Draft của Topic đó; tải lại editor sau checkpoint vẫn thấy cùng danh sách

#### Scenario: Mở từ bảng thuộc tính
- **WHEN** giáo viên chọn Topic hoặc Resource node và bấm Manage Resources trong bảng thuộc tính
- **THEN** editor mở khu quản lý tài liệu của chính node đang chọn, không tạo một bản tài liệu khác

#### Scenario: Publish tài liệu
- **WHEN** giáo viên Publish checkpoint đã lưu
- **THEN** panel node và danh mục toàn roadmap cùng đọc tài liệu của Published mới

### Requirement: Xem và tải file theo quyền hiện hành
Các lối mở tài liệu từ panel node MUST áp cùng quyền và hành vi preview/download hiện có của Published, kể cả roadmap public/private và quyền bị thu hồi. Định dạng không hỗ trợ preview MUST có thông báo và lối tải khi người dùng có quyền. URL ngoài chỉ được mở khi hợp lệ.

#### Scenario: Khách xem roadmap public
- **WHEN** khách mở node trong roadmap public đã Publish
- **THEN** khách xem hoặc tải file Published được phép từ panel node

#### Scenario: Người ngoài roadmap private
- **WHEN** người ngoài yêu cầu panel hoặc file của roadmap private
- **THEN** metadata và bytes bị từ chối theo quyền roadmap/file

#### Scenario: Quyền bị thu hồi
- **WHEN** roadmap đổi sang private hoặc quyền người xem bị thu hồi sau khi panel đã mở
- **THEN** yêu cầu file tiếp theo bị từ chối; panel không coi URL đã hiển thị là quyền truy cập lâu dài
