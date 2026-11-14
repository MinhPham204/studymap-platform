# Spec Delta

## Purpose

Cho phép bài Community có định dạng và ảnh theo allow-list chặt, đồng thời bảo vệ người đọc và giữ nguyên cách hiển thị dữ liệu văn bản thuần đã lưu trước đó.

## ADDED Requirements

### Requirement: Định dạng nội dung rõ ràng và tương thích bài cũ
Bài MUST có bodyFormat PLAIN hoặc HTML trong hợp đồng và body_format trong dữ liệu. Thiếu/null định dạng ở dữ liệu cũ hoặc request cũ MUST được hiểu là PLAIN. PLAIN MUST hiển thị nguyên văn, không diễn giải HTML. Request định dạng khác MUST bị từ chối 400. Reply MUST tiếp tục PLAIN, không tự chuyển dữ liệu đã lưu.

#### Scenario: Bài cũ chứa chuỗi giống HTML
- **WHEN** bài không có body_format chứa `<strong>hello</strong><img src=x onerror=alert(1)>`
- **THEN** API trả bodyFormat PLAIN và UI hiện nguyên văn chuỗi, không tạo strong/img hay chạy mã; dữ liệu Mongo không bị sửa khi đọc

#### Scenario: Client cũ tạo hoặc sửa bài
- **WHEN** client gửi body nhưng bỏ bodyFormat hoặc gửi null
- **THEN** backend lưu PLAIN, không tự nhận dạng HTML từ nội dung; reply chứa thẻ HTML cũng chỉ hiện văn bản

### Requirement: Sanitize bài HTML trước lưu và khi hiển thị
HTML MUST được backend sanitize trước khi ghi Mongo và frontend sanitize lại trước khi render. Allow-list chỉ gồm p, br, strong, em, u, ul, ol, li, blockquote, pre, code, a, img. Mọi style/class/on*, script, iframe, svg và thuộc tính không được phép MUST bị loại. Nội dung code MUST hiển thị như text, không thực thi.

#### Scenario: Ma trận payload nguy hiểm
- **WHEN** tạo hoặc sửa bài HTML chứa script, onerror, style, iframe, svg hoặc các thẻ nguy hiểm lồng trong thẻ hợp lệ
- **THEN** phản hồi và dữ liệu đọc trực tiếp từ Mongo không còn cấu trúc thực thi/thuộc tính cấm, UI không chạy mã và định dạng hợp lệ còn được giữ

#### Scenario: Phòng thủ độc lập phía hiển thị
- **WHEN** UI nhận một phản hồi HTML bị chèn payload dù backend dự kiến đã sanitize
- **THEN** renderer loại payload trước hiển thị; renderer PLAIN vẫn không chạy qua đường diễn giải HTML

### Requirement: Liên kết an toàn
Thẻ a MUST chỉ giữ href có scheme http hoặc https, có target _blank và rel noopener noreferrer. Liên kết javascript:, data:, URL tương đối hoặc scheme khác MUST không còn khả năng điều hướng sau sanitize.

#### Scenario: Scheme bị che hoặc mã hóa
- **WHEN** body có href javascript: với entity, hoa/thường hoặc ký tự điều khiển, cùng một href https hợp lệ
- **THEN** liên kết nguy hiểm bị loại href/thẻ, liên kết https giữ nhãn và được áp target/rel an toàn

### Requirement: Ảnh chỉ từ đường dẫn storage được phép
Backend và frontend sanitizer MUST chỉ giữ img src full-match `^/storage/file/[0-9a-fA-F]{24}/access$`, với fileId là Mongo ObjectId 24 hex. UUID, host, query, fragment, traversal, data:, javascript:, URL tuyệt đối hoặc path khác MUST bị loại. Mỗi bài MUST tối đa năm img hợp lệ; vượt giới hạn MUST trả 400.

#### Scenario: Ảnh hợp lệ và nguồn ngoài
- **WHEN** HTML chứa ảnh `/storage/file/6aef5fbe02b495ed44bf8249/access` cùng ảnh UUID, data:, https ngoài, //host, svg nhúng, traversal, query hoặc fragment
- **THEN** chỉ ảnh ObjectId 24 hex đúng đường dẫn còn lại; alt được giữ như text, onerror/style/srcset và thuộc tính khác bị bỏ

#### Scenario: Ảnh tương đối hợp lệ còn lại sau sanitize
- **WHEN** bài HTML chứa text và img với src tương đối ObjectId hợp lệ được sanitize qua toàn bộ pipeline trước lưu
- **THEN** img và src tương đối còn nguyên trong kết quả và Mongo, không bị loại vì src không có protocol

#### Scenario: Vượt số ảnh qua request trực tiếp
- **WHEN** client bỏ qua UI gửi bài chứa sáu img hợp lệ
- **THEN** backend từ chối và không lưu bài vượt giới hạn

### Requirement: URL ảnh lưu tương đối và hiển thị qua gateway
Mongo và body API MUST giữ src tương đối theo allow-list. getAccessUrl trả đường dẫn tương đối, Vite hiện không có proxy. Frontend MUST nối API_BACKEND_CONFIG.BASE_URL sau sanitize để hiển thị ảnh và dùng trong editor; trước gửi MUST đổi src gateway do ứng dụng dựng về tương đối rồi sanitize lại. Sanitizer MUST chỉ nhận đúng dạng tương đối, không mở allow-list cho URL tuyệt đối.

#### Scenario: Hiển thị ảnh đã lưu
- **WHEN** bài đã lưu có src `/storage/file/6aef5fbe02b495ed44bf8249/access` và frontend chạy khác origin gateway
- **THEN** renderer sanitize src tương đối trước rồi hiển thị bằng BASE_URL + đường dẫn đó, không gọi ảnh trên origin frontend; Mongo/body API vẫn chứa đường dẫn tương đối

#### Scenario: Mở sửa và gửi lại ảnh
- **WHEN** editor mở bài có ảnh, hiển thị src gateway và người dùng lưu hoặc chèn thêm ảnh upload có ObjectId hợp lệ
- **THEN** payload ảnh chỉ có src tương đối, fixture body gửi đi không chứa BASE_URL; đọc lại vẫn hiển thị đúng URL gateway, không nhân đôi BASE_URL

#### Scenario: Không nới sanitizer để nhận URL gateway
- **WHEN** sanitizer nhận trực tiếp src tuyệt đối kể cả gateway, hoặc bước chuyển URL gặp host ngoài/query/fragment/traversal giả giống gateway
- **THEN** nguồn không hợp lệ bị loại, chỉ src do ứng dụng dựng khớp chính xác BASE_URL và đường dẫn ObjectId hợp lệ mới được đổi lại tương đối trước sanitize, không sửa text/link khác

### Requirement: Giới hạn nội dung sau sanitize và HTML đầu vào
Title MUST tối đa 200 ký tự; body HTML thô MUST tối đa 100000 ký tự trước parse. Văn bản sau sanitize MUST không rỗng và tối đa 10000 ký tự; bộ đếm UI MUST dùng cùng quy ước với backend. PLAIN MUST giữ giới hạn 10000 ký tự hiện tại. Các giới hạn MUST áp dụng cả tạo lẫn sửa.

#### Scenario: HTML ngắn về text nhưng phình markup
- **WHEN** request có ít text nhưng HTML thô vượt 100000 ký tự, hoặc text sau sanitize vượt 10000
- **THEN** backend trả 400, giữ dữ liệu cũ nếu đang sửa; không dựa vào kiểm tra frontend

#### Scenario: Nội dung bị sanitize hết
- **WHEN** body chỉ có script/iframe hoặc whitespace, không có văn bản hợp lệ còn lại
- **THEN** backend từ chối thay vì lưu bài rỗng, UI báo lỗi và giữ bản nháp

### Requirement: Trình soạn thảo gọn và emoji
Composer MUST có đúng nhóm Bold, Italic, Underline | Bulleted list, Numbered list | Quote, Code block | Link | Image | Emoji, với bộ đếm văn bản. Emoji MUST là lưới Unicode cố định 24–48 mục chèn tại caret. Không hỗ trợ Markdown, preview, heading, bảng, nhúng video hay code tô màu.

#### Scenario: Định dạng và dán nội dung
- **WHEN** người dùng chèn emoji, danh sách, quote, code hoặc dán HTML ngoài allow-list
- **THEN** chỉ định dạng được hỗ trợ đi vào nội dung lưu; code không có syntax highlighting và emoji được lưu như text Unicode

### Requirement: Upload ảnh có giới hạn và trạng thái thật
UI MUST chỉ nhận PNG/JPG/WEBP, kiểm cả MIME và phần mở rộng, tối đa 5 MB mỗi ảnh và tổng năm ảnh trong bài. Upload MUST dùng storage hiện có không gửi roadmapId. Upload failed MUST có Retry/gỡ ảnh; lỗi đăng MUST giữ bản nháp. Xóa bài/gỡ ảnh MUST không tự xóa file storage.

#### Scenario: Chặn file không hợp lệ trước upload
- **WHEN** file sai cặp MIME/phần mở rộng, lớn hơn 5 MB hoặc làm tổng ảnh vượt năm
- **THEN** UI báo lỗi tiếng Anh và không gọi upload cho file đó, kể cả file được chọn qua toolbar Image hay vùng Images

#### Scenario: Upload trả ID ngoài hợp đồng
- **WHEN** storage trả fileId không đúng 24 hex (gồm UUID) hoặc response upload thất bại
- **THEN** UI báo Upload failed, không chèn URL không hợp lệ và giữ dữ liệu đang soạn; Retry/gỡ ảnh vẫn hoạt động

### Requirement: Bảo toàn quyền và phép cập nhật từng trường
HTML và bodyFormat MUST chịu cùng quyền tác giả như bài PLAIN. Sửa/xóa bài MUST không ghi reply_count; sửa nguồn MUST giữ quy ước vắng/null giữ, rỗng gỡ, ID khác kiểm public. Hệ thống MUST không nhập dữ liệu lớp hoặc nội dung roadmap riêng vào bài từ một nguồn tự động.

#### Scenario: Sửa bài đang có trả lời
- **WHEN** tác giả lưu bài HTML trong lúc có cập nhật số trả lời
- **THEN** chỉ các trường nội dung/định dạng/nguồn/thời gian thay đổi, không ghi reply_count; người khác gọi cùng ID bị từ chối

### Requirement: Giới hạn cấu trúc và kích thước sau sanitize
HTML sau sanitize MUST có độ sâu phần tử trong body tối đa32 (body ở độ sâu0) và độ dài serialize tối đa100000 ký tự. Vượt một trong hai giới hạn MUST trả METHOD_ARGUMENT_NOT_VALID, không ghi dữ liệu.

#### Scenario: HTML lồng quá sâu hoặc phình sau clean
- **WHEN** nội dung có ul lặp24000 lần, độ sâu33 hoặc thuộc tính được bổ sung khiến HTML sau sanitize vượt100000 ký tự
- **THEN** backend từ chối trước lưu, dù raw input chưa vượt trần

#### Scenario: Danh sách ba cấp hợp lệ
- **WHEN** nội dung có danh sách lồng ba cấp và không vượt các giới hạn khác
- **THEN** sanitize giữ được danh sách và cho phép lưu
