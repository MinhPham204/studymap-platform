# Spec Delta

## ADDED Requirements

### Requirement: Video học có trạng thái đo được
Màn học MUST phân biệt tài nguyên video phát trực tiếp bằng player có thể đo với YouTube, iframe, URL ngoài và định dạng không hỗ trợ tracking. Video không đo được MUST NOT được hiển thị như đã đạt điều kiện xem trước Quiz.

#### Scenario: Video trực tiếp được hỗ trợ
- **WHEN** học sinh mở một video Published có nguồn được phép và trình duyệt cung cấp thời lượng phát hợp lệ
- **THEN** màn học phát bằng HTML5 player và hiển thị độ phủ, trạng thái hoàn thành do backend trả về

#### Scenario: Nguồn ngoài
- **WHEN** học sinh mở YouTube, iframe hoặc URL video ngoài không thể tracking tin cậy
- **THEN** màn học nêu rõ không hỗ trợ video gate và không hiển thị phần trăm xem giả

#### Scenario: Tải lại và lỗi ghi tiến độ
- **WHEN** học sinh tải lại màn học hoặc heartbeat bị backend từ chối
- **THEN** màn học lấy lại tiến độ đã lưu, hoặc báo lỗi ghi nhận; không tự hiển thị đã hoàn thành

### Requirement: Tài liệu học hiển thị mở và hoàn thành riêng
Màn học MUST lấy trạng thái từ backend theo scope hiện tại. Reader PDF/nội dung trong app MUST lưu vị trí và chỉ bật xác nhận hoàn thành sau khi backend ghi đã đến cuối; DOCX tải xuống và link ngoài MUST dùng nhãn tự xác nhận. Giáo viên xem Published MUST NOT tạo evidence học thay học sinh.

#### Scenario: Học sinh mở rồi xác nhận
- **WHEN** học sinh mở PDF, cuộn đến cuối rồi chọn Đánh dấu hoàn thành
- **THEN** giao diện hiển thị đã mở, đã đến cuối và đã hoàn thành theo kết quả backend

#### Scenario: Học lại nhiều lần
- **WHEN** học sinh mở lại PDF đã học dở hoặc đã hoàn thành
- **THEN** reader trở lại vị trí gần nhất, vẫn cho đọc lại và ghi một session mới mà không ghi lại `completedAt` đầu tiên

#### Scenario: File không hỗ trợ reader
- **WHEN** học sinh mở DOCX tải xuống hoặc liên kết ngoài
- **THEN** giao diện cho tự xác nhận và ghi rõ loại bằng chứng, không hiện chỉ báo đã cuộn đến cuối

#### Scenario: Preview của giáo viên
- **WHEN** giáo viên xem trước Published hoặc mở tài nguyên ở editor
- **THEN** hệ thống không tạo `openedAt` hay `completedAt` cho học sinh
