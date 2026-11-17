# Spec Delta

## Purpose

Cho phép người học đính kèm ảnh vào câu trả lời Community một cách an toàn, cùng quy tắc nguồn ảnh với bài viết.

## ADDED Requirements

### Requirement: Trả lời có thể chứa ảnh đã upload
Câu trả lời định dạng HTML MUST chấp nhận ảnh có nguồn là đường dẫn file storage dạng `/storage/file/<24 ký tự hex>/access`, tối đa 3 ảnh mỗi câu trả lời. Ảnh có nguồn khác MUST bị loại khi lưu, và hệ thống MUST lọc lại ở cả backend lẫn khi hiển thị. Câu trả lời PLAIN cũ MUST hiển thị như trước.

#### Scenario: Trả lời kèm ảnh hợp lệ
- **WHEN** người dùng đã đăng nhập gửi câu trả lời HTML chứa 2 ảnh có nguồn storage hợp lệ trên bài đã duyệt
- **THEN** câu trả lời được lưu kèm 2 ảnh và mọi người xem được bài đều thấy ảnh

#### Scenario: Nguồn ảnh bên ngoài bị loại
- **WHEN** câu trả lời chứa `<img src="https://evil.example/x.png">` hoặc ảnh `data:`
- **THEN** ảnh đó bị loại khỏi nội dung đã lưu và không có yêu cầu nào tới nguồn ngoài khi hiển thị

#### Scenario: Quá số ảnh
- **WHEN** câu trả lời chứa 4 ảnh hợp lệ
- **THEN** hệ thống từ chối với lỗi dữ liệu không hợp lệ và giao diện báo "A reply can contain at most 3 images."

#### Scenario: Trả lời cũ không đổi
- **WHEN** hiển thị một câu trả lời PLAIN có chuỗi `<img src=x onerror=...>`
- **THEN** chuỗi được hiển thị nguyên văn, không tạo phần tử ảnh

### Requirement: Soạn trả lời có ảnh
Ô soạn và ô sửa trả lời MUST cho chọn ảnh, kéo thả và dán ảnh; MUST hiển thị trạng thái đang tải và lỗi tải; MUST không cho gửi khi còn ảnh đang tải hoặc tải lỗi. Lỗi gửi MUST giữ nguyên nội dung và ảnh đã soạn.

#### Scenario: Ảnh đang tải
- **WHEN** người dùng chọn một ảnh và upload chưa xong
- **THEN** nút "Post reply" bị khóa cho tới khi ảnh tải xong hoặc bị gỡ

#### Scenario: Upload lỗi
- **WHEN** upload ảnh thất bại
- **THEN** ô soạn hiện lỗi kèm nút thử lại hoặc gỡ ảnh, và không báo câu trả lời đã gửi

### Requirement: Kiểm duyệt áp dụng cho ảnh trong trả lời
Ảnh trong câu trả lời bị ẩn hoặc bị xóa MUST không còn hiển thị cho người khác, cùng quy tắc với nội dung chữ của câu trả lời.

#### Scenario: Trả lời có ảnh bị ẩn
- **WHEN** admin ẩn một câu trả lời có ảnh
- **THEN** người không phải tác giả chỉ thấy "Removed by a moderator" và không nhận được đường dẫn ảnh trong phản hồi API
