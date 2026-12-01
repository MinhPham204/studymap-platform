# Delta Spec

## ADDED Requirements

### Requirement: Tóm tắt node yêu cầu quyền xem roadmap
Hệ thống SHALL chỉ tóm tắt node khi người gọi có quyền xem roadmap theo `roadmap-service` tại thời điểm yêu cầu: owner, người có quyền `VIEW` hoặc `EDIT`, hoặc roadmap có phạm vi `PUBLIC`. Nội dung nguồn MUST lấy từ `roadmap-service` bằng danh tính của người gọi. Khi bị từ chối, response MUST NOT chứa tên node, nội dung node hoặc bản tóm tắt. Quy tắc áp dụng như nhau cho cả hai dạng `POST` và `GET`.

#### Scenario: Người có quyền xem
- **WHEN** người có quyền `VIEW` yêu cầu tóm tắt một node có nội dung
- **THEN** hệ thống trả bản tóm tắt cùng nội dung văn bản thuần của đúng node đó

#### Scenario: Roadmap công khai
- **WHEN** người đăng nhập không có quyền riêng yêu cầu tóm tắt node của roadmap `PUBLIC`
- **THEN** hệ thống trả bản tóm tắt và trừ credit của chính người đó

#### Scenario: Người ngoài roadmap riêng
- **WHEN** người đăng nhập không phải owner, không có quyền trên roadmap không công khai gọi `POST` hoặc `GET` tóm tắt bằng đúng ID
- **THEN** hệ thống trả 403 và response không chứa dữ liệu node
- **AND** không trừ credit và không gọi provider

#### Scenario: Roadmap hoặc node không tồn tại
- **WHEN** roadmap đã xóa, không tồn tại, hoặc người có quyền xem yêu cầu một node không thuộc roadmap
- **THEN** hệ thống trả 404, không trừ credit và không gọi provider

#### Scenario: Không xác minh được quyền
- **WHEN** `roadmap-service` không phản hồi hoặc trả dữ liệu không hợp lệ
- **THEN** hệ thống trả lỗi tạm thời, không dùng bản sao dữ liệu khác để thay thế, không trừ credit và không gọi provider

### Requirement: Sinh nội dung node yêu cầu quyền sửa roadmap
Hệ thống SHALL chỉ sinh nội dung node khi người gọi là owner hoặc có quyền `EDIT` trên roadmap chứa node. Quyền xem hoặc phạm vi `PUBLIC` MUST NOT đủ để sinh. Việc kiểm quyền MUST xảy ra trước khi trừ credit và trước khi gọi provider. Tên node, tên và mô tả roadmap đưa vào yêu cầu sinh MUST lấy từ `roadmap-service`, không lấy từ dữ liệu do client gửi.

#### Scenario: Người có quyền sửa
- **WHEN** owner hoặc người có quyền `EDIT` yêu cầu sinh nội dung cho node đã được lưu
- **THEN** hệ thống trả bản nội dung sinh và trừ credit của người gọi

#### Scenario: Chỉ có quyền xem
- **WHEN** người chỉ có quyền `VIEW`, hoặc người ngoài trên roadmap `PUBLIC`, yêu cầu sinh nội dung node
- **THEN** hệ thống trả 403, không trừ credit và không gọi provider

#### Scenario: Node chỉ có trong bản nháp
- **WHEN** người có quyền sửa yêu cầu sinh cho node đã lưu trong Draft nhưng chưa có trong roadmap hiện tại
- **THEN** hệ thống sinh nội dung theo tên node trong Draft

#### Scenario: Node được đổi tên trong bản nháp
- **WHEN** node có ở cả roadmap hiện tại lẫn Draft với tên khác nhau và người có quyền sửa yêu cầu sinh
- **THEN** hệ thống dùng tên node, tên và mô tả roadmap đang lưu trong Draft

#### Scenario: Node chưa được lưu hoặc không thuộc roadmap
- **WHEN** người có quyền sửa yêu cầu sinh cho `nodeId` không có trong roadmap hiện tại lẫn Draft
- **THEN** hệ thống trả 404, không trừ credit và không gọi provider

#### Scenario: Thiếu định danh
- **WHEN** yêu cầu thiếu `roadmapId` hoặc `nodeId`
- **THEN** hệ thống trả 400, không trừ credit và không gọi provider

### Requirement: Endpoint ngữ cảnh soạn node không lộ dữ liệu
`roadmap-service` SHALL cung cấp ngữ cảnh soạn nội dung node chỉ cho owner hoặc người có quyền `EDIT`, chỉ gồm định danh, tên và mô tả roadmap, tên node. Endpoint MUST chỉ đọc: không tạo, không khởi tạo và không sửa Draft hay roadmap.

#### Scenario: Chưa đăng nhập
- **WHEN** yêu cầu không có danh tính hợp lệ
- **THEN** hệ thống từ chối và không trả dữ liệu

#### Scenario: Không có quyền sửa dò nodeId
- **WHEN** người không có quyền sửa gọi với một `nodeId` tồn tại và một `nodeId` không tồn tại
- **THEN** cả hai trả 403 như nhau

#### Scenario: Đọc không tạo Draft
- **WHEN** owner gọi endpoint cho roadmap chưa có Draft
- **THEN** hệ thống trả ngữ cảnh từ roadmap hiện tại và không có Draft nào được tạo

### Requirement: Sinh nội dung không thay đổi chỉ mục RAG
Việc sinh nội dung node SHALL chỉ trả kết quả cho người gọi. Nó MUST NOT ghi, xóa hoặc phát yêu cầu cập nhật chỉ mục RAG từ nội dung chưa được lưu.

#### Scenario: Sinh thành công
- **WHEN** người có quyền sửa sinh nội dung node thành công
- **THEN** không có yêu cầu ingest nào được phát và chỉ mục hiện có của node giữ nguyên

### Requirement: Không có đường kiểm thử bỏ qua quyền
`roadmap-ai-service` MUST NOT cung cấp API cho client tự đẩy nội dung node vào chỉ mục hoặc tra tên roadmap theo ID mà không kiểm quyền.

#### Scenario: Gọi đường test cũ
- **WHEN** người đăng nhập hợp lệ gọi `POST /ai/test/ingest-node` hoặc `GET /ai/test/grpc/roadmap/{id}`
- **THEN** request không được xử lý: không có sự kiện ingest và không trả tên roadmap
