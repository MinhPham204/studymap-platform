# Spec Delta

## ADDED Requirements

### Requirement: Content Library dùng tiếng Anh nhất quán
Trang Content Library MUST hiển thị toàn bộ chữ giao diện do trang tạo bằng tiếng Anh, gồm nhãn, hành động, hướng dẫn, trạng thái và tên gợi ý cho bản sao mới. Hệ thống MUST giữ nguyên nội dung do người dùng đã đặt và dữ liệu trả về từ API.

#### Scenario: Mở trang và xem các trạng thái
- **WHEN** giáo viên mở Content Library ở trạng thái đang tải, rỗng hoặc lỗi
- **THEN** tiêu đề, nhãn loại nội dung, lựa chọn Draft, thông báo và thao tác thử lại nếu có đều dùng tiếng Anh

#### Scenario: Tạo bản sao từ tên tiếng Việt
- **WHEN** giáo viên nhân bản asset có tên do người dùng đặt bằng tiếng Việt
- **THEN** phần tên gốc giữ nguyên và hậu tố bản sao do hệ thống thêm dùng tiếng Anh

### Requirement: Content Library thể hiện thứ bậc thao tác rõ ràng
Trang MUST phân biệt trực quan khu chọn loại nội dung, danh sách asset, đích gắn vào Draft và luồng tạo tại đây. Mỗi asset MUST có hành động mở, nhân bản và gắn vào Draft với trạng thái khả dụng rõ theo đích được chọn.

#### Scenario: Chọn đích Draft rồi gắn asset
- **WHEN** giáo viên chọn roadmap, chọn phạm vi roadmap hoặc node và gắn một asset
- **THEN** giao diện cho thấy đích đã chọn, phản hồi đang xử lý và kết quả gắn vào Draft; giải thích rằng learner chỉ thấy thay đổi sau Publish

#### Scenario: Thiếu node đích
- **WHEN** phạm vi là node nhưng chưa chọn node hợp lệ
- **THEN** hành động gắn hoặc tạo và gắn bị vô hiệu hóa kèm chỉ dẫn rõ để hoàn tất lựa chọn

#### Scenario: Không có asset trong loại đã chọn
- **WHEN** tab Quiz, Assignment hoặc Flashcard không có asset
- **THEN** trang hiển thị trạng thái rỗng đúng loại và lối bắt đầu thao tác phù hợp mà không che khu chọn đích

### Requirement: Luồng thay bản sao làm rõ phạm vi tác động
Sau khi nhân bản, giao diện MUST cho giáo viên nhận biết asset nguồn, bản sao và từng nơi đang dùng trước khi xác nhận thay. Giao diện MUST phân biệt Draft, Published hiện hành và placement riêng lớp, đồng thời giữ lựa chọn redo mặc định rỗng.

#### Scenario: Nguồn đang dùng ở nhiều nơi
- **WHEN** bản sao được tạo từ asset đang dùng trong Draft, Published và lớp
- **THEN** từng nơi dùng được trình bày bằng nhãn dễ đọc, tên roadmap/lớp hoặc node khi có, trạng thái chọn rõ và chỉ nơi được xác nhận mới được thay

#### Scenario: Lỗi hoặc không có nơi dùng
- **WHEN** truy vấn nơi dùng thất bại hoặc trả về rỗng
- **THEN** giao diện phân biệt lỗi tải với trạng thái không có nơi dùng, không báo rằng asset đã được thay

#### Scenario: Yêu cầu làm lại
- **WHEN** giáo viên xem bước xác nhận thay Quiz hoặc Assignment có lớp bị tác động
- **THEN** danh sách học sinh cần làm lại không được chọn sẵn, và tác động tới nội dung Published hoặc một lớp được nêu rõ trước khi xác nhận

### Requirement: Tương tác Content Library nhất quán và tiếp cận được
Tab, thẻ hoặc hàng asset, nút và lựa chọn nơi dùng MUST có phản hồi hover rõ theo palette hiện có; trạng thái chọn, focus, disabled, loading và lỗi MUST nhận biết được mà không cần hover. Trang MUST dùng font và bố cục hiện có của Memap trên màn rộng và màn hẹp.

#### Scenario: Bàn phím và màn hẹp
- **WHEN** giáo viên dùng bàn phím hoặc mở trang trên màn hẹp
- **THEN** mọi hành động chính vẫn truy cập được, focus hiện rõ và bố cục không che hoặc cắt nút xác nhận

#### Scenario: Giảm chuyển động
- **WHEN** thiết bị yêu cầu giảm chuyển động
- **THEN** hiệu ứng hover/chuyển trạng thái không dùng chuyển động gây phân tán, còn khác biệt màu/viền vẫn thể hiện trạng thái

#### Scenario: Nút không khả dụng
- **WHEN** một thao tác đang chạy hoặc thiếu dữ liệu bắt buộc
- **THEN** nút liên quan thể hiện disabled/loading rõ và không thể gửi lặp yêu cầu từ giao diện
