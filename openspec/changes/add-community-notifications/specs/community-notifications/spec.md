# Spec Delta

## Purpose

Báo cho người dùng trong ứng dụng khi có hoạt động Community liên quan tới họ, không lộ nội dung riêng và không gửi trùng.

## ADDED Requirements

### Requirement: Thông báo trả lời mới trên bài
Khi một câu trả lời được tạo trên bài, tác giả bài MUST nhận một thông báo, trừ khi chính tác giả bài viết câu trả lời đó.

#### Scenario: Người khác trả lời
- **WHEN** học sinh B trả lời bài của học sinh A
- **THEN** A nhận thông báo "B replied to your post" kèm tiêu đề bài, bấm vào mở trang bài

#### Scenario: Tự trả lời bài mình
- **WHEN** A trả lời bài của chính A
- **THEN** không có thông báo nào được tạo cho A

### Requirement: Thông báo khi bình luận bị trả lời trích dẫn
Khi một câu trả lời trích dẫn câu trả lời khác, tác giả câu trả lời được trích dẫn MUST nhận một thông báo, trừ khi họ là người vừa trả lời. Nếu người đó cũng là tác giả bài, họ MUST chỉ nhận một thông báo (loại trích dẫn) cho hành động này.

#### Scenario: Trích dẫn bình luận của người khác
- **WHEN** C trích dẫn câu trả lời của B trên bài của A
- **THEN** B nhận thông báo "C replied to your comment" và A nhận thông báo trả lời mới trên bài

#### Scenario: Tác giả bài bị trích dẫn
- **WHEN** C trích dẫn câu trả lời của A trên bài của A
- **THEN** A nhận đúng một thông báo cho hành động này

### Requirement: Thông báo kết quả duyệt bài
Khi admin duyệt hoặc từ chối một bài mới hay một bản sửa, tác giả bài MUST nhận một thông báo nêu kết quả. Thông báo từ chối MUST không chứa lý do từ chối; tác giả xem lý do trên trang bài.

#### Scenario: Bài được duyệt
- **WHEN** admin duyệt bài mới của A
- **THEN** A nhận thông báo "Your post was approved" và bấm vào mở bài

#### Scenario: Bản sửa bị từ chối
- **WHEN** admin từ chối bản sửa của A
- **THEN** A nhận thông báo "Your edit was rejected", nội dung không có lý do, trang bài hiện lý do cho A

### Requirement: Thông báo lời giải được chấp nhận
Khi tác giả câu hỏi chấp nhận một câu trả lời, tác giả câu trả lời MUST nhận một thông báo, trừ khi đó là chính người chấp nhận. Chấp nhận lại cùng câu trả lời trên cùng bài MUST không tạo thông báo mới. Bỏ chấp nhận MUST không tạo thông báo.

#### Scenario: Lời giải được chọn
- **WHEN** A chấp nhận câu trả lời của giáo viên T
- **THEN** T nhận thông báo "Your answer was accepted"

#### Scenario: Chấp nhận lặp lại
- **WHEN** A bỏ chấp nhận rồi chấp nhận lại cùng câu trả lời của T
- **THEN** T chỉ có một thông báo cho cặp bài–câu trả lời đó

### Requirement: Nội dung thông báo và quyền riêng tư
Thông báo Community MUST chỉ chứa tên người thực hiện, tiêu đề bài (cắt ngắn) và liên kết tới bài; MUST không chứa nội dung bài, nội dung câu trả lời, lý do từ chối hay ghi chú báo cáo. Thông báo MUST chỉ gửi cho đúng người nhận đã nêu.

#### Scenario: Không lộ nội dung trả lời
- **WHEN** B trả lời bài của A với nội dung bất kỳ
- **THEN** thông báo của A không chứa nội dung câu trả lời

### Requirement: Độ tin cậy và không chặn thao tác
Lỗi khi phát thông báo MUST không làm thất bại thao tác chính (trả lời, duyệt, chấp nhận). Cùng một sự kiện được phát lại MUST không tạo thông báo trùng.

#### Scenario: Luồng thông báo lỗi
- **WHEN** Redis không nhận được sự kiện lúc B gửi trả lời
- **THEN** câu trả lời vẫn được lưu và trả thành công; lỗi được ghi log

#### Scenario: Sự kiện bị giao lại
- **WHEN** cùng một sự kiện trả lời được giao tới notification-serice hai lần
- **THEN** người nhận chỉ có một thông báo

### Requirement: Mở bài từ thông báo
Bấm vào thông báo Community MUST mở trang chi tiết bài liên quan và đánh dấu đã đọc. Nếu bài không còn khả dụng với người nhận, trang MUST hiện trạng thái không khả dụng như khi mở link bài.

#### Scenario: Bấm thông báo
- **WHEN** A bấm thông báo trả lời mới
- **THEN** ứng dụng mở `/community/posts/{postId}` và thông báo chuyển sang đã đọc
