# Spec Delta

## Purpose

Admin duyệt mọi bài Community trước khi hiển thị (kể cả bản sửa của bài đã duyệt), người dùng báo cáo bài đã duyệt hoặc câu trả lời kèm lý do, và admin xem, ẩn, giữ hoặc khôi phục nội dung được báo cáo, có audit.

## ADDED Requirements

### Requirement: Duyệt bài trước khi hiển thị
Mọi bài mới, kể cả của TEACHER, MUST ở trạng thái PENDING cho tới khi một ADMIN duyệt. Bài PENDING hoặc REJECTED MUST chỉ hiện với tác giả và admin, MUST NOT có trong feed, số liệu Community hay trang chi tiết của người khác, và MUST NOT nhận trả lời, thích, báo cáo hay chia sẻ. Bài tạo trước change này MUST được coi là đã duyệt.

#### Scenario: Học sinh đăng bài mới
- **WHEN** học sinh gửi một câu hỏi mới
- **THEN** bài được lưu ở trạng thái PENDING, giao diện báo "Submitted for review" và bài không có trong feed

#### Scenario: Người khác mở bài chờ duyệt
- **WHEN** người dùng khác hoặc khách mở liên kết của bài PENDING
- **THEN** API trả 404 và không lộ tiêu đề hay nội dung

#### Scenario: Tác giả xem bài chờ duyệt
- **WHEN** tác giả mở bài PENDING của mình
- **THEN** tác giả thấy nội dung kèm trạng thái "Waiting for review" và không có ô trả lời

#### Scenario: Bài cũ
- **WHEN** feed đọc một bài tạo trước change này, không có trạng thái duyệt
- **THEN** bài hiển thị như bài đã duyệt

### Requirement: Duyệt lại bản sửa
Khi tác giả sửa một bài đã duyệt, nội dung sửa MUST được lưu thành bản sửa chờ duyệt và người khác MUST tiếp tục thấy bản đã duyệt. Mỗi bài MUST có tối đa một bản sửa chờ duyệt; sửa tiếp MUST thay bản đó. Sửa bài PENDING hoặc REJECTED MUST cập nhật bài và đưa về PENDING.

#### Scenario: Sửa bài đã duyệt
- **WHEN** tác giả sửa tiêu đề một bài đã duyệt
- **THEN** người khác vẫn thấy tiêu đề cũ, tác giả thấy "Your edit is waiting for review"

#### Scenario: Admin duyệt bản sửa
- **WHEN** admin duyệt bản sửa đó
- **THEN** mọi người thấy tiêu đề mới, lượt thích, trả lời và lời giải của bài được giữ nguyên

### Requirement: Từ chối kèm lý do và gửi lại
Admin MUST duyệt hoặc từ chối một bài mới hay một bản sửa; từ chối MUST có lý do tối đa 500 ký tự. Tác giả MUST thấy trạng thái REJECTED và lý do, MUST sửa và gửi lại được. Từ chối bản sửa MUST giữ bản đã duyệt đang hiển thị. Duyệt hay từ chối MUST áp dụng đúng phiên bản admin đã xem; nếu tác giả đã gửi bản mới hơn, API MUST trả 409.

#### Scenario: Từ chối bài mới
- **WHEN** admin từ chối một bài với lý do "Thiếu mô tả lỗi"
- **THEN** tác giả thấy "Rejected" và lý do trên bài và trong danh sách bài của mình

#### Scenario: Gửi lại sau khi bị từ chối
- **WHEN** tác giả sửa bài bị từ chối
- **THEN** bài trở về PENDING và xuất hiện lại trong hàng chờ duyệt

#### Scenario: Từ chối thiếu lý do
- **WHEN** admin từ chối mà không nhập lý do
- **THEN** API trả 400 và bài không đổi

#### Scenario: Tác giả sửa trong lúc admin đang xem
- **WHEN** admin duyệt một phiên bản đã cũ hơn bản tác giả vừa gửi
- **THEN** API trả 409 và trang quản trị yêu cầu tải lại

### Requirement: Hàng chờ duyệt bài của quản trị viên
API duyệt bài MUST chỉ dành cho ADMIN. Hàng chờ MUST liệt kê bài mới và bản sửa đang chờ, cũ nhất trước, cho biết loại (bài mới hay bản sửa), topic, tác giả, vai trò, tiêu đề, nội dung đã lọc, nội dung đang hiển thị nếu là bản sửa, và thời điểm gửi; phân trang. Mỗi lần duyệt hay từ chối MUST được ghi audit.

#### Scenario: Admin xem hàng chờ
- **WHEN** admin mở hàng chờ duyệt bài
- **THEN** mỗi dòng là một bài mới hoặc bản sửa, bản sửa có cả nội dung đang hiển thị để so sánh

#### Scenario: Người không phải admin
- **WHEN** giáo viên gọi API duyệt bài
- **THEN** API trả 403

#### Scenario: Audit khi duyệt
- **WHEN** admin duyệt một bài
- **THEN** một bản ghi audit với người thực hiện, bài và hành động được tạo

### Requirement: Báo cáo nội dung kèm lý do
Người đã đăng nhập MUST báo cáo được một bài viết đã duyệt hoặc một câu trả lời của người khác với một lý do thuộc danh sách: SPAM, HARASSMENT, INAPPROPRIATE, ACADEMIC_DISHONESTY, MISINFORMATION, OTHER. Lý do OTHER MUST có ghi chú; ghi chú tối đa 500 ký tự và được lưu dạng văn bản thuần.

#### Scenario: Báo cáo hợp lệ
- **WHEN** học sinh báo cáo một câu trả lời với lý do SPAM
- **THEN** báo cáo được lưu ở trạng thái OPEN và giao diện báo "Report sent"

#### Scenario: Lý do Khác thiếu ghi chú
- **WHEN** người dùng chọn OTHER mà không ghi chú
- **THEN** API trả 400 và không lưu báo cáo

#### Scenario: Khách chưa đăng nhập
- **WHEN** khách gửi báo cáo
- **THEN** API trả 401

### Requirement: Giới hạn báo cáo
Mỗi người MUST chỉ có một báo cáo cho mỗi nội dung và MUST NOT báo cáo nội dung của chính mình. Hệ thống MUST giới hạn số báo cáo của một người trong một khoảng thời gian. Báo cáo trùng MUST trả lỗi riêng để giao diện báo "đã báo cáo".

#### Scenario: Báo cáo trùng
- **WHEN** một người báo cáo lại nội dung đã báo cáo trước đó
- **THEN** API trả 409 và giao diện hiện "You already reported this"

#### Scenario: Tự báo cáo
- **WHEN** tác giả báo cáo bài của chính mình
- **THEN** API trả 403

#### Scenario: Vượt giới hạn tần suất
- **WHEN** một người gửi quá số báo cáo cho phép trong một giờ
- **THEN** API trả 429 và không lưu báo cáo mới

### Requirement: Hàng chờ báo cáo của quản trị viên
API kiểm duyệt MUST chỉ dành cho vai trò ADMIN. Hàng chờ MUST gom báo cáo theo nội dung, cho biết loại nội dung, đoạn trích, tác giả, bài chứa nó, số báo cáo, các lý do và ghi chú, thời điểm báo cáo gần nhất; lọc được theo trạng thái và phân trang.

#### Scenario: Admin xem hàng chờ
- **WHEN** admin mở danh sách báo cáo đang mở
- **THEN** mỗi dòng là một nội dung với số báo cáo, các lý do và liên kết tới bài

#### Scenario: Người không phải admin
- **WHEN** giáo viên hoặc học sinh gọi API kiểm duyệt
- **THEN** API trả 403

### Requirement: Xử lý báo cáo
Admin MUST xử lý một nội dung được báo cáo bằng Ẩn (HIDE) hoặc Giữ (KEEP), kèm ghi chú tùy chọn; mọi báo cáo đang mở của nội dung đó MUST chuyển sang trạng thái tương ứng. Admin MUST khôi phục được nội dung đã ẩn. Mỗi thao tác MUST được ghi audit với người thực hiện, nội dung và hành động.

#### Scenario: Ẩn một câu trả lời
- **WHEN** admin chọn Ẩn cho câu trả lời có 3 báo cáo đang mở
- **THEN** câu trả lời bị ẩn, cả 3 báo cáo chuyển sang RESOLVED_HIDDEN và một bản ghi audit được tạo

#### Scenario: Giữ nội dung
- **WHEN** admin chọn Giữ cho một bài
- **THEN** bài vẫn hiển thị, các báo cáo chuyển sang RESOLVED_KEPT và có audit

#### Scenario: Khôi phục
- **WHEN** admin khôi phục một câu trả lời đã ẩn
- **THEN** câu trả lời hiển thị lại, số câu trả lời của bài được cộng lại và có audit

#### Scenario: Xử lý nội dung đã bị tác giả xóa
- **WHEN** admin xử lý báo cáo của nội dung tác giả đã xóa
- **THEN** các báo cáo được đóng mà không đổi trạng thái xóa của nội dung

### Requirement: Hiển thị nội dung bị ẩn
Bài bị ẩn MUST bị loại khỏi danh sách và trang chi tiết với mọi người trừ tác giả; câu trả lời bị ẩn MUST hiện chỗ trống "Removed by a moderator" với người khác. Tác giả MUST vẫn xem được nội dung của mình kèm thông báo đã bị ẩn. Nội dung bị ẩn MUST NOT nhận thích, trả lời, trích dẫn hay chia sẻ mới.

#### Scenario: Người khác mở bài bị ẩn
- **WHEN** học sinh khác mở liên kết của một bài đã bị ẩn
- **THEN** trang báo bài không khả dụng và không lộ tiêu đề hay nội dung

#### Scenario: Tác giả mở bài bị ẩn của mình
- **WHEN** tác giả mở bài của mình đã bị ẩn
- **THEN** tác giả thấy bài kèm thông báo "This post was hidden by a moderator"

#### Scenario: Câu trả lời bị ẩn trong danh sách
- **WHEN** người khác xem bài có một câu trả lời bị ẩn
- **THEN** vị trí đó hiện "Removed by a moderator", không có nội dung hay tác giả

### Requirement: Trang quản trị Community
Trang quản trị MUST có màn "Duyệt bài Community" (hàng chờ, xem nội dung, so sánh bản sửa, Duyệt, Từ chối kèm lý do) và màn "Báo cáo Community" (danh sách theo trạng thái, xem nội dung và lý do, Ẩn, Giữ, Khôi phục), có xác nhận, trạng thái tải, rỗng và lỗi.

#### Scenario: Admin ẩn nội dung từ trang quản trị
- **WHEN** admin bấm Ẩn và xác nhận
- **THEN** dòng đó rời khỏi danh sách đang mở và xuất hiện trong danh sách đã xử lý

#### Scenario: Admin từ chối bài từ trang quản trị
- **WHEN** admin bấm Từ chối, nhập lý do và xác nhận
- **THEN** bài rời khỏi hàng chờ duyệt

#### Scenario: Thao tác thất bại
- **WHEN** API xử lý trả lỗi
- **THEN** trang hiện lỗi, giữ nguyên dòng và không báo đã xử lý
