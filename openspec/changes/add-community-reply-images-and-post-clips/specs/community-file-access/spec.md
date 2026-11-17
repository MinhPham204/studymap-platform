# Spec Delta

## Purpose

Xác định ai được mở file ảnh và clip gắn với nội dung Community, để file hiển thị đúng với người được xem nội dung và không lộ với người khác.

## ADDED Requirements

### Requirement: Quyền mở file theo nội dung Community
Một file không gắn roadmap MUST mở được (xem trực tiếp) khi file đó được tham chiếu bởi nội dung Community mà người yêu cầu được phép xem: bài hoặc câu trả lời đã duyệt, chưa xóa, chưa bị ẩn, với mọi người kể cả khách; hoặc nội dung chưa duyệt/bị ẩn khi người yêu cầu là tác giả. Chủ file MUST luôn mở được file của mình. Các trường hợp khác MUST bị từ chối. Quyền đối với file gắn roadmap MUST không đổi.

#### Scenario: Khách xem ảnh bài đã duyệt
- **WHEN** khách mở đường dẫn ảnh nằm trong một bài đã duyệt
- **THEN** file được trả về

#### Scenario: Người khác xem clip của bài chờ duyệt
- **WHEN** người dùng không phải tác giả mở đường dẫn clip của bài đang chờ duyệt
- **THEN** yêu cầu bị từ chối (403)

#### Scenario: File không được tham chiếu
- **WHEN** người dùng mở file của người khác không gắn roadmap và không nằm trong nội dung Community nào
- **THEN** yêu cầu bị từ chối (403)

#### Scenario: Nội dung bị ẩn
- **WHEN** admin ẩn câu trả lời có ảnh và một người khác mở đường dẫn ảnh đó
- **THEN** yêu cầu bị từ chối (403), còn tác giả vẫn mở được

#### Scenario: File roadmap không đổi
- **WHEN** người dùng mở file gắn roadmap
- **THEN** kết quả giống như trước change này

#### Scenario: roadmap-service không trả lời
- **WHEN** storage không gọi được kiểm tra Community
- **THEN** storage từ chối truy cập (không mở file khi chưa xác minh được)

### Requirement: Upload có mục đích Community
Storage MUST nhận tham số upload tùy chọn `purpose=COMMUNITY`. Khi có tham số này, storage MUST từ chối file không thuộc `image/png`, `image/jpeg`, `image/webp` (tối đa 5MB) hoặc `video/mp4` (tối đa 50MB), kiểm theo dung lượng thật nhận được, và MUST từ chối khi kèm `roadmapId`. Giá trị `purpose` không được định nghĩa MUST bị từ chối. Khi không có tham số, hành vi upload MUST không đổi so với trước.

#### Scenario: Ảnh và clip hợp lệ
- **WHEN** người dùng upload ảnh PNG 2MB hoặc clip MP4 40MB với `purpose=COMMUNITY`
- **THEN** file được lưu và trả về file id như thường lệ

#### Scenario: Vượt dung lượng
- **WHEN** upload ảnh 6MB hoặc clip 60MB với `purpose=COMMUNITY`
- **THEN** storage từ chối (400) với lý do dung lượng và không lưu file

#### Scenario: Sai loại file
- **WHEN** upload file PDF hoặc WebM với `purpose=COMMUNITY`
- **THEN** storage từ chối (400) với lý do loại file

#### Scenario: Mục đích không xác định hoặc kèm roadmap
- **WHEN** upload với `purpose=OTHER`, hoặc `purpose=COMMUNITY` cùng `roadmapId`
- **THEN** storage từ chối (400)

#### Scenario: Luồng khác không đổi
- **WHEN** upload bài nộp, ảnh đại diện hoặc ảnh câu hỏi không kèm `purpose`, kể cả file 100MB
- **THEN** kết quả giống như trước change này

### Requirement: Tải file theo đoạn
Khi yêu cầu mở hoặc tải file có header `Range` hợp lệ, storage MUST trả `206` với `Content-Range` và đúng đoạn byte, sau khi đã qua kiểm tra quyền như yêu cầu thường; `Range` vượt quá kích thước file MUST trả `416`; yêu cầu không có `Range` MUST trả `200` như trước. Hành vi này MUST đúng với cả backend local và MinIO. File phục vụ inline MUST có `X-Content-Type-Options: nosniff`.

#### Scenario: Tua clip
- **WHEN** trình phát gửi `Range: bytes=1000-1999` cho clip 5MB đã duyệt
- **THEN** storage trả 206, `Content-Range: bytes 1000-1999/<tổng>` và đúng 1000 byte

#### Scenario: Range không hợp lệ
- **WHEN** yêu cầu có `Range: bytes=9999999999-` cho file nhỏ hơn
- **THEN** storage trả 416

#### Scenario: Range không vượt qua kiểm tra quyền
- **WHEN** người không được phép gửi `Range` cho clip của bài chờ duyệt
- **THEN** storage trả 403, không trả byte nào

#### Scenario: Không có Range
- **WHEN** yêu cầu không có header `Range`
- **THEN** storage trả 200 và toàn bộ file, kèm `X-Content-Type-Options: nosniff`
