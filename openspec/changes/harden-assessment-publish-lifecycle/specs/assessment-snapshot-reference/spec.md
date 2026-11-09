# Spec Delta

## Purpose

Cho phép chủ roadmap đọc, chỉ-đọc, danh sách assessment AI đã được duyệt và xuất bản theo node và theo phiên bản nguồn, kèm định danh snapshot ổn định, để compare/restore và các nhóm khác tham chiếu mà không làm đổi lịch sử.

## ADDED Requirements

### Requirement: Liệt kê tham chiếu assessment đã xuất bản theo node
Hệ thống MUST cho chủ roadmap liệt kê các assessment AI đã xuất bản của một node, mới nhất trước. Mỗi mục MUST nêu định danh publication, revision đã duyệt, nguồn (roadmap, node, loại nguồn, phiên bản nếu là Published), định danh quiz và bộ flashcard đã tạo, thời điểm duyệt và xuất bản.

#### Scenario: Chủ roadmap xem danh sách của node có hai lần xuất bản
- **WHEN** chủ roadmap gọi danh sách tham chiếu cho một node đã xuất bản hai lần
- **THEN** hệ thống trả hai mục theo thứ tự mới nhất trước, mỗi mục có đủ trường định danh và thời điểm nêu trên

#### Scenario: Node chưa xuất bản assessment nào
- **WHEN** chủ roadmap gọi danh sách cho node chưa có publication
- **THEN** hệ thống trả danh sách rỗng thành công, không báo lỗi và không tạo dữ liệu

### Requirement: Lọc tham chiếu theo phiên bản nguồn
Hệ thống MUST cho phép lọc danh sách theo định danh phiên bản Published của nguồn. Khi lọc, hệ thống MUST chỉ trả publication được sinh từ đúng phiên bản đó. Hệ thống MUST NOT gán phiên bản cho publication có nguồn Draft hoặc thiếu ngữ cảnh phiên bản.

#### Scenario: Lọc theo phiên bản Published
- **WHEN** node có một publication từ nguồn Published V1 và một từ nguồn Draft, và chủ roadmap lọc theo V1
- **THEN** hệ thống chỉ trả publication từ V1, không trả publication từ nguồn Draft

#### Scenario: Phiên bản không có publication
- **WHEN** chủ roadmap lọc theo một phiên bản có chứa node nhưng chưa từng sinh publication cho node
- **THEN** hệ thống trả danh sách rỗng, không suy đoán publication từ phiên bản khác

#### Scenario: Phiên bản hoặc node không tồn tại trong phiên bản
- **WHEN** chủ roadmap lọc theo phiên bản không tồn tại, hoặc theo node không có trong phiên bản đó
- **THEN** hệ thống trả lỗi không tìm thấy giống khi đọc nguồn theo phiên bản, và không trả publication nào

### Requirement: Định danh snapshot bất biến và chỉ-đọc
Mỗi publication MUST giữ nguyên nội dung câu hỏi, đáp án, flashcard và nguồn đã duyệt tại thời điểm xuất bản. Sửa nội dung node (Draft), tạo bản nháp mới, xuất bản lại hoặc restore roadmap MUST NOT làm đổi publication đã có. Hệ thống MUST NOT cung cấp thao tác ghi nào qua tham chiếu này.

#### Scenario: Sửa Draft sau khi xuất bản
- **WHEN** chủ roadmap sửa nội dung node rồi đọc lại tham chiếu của publication cũ
- **THEN** định danh, revision, nguồn và nội dung đã duyệt của publication cũ giữ nguyên

#### Scenario: Xuất bản lại tạo mục mới
- **WHEN** chủ roadmap duyệt và xuất bản một bản nháp mới của cùng node
- **THEN** danh sách có thêm một mục mới và mục cũ giữ nguyên, không bị ghi đè

### Requirement: Quyền đọc tham chiếu
Hệ thống MUST từ chối đọc tham chiếu khi người gọi không phải chủ roadmap đó. Student, teacher không phải chủ (kể cả được chia sẻ quyền chỉnh sửa) và yêu cầu không đăng nhập MUST bị từ chối. Việc gọi bằng định danh trực tiếp MUST bị kiểm tra quyền theo roadmap, không dựa vào role TEACHER đơn thuần.

#### Scenario: Student gọi danh sách
- **WHEN** một student gọi danh sách tham chiếu của một node
- **THEN** hệ thống trả 403 và không trả nội dung nào

#### Scenario: Teacher không phải chủ roadmap
- **WHEN** một teacher không phải chủ roadmap gọi danh sách của roadmap đó
- **THEN** hệ thống trả từ chối quyền và không trả publication nào

#### Scenario: Không đăng nhập
- **WHEN** yêu cầu không có token hợp lệ
- **THEN** hệ thống trả 401
