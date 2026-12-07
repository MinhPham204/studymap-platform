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
Màn học MUST lấy trạng thái từ backend theo scope hiện tại. PDF MUST hiển thị trạng thái theo page coverage backend của `pdf-learning-tracking`. Nội dung node `__node_content__` MUST hiển thị weighted block coverage và completion tự động theo `node-content-reading-tracking`, giữ vị trí đọc riêng và không coi `completedAt` là hoàn thành node. DOCX tải xuống và link ngoài MUST dùng nhãn tự xác nhận. Giáo viên xem Published MUST NOT tạo evidence học thay học sinh.

#### Scenario: Prefetch trạng thái PDF/video trong workspace
- **WHEN** học sinh mở node học Published có PDF/video được theo dõi
- **THEN** workspace tải evidence song song với nội dung node, giữ evidence theo learner/scope/resource revision qua các tab, và Resources dùng evidence đã tải mà không gọi lại API khi identity còn hợp lệ

#### Scenario: Badge khi evidence chưa tải hoặc lỗi
- **WHEN** evidence PDF/video chưa có phản hồi hoặc API đọc evidence thất bại
- **THEN** giao diện hiển thị skeleton khi đang tải hoặc trạng thái không xác định khi lỗi; MUST NOT hiển thị Required như trạng thái mặc định, và response trễ từ node/scope/revision khác MUST NOT đổi badge hiện hành

#### Scenario: Completion mới từ reader/player
- **WHEN** PDF/video đạt điều kiện completion và reader/player nhận evidence backend mới
- **THEN** badge tài nguyên tương ứng cập nhật ngay trong cùng workspace mà không cần đổi tab hay tải lại node

#### Scenario: Hoàn thành PDF theo coverage
- **WHEN** backend xác nhận đủ page coverage PDF
- **THEN** giao diện hiển thị PDF đã hoàn thành theo evidence backend mà không cần xác nhận thủ công

#### Scenario: Hoàn thành nội dung node theo coverage
- **WHEN** backend xác nhận đủ weighted block coverage cho `__node_content__`
- **THEN** giao diện hiển thị nội dung đã hoàn thành, giữ nguyên nội dung đang mở và không thay đổi trạng thái node

#### Scenario: Học lại nhiều lần
- **WHEN** học sinh mở lại PDF hoặc nội dung node đã học dở hoặc đã hoàn thành
- **THEN** mỗi reader áp dụng quy tắc resume riêng của hợp đồng tương ứng; vẫn cho đọc lại và không ghi lại `completedAt` đầu tiên

#### Scenario: File không hỗ trợ reader
- **WHEN** học sinh mở DOCX tải xuống hoặc liên kết ngoài
- **THEN** giao diện cho tự xác nhận và ghi rõ loại bằng chứng, không hiện chỉ báo đã cuộn đến cuối

#### Scenario: Preview của giáo viên
- **WHEN** giáo viên xem trước Published hoặc mở tài nguyên ở editor
- **THEN** hệ thống không tạo `openedAt` hay `completedAt` cho học sinh

### Requirement: Video Storage phát bằng HTTP Range và xác thực media
Video Storage MUST dùng native HTML5 `/access` với HTTP Range. Frontend MUST lấy cookie media HttpOnly qua API đã xác thực trước khi phát. Media credential MUST ngắn hạn, ký số, giới hạn file và route; MUST NOT lộ trong URL/body hoặc dùng cho API nghiệp vụ. Storage MUST xác thực credential và authorize file trước mọi response, kể cả Range. Video ngoài hoặc thiếu duration MUST NOT hỗ trợ tracking/gate.

#### Scenario: Phát video Storage
- **WHEN** người học mở video được phép
- **THEN** trình duyệt tải video trực tiếp qua `/access`, có thể nhận 206 cho Range, không cần frontend tải toàn bộ file thành Blob

#### Scenario: Cookie media hợp lệ
- **WHEN** người học đã xác thực và có quyền file
- **THEN** Storage cấp cookie HttpOnly, Secure theo HTTPS, SameSite phù hợp, Path đúng access route và TTL ngắn; token chỉ hợp lệ cho file đó

#### Scenario: Quyền file bị thu hồi hoặc token sai
- **WHEN** cookie hết hạn/sai purpose/sai file hoặc người dùng mất quyền
- **THEN** Storage từ chối trước khi đọc byte file, kể cả khi request là Range

#### Scenario: Credentialed CORS
- **WHEN** browser gọi API với credentials
- **THEN** Storage chỉ cho phép origin trong allowlist cấu hình và không kết hợp wildcard origin với credentials
