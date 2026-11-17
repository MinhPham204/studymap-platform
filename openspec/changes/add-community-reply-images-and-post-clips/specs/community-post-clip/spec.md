# Spec Delta

## Purpose

Cho phép bài viết Community kèm một clip ngắn có giới hạn, được kiểm tra ở server và đi qua cùng luồng duyệt bài.

## ADDED Requirements

### Requirement: Giới hạn clip của bài viết
Một bài viết MUST có tối đa một clip. Clip MUST là file do chính tác giả upload, có loại `video/mp4`, kích thước không quá 50MB và thời lượng không quá 60 giây. Hệ thống MUST kiểm tra các điều kiện này ở server khi tạo bài và khi sửa bài; dữ liệu do client gửi về loại, kích thước hay thời lượng MUST không được tin.

#### Scenario: Tạo bài kèm clip hợp lệ
- **WHEN** tác giả tạo bài với clip MP4 25MB dài 40 giây do chính mình upload
- **THEN** bài được tạo ở trạng thái chờ duyệt và lưu clip

#### Scenario: Clip quá dung lượng
- **WHEN** tác giả gửi bài với clip 60MB
- **THEN** hệ thống từ chối với lỗi nêu giới hạn 50MB và không tạo bài

#### Scenario: Clip quá dài
- **WHEN** storage báo thời lượng clip là 75 giây
- **THEN** hệ thống từ chối với lỗi nêu giới hạn 60 giây

#### Scenario: Không đọc được thời lượng
- **WHEN** storage không trả được thời lượng của file
- **THEN** hệ thống từ chối clip và báo cần file MP4 hợp lệ

#### Scenario: Sai loại file hoặc file của người khác
- **WHEN** tác giả gửi `videoFileId` trỏ tới file ảnh, file WebM, file không tồn tại hoặc file do người khác upload
- **THEN** hệ thống từ chối và không lưu tham chiếu

#### Scenario: Client cũ không gửi clip
- **WHEN** client gửi yêu cầu tạo/sửa bài không có trường clip
- **THEN** bài được xử lý như trước; khi sửa, clip đang có được giữ nguyên

### Requirement: Clip đi qua luồng duyệt
Clip MUST là một phần nội dung được duyệt. Bài mới kèm clip MUST chờ duyệt như bài thường. Thêm, đổi hoặc gỡ clip trên bài đã duyệt MUST tạo bản sửa chờ duyệt, và clip đang hiển thị MUST giữ nguyên tới khi bản sửa được duyệt. Hàng chờ admin MUST cho xem clip đề xuất và clip đang hiển thị.

#### Scenario: Đổi clip trên bài đã duyệt
- **WHEN** tác giả đổi clip của bài đã duyệt
- **THEN** người khác vẫn thấy clip cũ, tác giả thấy banner bản sửa chờ duyệt, admin thấy cả hai clip trong hàng chờ

#### Scenario: Gỡ clip
- **WHEN** tác giả gỡ clip khỏi bài đã duyệt và bản sửa được duyệt
- **THEN** bài không còn clip với mọi người

### Requirement: Hiển thị và soạn clip
Trang chi tiết MUST hiển thị clip bằng trình phát có điều khiển, không tự phát. Card ở danh sách MUST cho biết bài có clip. Composer MUST kiểm tra loại, kích thước và thời lượng trước khi upload để báo lỗi sớm, MUST hiển thị tiến trình upload và cho gỡ clip; lỗi upload hoặc lỗi lưu MUST không làm mất nội dung đã soạn.

#### Scenario: Chọn file quá giới hạn
- **WHEN** người dùng chọn file MP4 70MB hoặc dài 2 phút
- **THEN** composer báo lỗi ngay và không upload

#### Scenario: Xem clip
- **WHEN** người xem mở bài đã duyệt có clip
- **THEN** trình phát hiển thị với điều khiển phát/tạm dừng/tua và không tự phát

#### Scenario: Clip không phát được
- **WHEN** file clip không còn truy cập được
- **THEN** vị trí clip hiện thông báo "Video unavailable" thay vì trình phát lỗi trống
