# Spec Delta

## Purpose

Tự động duy trì embedding của nội dung node CURRENT sau các lần lưu hợp lệ, giúp chat truy xuất đúng nguồn hiện hành mà không cần backfill thủ công hoặc làm mất dữ liệu khi xử lý nền thất bại.

## ADDED Requirements

### Requirement: Ghi nhận thay đổi sau lưu nguồn hợp lệ
Hệ thống SHALL ghi nhận bền vững nhu cầu đồng bộ khi commit thay đổi node CURRENT, bao gồm tạo, sửa, xóa nội dung và xóa node/roadmap, qua cả API và editor realtime. Lần lưu thất bại MUST NOT tạo tác vụ có thể xử lý.

#### Scenario: Lưu nội dung qua API
- **WHEN** node mới có văn bản được lưu thành công
- **THEN** tác vụ đồng bộ tham chiếu revision server đã commit tồn tại mà không cần lệnh thủ công.

#### Scenario: Lưu từ editor realtime
- **WHEN** snapshot realtime hợp lệ được chấp nhận và lưu
- **THEN** thay đổi node được đồng bộ theo revision đã lưu.

#### Scenario: Xung đột hoặc rollback
- **WHEN** CAS thất bại, transaction rollback hoặc realtime snapshot cũ bị loại
- **THEN** không tác vụ nào được dùng để index nội dung không được commit.

### Requirement: Không mất tác vụ khi broker gián đoạn
Hệ thống MUST giữ tác vụ sau commit nguồn cho đến khi việc chuyển giao được xác nhận, và SHALL phục hồi sau restart mà không yêu cầu người dùng sửa lại node.

#### Scenario: RabbitMQ tạm ngừng
- **WHEN** nguồn đã commit nhưng broker chưa nhận được sự kiện
- **THEN** lần lưu được giữ nguyên và tác vụ sẽ được gửi lại sau khi broker phục hồi.

#### Scenario: Crash sau gửi
- **WHEN** publisher chết sau khi broker nhận nhưng trước khi đánh dấu hoàn thành
- **THEN** việc gửi lại không làm mất dữ liệu hoặc tạo nhiều bộ vector live cho cùng nguồn.

### Requirement: Nguồn và revision đồng nhất với chat
Embedding SHALL chỉ được tạo từ nguồn server đã xác thực. Plain text và canonical sourceRevision MUST khớp projection của chat-source cho cùng node, không lấy nội dung chưa lưu hoặc revision do client tự khai báo.

#### Scenario: HTML có entity và active content
- **WHEN** node chứa HTML/entity/script
- **THEN** văn bản chia đoạn và revision khớp nguồn chat đã làm sạch, không index active HTML như bài học.

#### Scenario: AI generate chưa lưu
- **WHEN** AI trả nội dung nhưng người dùng chưa lưu vào node
- **THEN** index CURRENT không thay đổi theo kết quả generate đó.

#### Scenario: Nội bộ không được cấp quyền
- **WHEN** caller không có service identity/quyền đọc nguồn ingest
- **THEN** nguồn bị từ chối và không vector nào được ghi từ request đó.

### Requirement: Chống trùng và sự kiện sai thứ tự
Hệ thống MUST xử lý lặp an toàn, gộp thay đổi liên tiếp và không cho tác vụ revision cũ thay thế trạng thái đã chấp nhận ở revision mới hơn. Thay đổi trong lúc đang xử lý SHALL được reconcile tiếp.

#### Scenario: Hai worker và sự kiện đến chậm
- **WHEN** sự kiện revision 4 hoàn thành sau revision 5 hoặc hai worker xử lý cùng nguồn
- **THEN** trạng thái revision 5 không bị hạ xuống revision 4 và không có hai generation live.

#### Scenario: Tiếp tục chỉnh sửa khi worker chạy
- **WHEN** node đổi lần nữa trong khi embedding đang tạo
- **THEN** bản mới nhất được xử lý sau đó, và candidate cũ không được phục vụ cho revision mới.

### Requirement: Không tạo embedding lại cho văn bản không đổi
Hệ thống SHALL tái sử dụng embedding khi plain text và cấu hình model/chia đoạn không đổi, đồng thời cập nhật metadata revision để khớp nguồn chat. Thay đổi style/vị trí MUST NOT gây gọi embedding provider.

#### Scenario: Kéo thả hoặc đổi màu node
- **WHEN** revision roadmap tăng nhưng văn bản node giữ nguyên
- **THEN** vector được gắn đúng revision hiện hành mà không gọi lại provider.

#### Scenario: Chỉ một node thay đổi
- **WHEN** node A đổi văn bản làm revision toàn roadmap tăng và node B không đổi
- **THEN** A được embedding lại, B được cập nhật revision bằng embedding có sẵn.

#### Scenario: Chỉ HTML định dạng thay đổi
- **WHEN** raw HTML đổi nhưng plain text và cấu hình embedding không đổi
- **THEN** canonical revision được cập nhật mà không gọi provider lại.

### Requirement: Chuyển bộ vector hoàn chỉnh an toàn
Hệ thống MUST chỉ đưa generation mới vào live khi tất cả chunk đã được embedding và lưu thành công. Lỗi hoặc hủy tác vụ MUST NOT làm mất generation cũ; generation cũ sai revision MUST NOT được dùng trả lời nguồn mới.

#### Scenario: Provider lỗi giữa chừng
- **WHEN** provider lỗi sau một phần chunk
- **THEN** không phần generation dang dở nào được dùng cho chat và generation trước vẫn được bảo toàn để khôi phục.

#### Scenario: Nguồn đổi trước chuyển head
- **WHEN** worker phát hiện nguồn đã có revision mới hơn
- **THEN** candidate cũ không được kích hoạt như nguồn mới và hệ thống lên lịch reconcile.

### Requirement: Vô hiệu hóa nội dung đã xóa
Node rỗng SHALL không gọi embedding provider. Khi xóa nội dung, xóa node hoặc xóa roadmap CURRENT, hệ thống MUST vô hiệu hóa vector CURRENT tương ứng và lưu dấu revision để sự kiện cũ không khôi phục chúng.

#### Scenario: Tạo node rỗng
- **WHEN** người dùng tạo node chỉ có nhãn và nội dung rỗng
- **THEN** không có embedding request và trạng thái nguồn là rỗng.

#### Scenario: Xóa và tác vụ cũ đến sau
- **WHEN** node bị xóa ở revision 7 rồi tác vụ revision 6 hoàn thành
- **THEN** vector đã xóa không trở lại index live.

#### Scenario: Xóa roadmap hoặc xóa nội dung
- **WHEN** roadmap bị soft-delete hoặc node đang có văn bản được làm rỗng
- **THEN** vector CURRENT tương ứng bị loại khỏi truy xuất mà không gọi provider và không xóa chat history/Published.

#### Scenario: Nguồn tạm không truy cập được
- **WHEN** nguồn trả timeout, 401/403 hoặc 404 không xác định tombstone
- **THEN** worker báo lỗi phù hợp, không coi lỗi đó là yêu cầu xóa dữ liệu.

### Requirement: Retry hữu hạn và quan sát được lỗi
Hệ thống SHALL retry lỗi tạm thời theo cấu hình hữu hạn và chuyển tác vụ không thể xử lý sang dead-letter để vận hành kiểm tra/replay. Logs/metrics MUST NOT chứa nội dung bài học, API key hoặc bearer token.

#### Scenario: Provider rate limit
- **WHEN** provider trả 429
- **THEN** worker tuân thủ Retry-After/backoff cấu hình, không lặp nóng hoặc vô hạn.

#### Scenario: Tác vụ lỗi hết lượt
- **WHEN** tác vụ hết retry hoặc payload không được hỗ trợ
- **THEN** có trạng thái lỗi/DLQ chứa ID và mã lỗi an toàn; replay không tạo trùng hoặc hạ revision.

### Requirement: Chat giữ quyền và khả năng dự phòng
Chat MUST tiếp tục kiểm tra quyền và revision nguồn hiện hành; index đang chờ/lỗi hoặc revision cũ SHALL dùng fallback hiện hữu thay vì dữ liệu sai nguồn. Đồng bộ nội bộ MUST NOT cấp thêm quyền đọc node cho người dùng.

#### Scenario: Quyền bị thu hồi
- **WHEN** người dùng mất quyền đọc roadmap đã có embedding
- **THEN** chat từ chối dù vector vẫn tồn tại.

#### Scenario: Vector chưa cập nhật
- **WHEN** nguồn đã đổi nhưng index chưa kịp chuyển head
- **THEN** chat không dùng vector revision cũ cho nội dung mới và dùng fallback theo hợp đồng chat hiện tại.

### Requirement: Bảo toàn phạm vi dữ liệu và tương thích
Đồng bộ SHALL chỉ tác động index nguồn CURRENT được xác định rõ. Hệ thống MUST bảo toàn Published, kết quả học và lịch sử chat; vector legacy chưa được xác minh MUST NOT được gắn revision mới giả để trở thành hợp lệ.

#### Scenario: Draft sửa sau khi Published
- **WHEN** nội dung CURRENT thay đổi trong khi Published cũ tồn tại
- **THEN** tác vụ này không sửa/xóa Published hoặc công nhận lại kết quả học.

#### Scenario: Vector legacy thiếu revision
- **WHEN** worker gặp vector legacy chỉ có roadmapId/nodeId
- **THEN** hệ thống lấy nguồn chuẩn để reconcile/rebuild có kiểm soát, không chỉ điền metadata rồi công nhận nội dung cũ.

#### Scenario: Bật triển khai mới
- **WHEN** worker v2 được bật trên môi trường có dữ liệu
- **THEN** consumer legacy không được đồng thời xóa/ghi đè index v2, và không tự backfill toàn DB gọi provider ngoài phạm vi vận hành được duyệt.
