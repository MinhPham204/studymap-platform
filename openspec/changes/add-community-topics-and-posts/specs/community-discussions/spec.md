# Spec Delta

## Purpose

Cho giáo viên và học sinh trao đổi theo chủ đề: đăng bài chia sẻ hoặc câu hỏi, trả lời, và tùy chọn gắn một roadmap public làm nguồn, mà không làm lộ dữ liệu lớp hay dữ liệu cá nhân.

## ADDED Requirements

### Requirement: Giáo viên tạo chủ đề
Chỉ người dùng có vai trò giáo viên MUST tạo được chủ đề. Mọi người dùng đã đăng nhập MUST xem được danh sách chủ đề, sắp theo tên.

#### Scenario: Giáo viên tạo chủ đề
- **WHEN** giáo viên tạo chủ đề với tên hợp lệ
- **THEN** chủ đề xuất hiện trong danh sách cho mọi người dùng

#### Scenario: Học sinh tạo chủ đề
- **WHEN** học sinh gọi API tạo chủ đề
- **THEN** hệ thống từ chối với lỗi quyền và không tạo chủ đề

#### Scenario: Tên chủ đề không hợp lệ
- **WHEN** tên chủ đề trống hoặc dài quá 100 ký tự
- **THEN** hệ thống trả lỗi dữ liệu không hợp lệ và không tạo chủ đề

### Requirement: Đăng bài chia sẻ và câu hỏi độc lập với roadmap
Giáo viên và học sinh đã đăng nhập MUST đăng được bài chia sẻ hoặc câu hỏi trong một chủ đề mà không cần chọn roadmap. Bài MUST có tiêu đề (tối đa 200 ký tự) và nội dung (tối đa 10000 ký tự), lưu và hiển thị như văn bản thuần.

#### Scenario: Học sinh đăng câu hỏi không có roadmap
- **WHEN** học sinh đăng câu hỏi vào chủ đề "Trở thành Backend Engineer" không kèm roadmap
- **THEN** câu hỏi được lưu, hiện trong danh sách bài của chủ đề với tên tác giả

#### Scenario: Nội dung chứa mã HTML
- **WHEN** người dùng đăng nội dung có thẻ HTML hoặc script
- **THEN** hệ thống lưu nguyên văn và giao diện hiển thị dưới dạng văn bản, không thực thi

#### Scenario: Chủ đề không tồn tại
- **WHEN** người dùng đăng bài vào chủ đề không tồn tại
- **THEN** hệ thống trả không tìm thấy và không tạo bài

### Requirement: Trả lời bài và câu hỏi
Giáo viên và học sinh đã đăng nhập MUST trả lời được bất kỳ bài chưa bị xóa. Trả lời tối đa 5000 ký tự và hiển thị theo thứ tự thời gian. Số trả lời của bài MUST khớp số trả lời chưa xóa.

#### Scenario: Giáo viên và học sinh cùng trả lời
- **WHEN** một giáo viên và một học sinh cùng trả lời một câu hỏi
- **THEN** cả hai trả lời hiện theo thứ tự thời gian và bài báo hai trả lời

#### Scenario: Trả lời bài đã xóa
- **WHEN** người dùng trả lời một bài đã bị xóa
- **THEN** hệ thống trả không tìm thấy và không tạo trả lời

### Requirement: Chỉ tác giả sửa hoặc xóa
Chỉ tác giả của một bài hoặc một trả lời MUST sửa hoặc xóa được nó. Người khác, kể cả giáo viên và người tạo chủ đề, MUST bị từ chối kể cả khi biết ID. Xóa bài MUST ẩn bài và các trả lời của nó.

#### Scenario: Người khác sửa bài
- **WHEN** một người dùng không phải tác giả sửa hoặc xóa bài của người khác
- **THEN** hệ thống từ chối với lỗi quyền và bài không đổi

#### Scenario: Giáo viên xóa bài của học sinh
- **WHEN** giáo viên (không phải tác giả) xóa bài của học sinh
- **THEN** hệ thống từ chối và bài vẫn hiển thị

#### Scenario: Tác giả xóa bài
- **WHEN** tác giả xóa bài của mình
- **THEN** bài và các trả lời không còn trong danh sách và không đọc được bằng ID

### Requirement: Nguồn roadmap public tùy chọn
Bài MAY gắn một roadmap làm nguồn; roadmap đó MUST đang public và chưa xóa tại thời điểm đăng hoặc đổi sang nguồn mới khác ID đang lưu. Hệ thống MUST chỉ lưu định danh roadmap và MUST kiểm lại mỗi lần đọc. Khi nguồn không còn public hoặc đã xóa, hệ thống MUST báo nguồn không khả dụng và MUST NOT trả tên hay mô tả roadmap.

#### Scenario: Gắn roadmap public
- **WHEN** người dùng đăng bài kèm một roadmap đang public
- **THEN** bài hiển thị nguồn với tên và mô tả của roadmap

#### Scenario: Gắn roadmap riêng tư
- **WHEN** người dùng đăng bài kèm roadmap không public
- **THEN** hệ thống từ chối và không tạo bài

#### Scenario: Nguồn chuyển sang riêng tư sau khi đăng
- **WHEN** chủ roadmap chuyển roadmap đã gắn về riêng tư rồi người dùng mở bài
- **THEN** bài hiển thị nguồn không khả dụng, không có tên hay mô tả roadmap, nội dung bài vẫn đọc được

### Requirement: Không đưa dữ liệu riêng tư vào Community
Community MUST NOT trả hoặc lưu thông tin lớp, điểm, bài nộp, ghi chú cá nhân hay nội dung bài học của roadmap. Bản xem trước nguồn MUST chỉ gồm tên và mô tả roadmap public.

#### Scenario: Phản hồi bài có nguồn
- **WHEN** người dùng đọc một bài có nguồn roadmap public
- **THEN** phản hồi chỉ có định danh, trạng thái, tên và mô tả của nguồn, không có node, nội dung hay dữ liệu lớp

### Requirement: Danh sách có phân trang và giới hạn
Danh sách bài và trả lời MUST phân trang với kích thước tối đa 50, bài mới nhất trước và có thể lọc theo loại bài. Tham số vượt giới hạn MUST bị cắt về giới hạn thay vì lỗi.

#### Scenario: Kích thước trang quá lớn
- **WHEN** client yêu cầu size 500
- **THEN** hệ thống trả tối đa 50 mục

### Requirement: Khách chỉ đọc
Người chưa đăng nhập MUST đọc được danh sách chủ đề, danh sách bài, chi tiết bài và trả lời, và MUST NOT tạo, sửa hay xóa gì. Cấu hình cho phép đọc ẩn danh MUST chỉ áp dụng cho phương thức GET của các đường dẫn Community.

#### Scenario: Khách đọc bài
- **WHEN** người chưa đăng nhập mở danh sách chủ đề và một bài
- **THEN** hệ thống trả dữ liệu, không có nút hay quyền chỉnh sửa

#### Scenario: Khách đăng bài
- **WHEN** người chưa đăng nhập gọi API tạo bài hoặc trả lời
- **THEN** hệ thống trả 401 và không tạo gì

#### Scenario: Đường dẫn khác vẫn cần đăng nhập
- **WHEN** người chưa đăng nhập gọi API ngoài Community (ví dụ danh sách roadmap của tôi)
- **THEN** hệ thống vẫn trả 401

### Requirement: Chỉnh sửa nguồn bài viết
Khi sửa bài, sourceRoadmapId vắng hoặc null MUST giữ nguyên nguồn; chuỗi rỗng MUST gỡ nguồn; ID khác MUST được kiểm public trước khi thay. Giữ nguồn đã thành private MUST NOT chặn sửa tiêu đề hoặc nội dung.

#### Scenario: Sửa tiêu đề giữ nguyên nguồn private
- **WHEN** tác giả sửa tiêu đề, giữ nguyên ID nguồn đã chuyển private hoặc không gửi sourceRoadmapId
- **THEN** sửa thành công, giữ ID nguồn và phản hồi source UNAVAILABLE không có tên/mô tả

#### Scenario: Gỡ hoặc đổi nguồn khi sửa
- **WHEN** tác giả gửi sourceRoadmapId rỗng
- **THEN** nguồn bị gỡ; gửi null hoặc bỏ trường giữ nguồn; đổi sang ID private khác bị ROADMAP_NOT_EXISTED

### Requirement: Bảo toàn bộ đếm khi sửa hoặc xóa bài
Sửa/xóa bài MUST chỉ cập nhật các trường cần đổi và MUST NOT ghi reply_count.

#### Scenario: Sửa/xóa bài không ghi đè bộ đếm trả lời
- **WHEN** tác giả sửa hoặc xóa bài trong lúc có cập nhật số trả lời
- **THEN** cập nhật bài chỉ set trường thay đổi, không ghi reply_count, giữ các phép tăng/giảm nguyên tử
