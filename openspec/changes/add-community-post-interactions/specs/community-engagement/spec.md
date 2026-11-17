# Spec Delta

## Purpose

Cho người học và giáo viên tương tác với bài viết và câu trả lời trong Community: thích, trả lời trích dẫn, định dạng câu trả lời, sắp xếp, đánh dấu lời giải, nhận ra câu trả lời của giáo viên và chia sẻ bài ra ngoài.

## ADDED Requirements

### Requirement: Thích bài viết và câu trả lời
Người đã đăng nhập (STUDENT hoặc TEACHER) MUST thích và bỏ thích được một bài viết đã duyệt hoặc một câu trả lời, chưa bị xóa hay ẩn. Mỗi người chỉ được tính một lượt cho mỗi nội dung; thao tác lặp lại MUST NOT làm sai số đếm. Bài và câu trả lời MUST trả `likeCount`, và `likedByMe` cho người xem đã đăng nhập.

#### Scenario: Thích rồi bỏ thích
- **WHEN** học sinh thích một câu trả lời đang có 2 lượt, rồi bỏ thích
- **THEN** số lượt lần lượt là 3 rồi 2, và `likedByMe` lần lượt là true rồi false

#### Scenario: Bấm thích hai lần
- **WHEN** cùng một người gửi yêu cầu thích hai lần liên tiếp cho một bài
- **THEN** số lượt chỉ tăng 1

#### Scenario: Khách chưa đăng nhập
- **WHEN** khách xem bài hoặc gửi yêu cầu thích
- **THEN** khách thấy số lượt, không có `likedByMe`, và yêu cầu thích bị từ chối 401

#### Scenario: Nội dung đã bị xóa hoặc ẩn
- **WHEN** người dùng thích một câu trả lời đã bị xóa hoặc bị ẩn
- **THEN** yêu cầu bị từ chối 404 và không có lượt thích nào được ghi

### Requirement: Trả lời kèm trích dẫn
Khi tạo câu trả lời, người dùng MAY gửi `quotedReplyId` trỏ tới một câu trả lời khác của cùng bài, chưa bị xóa hay ẩn. Danh sách trả lời MUST vẫn phẳng. Mỗi câu trả lời có trích dẫn MUST trả khối trích dẫn gồm tên tác giả gốc và đoạn trích văn bản thuần tối đa 200 ký tự.

#### Scenario: Trích dẫn hợp lệ
- **WHEN** học sinh trả lời kèm trích dẫn câu trả lời của Lan trong cùng bài
- **THEN** câu trả lời mới hiện ở cuối danh sách với khối trích dẫn "Lan" và đoạn trích

#### Scenario: Trích dẫn câu trả lời của bài khác
- **WHEN** `quotedReplyId` thuộc một bài khác hoặc không tồn tại
- **THEN** yêu cầu bị từ chối 400 và không có câu trả lời nào được tạo

#### Scenario: Câu trả lời gốc bị gỡ sau đó
- **WHEN** câu trả lời được trích dẫn bị xóa hoặc bị ẩn sau khi đã được trích
- **THEN** khối trích dẫn hiện "Trả lời gốc đã bị gỡ" và không còn hiện đoạn trích cũ

### Requirement: Định dạng câu trả lời
Câu trả lời mới MUST hỗ trợ định dạng HTML giới hạn (đậm, nghiêng, link, danh sách, trích dẫn, code, code block) và MUST được lọc ở backend và frontend theo danh sách cho phép riêng, không có ảnh. Câu trả lời cũ và yêu cầu không khai báo định dạng MUST được giữ là văn bản thuần.

#### Scenario: Câu trả lời có code block
- **WHEN** học sinh gửi câu trả lời có một code block và một link
- **THEN** câu trả lời hiển thị code block và link, đếm ký tự hiển thị không vượt 5000

#### Scenario: Nội dung độc hại
- **WHEN** câu trả lời chứa `<script>`, thuộc tính `onerror`, link `javascript:` hoặc thẻ `<img>`
- **THEN** các phần đó bị loại trước khi lưu và không bao giờ được hiển thị

#### Scenario: Câu trả lời cũ
- **WHEN** câu trả lời tạo trước change này có nội dung `<b>x</b>`
- **THEN** nội dung hiển thị nguyên văn dưới dạng chữ, không bị diễn giải thành HTML

### Requirement: Sắp xếp câu trả lời
Danh sách câu trả lời MUST nhận tùy chọn sắp xếp `oldest` (mặc định), `newest` hoặc `liked`; `liked` sắp theo số lượt thích giảm dần, hòa thì câu trả lời cũ hơn đứng trước. Giá trị khác MUST bị từ chối 400. Phân trang MUST ổn định theo cách sắp đã chọn.

#### Scenario: Nhiều lượt thích nhất
- **WHEN** người xem chọn sắp xếp "Most liked" cho bài có câu trả lời 5, 1 và 5 lượt thích
- **THEN** hai câu trả lời 5 lượt đứng đầu theo thứ tự thời gian, câu 1 lượt đứng sau

#### Scenario: Giá trị sắp xếp sai
- **WHEN** client gửi `sort=random`
- **THEN** API trả 400

### Requirement: Câu trả lời được chấp nhận
Tác giả của một bài loại QUESTION MUST đánh dấu được đúng một câu trả lời của bài làm lời giải, đổi sang câu khác hoặc bỏ đánh dấu. Người khác, kể cả TEACHER, MUST NOT làm được việc này. Bài loại POST MUST NOT có lời giải. Câu trả lời được chấp nhận bị xóa hoặc ẩn thì MUST bỏ đánh dấu.

#### Scenario: Người hỏi chấp nhận một câu trả lời
- **WHEN** người hỏi chấp nhận câu trả lời của Huy
- **THEN** bài có `acceptedReplyId`, trang chi tiết hiện câu trả lời đó là lời giải và danh sách bài hiện nhãn "Solved"

#### Scenario: Người khác thử chấp nhận
- **WHEN** một giáo viên không phải tác giả bài gửi yêu cầu chấp nhận
- **THEN** API trả 403 và bài không đổi

#### Scenario: Câu hỏi đã giải quyết
- **WHEN** một câu hỏi có lời giải được chấp nhận
- **THEN** card trong danh sách hiện "Solved" và không hiện "Needs an answer"

#### Scenario: Lời giải bị xóa
- **WHEN** tác giả câu trả lời được chấp nhận xóa câu trả lời đó
- **THEN** bài không còn lời giải và không còn nhãn "Solved"

### Requirement: Nhãn giáo viên
Bài viết và câu trả lời tạo bởi tài khoản có vai trò TEACHER tại thời điểm viết MUST được đánh dấu để hiển thị nhãn "Teacher". Vai trò MUST được lấy từ phía server khi ghi, không nhận từ client. Nội dung tạo trước change này MUST NOT có nhãn.

#### Scenario: Giáo viên trả lời
- **WHEN** một tài khoản TEACHER gửi câu trả lời
- **THEN** câu trả lời hiện nhãn "Teacher" cạnh tên

#### Scenario: Client giả vai trò
- **WHEN** học sinh gửi kèm trường vai trò TEACHER trong yêu cầu
- **THEN** trường đó bị bỏ qua và câu trả lời không có nhãn "Teacher"

### Requirement: Chia sẻ bài viết
Trang chi tiết bài MUST cho phép sao chép liên kết công khai của bài và mở liên kết chia sẻ Facebook, X, LinkedIn kèm tiêu đề bài. Bài bị ẩn hoặc đã xóa MUST NOT có thao tác chia sẻ. Thao tác sao chép MUST báo kết quả thành công hoặc thất bại.

#### Scenario: Sao chép liên kết
- **WHEN** người xem bấm "Copy link"
- **THEN** liên kết dạng `/community/posts/{id}` đầy đủ được sao chép và giao diện báo "Link copied"

#### Scenario: Trình duyệt chặn clipboard
- **WHEN** trình duyệt không cho ghi clipboard
- **THEN** giao diện hiện liên kết để người dùng tự sao chép, không báo thành công giả

#### Scenario: Khách mở liên kết chia sẻ
- **WHEN** người chưa đăng nhập mở liên kết bài được chia sẻ
- **THEN** họ đọc được bài và các câu trả lời, nhưng không thích, trả lời hay báo cáo được
