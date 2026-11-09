# Spec Delta

## Purpose

Giáo viên tạo và chỉnh sửa knowledge check từ nội dung node có nguồn/revision xác thực; dữ liệu cần duyệt được giữ riêng cho người có quyền và không tự trở thành assessment đã xuất bản.

Cập nhật theo người dùng 23/10/2026: không cần A/C xác nhận để triển khai B1. Đây là tiêu chí đích; code adapter/API/UI cho node hiện có được kiểm chứng bằng mocks/converter, chưa DB/runtime E2E. Đã bổ sung Published thủ công D09, revision repository/realtime và source/write transaction fence. D02/D09 CONFIRMED, D03 OPEN; hash HTML bổ sung cho counter, không phải toàn bộ revision. Mongo/JWT/gateway/realtime/E2E thật vẫn NOT RUN.

## ADDED Requirements

### Requirement: Sinh đủ loại từ nguồn hợp lệ

Hệ thống SHALL nhận loại MCQ/True-False/Short Answer/flashcard và độ khó được chọn, sinh từ văn bản node Draft hoặc Published có nguồn/revision đã được xác thực; không thay nội dung rỗng bằng tên node. Đợt B1 đầu SHALL không tự tải nội dung file/link đính kèm.

#### Scenario: Nguồn hợp lệ và đủ bốn loại
- **WHEN** giáo viên có quyền chọn nội dung node/revision và cả bốn loại
- **THEN** kết quả hợp lệ có từng loại được yêu cầu, đáp án, giải thích và nguồn được server gắn lại

#### Scenario: Nguồn rỗng
- **WHEN** nguồn chuẩn hóa không có nội dung
- **THEN** thao tác từ chối trước khi gọi AI và không tạo draft hợp lệ

### Requirement: Semantic validation và lỗi AI

Hệ thống SHALL từ chối kết quả rỗng, sai schema, thiếu đáp án/giải thích, options không hợp lệ hoặc loại không đúng yêu cầu; timeout/provider error SHALL được thể hiện như lỗi, không như nội dung học hợp lệ.

#### Scenario: JSON parse được nhưng sai đáp án
- **WHEN** MCQ có nhiều đáp án đúng hoặc answer không khớp option đúng
- **THEN** không lưu draft và báo kết quả AI không hợp lệ

#### Scenario: Provider lỗi hoặc timeout
- **WHEN** AI không trả được kết quả vì provider error hoặc timeout
- **THEN** trả lý do lỗi rõ, không ghi draft hoặc báo sinh thành công

### Requirement: Nguồn và quyền phải được kiểm tra lại

Hệ thống SHALL xác minh người gọi là chủ roadmap trước sinh và trước ghi kết quả; thay đổi nguồn Draft/roadmap/node/revision hoặc mất quyền trong lúc sinh SHALL ngăn lưu kết quả như draft từ nguồn hiện tại và yêu cầu sinh lại. Với Published, đối chiếu đúng phiên bản nguồn, không đối chiếu với Draft mới nhất.

#### Scenario: Nguồn r7 đổi r8
- **WHEN** nguồn hoặc quyền đổi sau khi bắt đầu sinh
- **THEN** không lưu draft mới và thông báo nguồn đã đổi hoặc mất quyền

#### Scenario: Đổi nodeId hoặc nguồn khác version
- **WHEN** nguồn trả về không khớp tham chiếu đã yêu cầu
- **THEN** từ chối kết quả, không suy đoán version hoặc ghi đè tham chiếu nguồn

### Requirement: Draft chỉ được chủ có quyền quản lý

Hệ thống SHALL chỉ cho người tạo draft có quyền nguồn phù hợp xem/sửa/xóa/lưu/tải lại draft; learner và giáo viên khác SHALL không nhận draft hoặc đáp án. Quyền VIEW/EDIT roadmap hoặc quản lý lớp SHALL không tự cấp quyền draft. Nội dung sửa SHALL được validate lại; việc xử lý draft đã stale không được tự coi như nguồn hiện hành.

#### Scenario: Chủ draft sửa và tải lại
- **WHEN** chủ có quyền sửa một đáp án hoặc xóa một item rồi lưu thành công
- **THEN** tải lại phản ánh bản đã lưu và vẫn giữ nguồn/revision ban đầu

#### Scenario: Learner hoặc teacher khác gọi ID
- **WHEN** learner hoặc teacher khác yêu cầu draft theo ID
- **THEN** bị từ chối trước khi nhận nội dung/đáp án

### Requirement: UI phản ánh kết quả thực tế

UI SHALL thể hiện đang sinh, lỗi nguồn/AI, nội dung cần duyệt, thay đổi chưa lưu và kết quả lưu/tải lại; thao tác lưu thất bại SHALL không báo đã lưu hoặc bỏ thay đổi chưa lưu. Nội dung AI SHALL được render an toàn như văn bản.

#### Scenario: Lưu thất bại
- **WHEN** giáo viên sửa nội dung và adapter lưu trả lỗi
- **THEN** giữ thay đổi để thử lại, hiển thị lỗi và không chuyển thành đã lưu

#### Scenario: Đổi nguồn trong lúc request đang chạy
- **WHEN** nguồn đang chọn đổi trước khi response cũ trở về
- **THEN** response cũ không cập nhật draft hoặc trạng thái thành công cho nguồn mới

### Requirement: Không tự xác nhận hợp đồng hoặc phát hành assessment

Hệ thống SHALL giữ draft chưa xuất bản và không tự gắn mandatory, approve/publish hoặc chấm SA. Theo yêu cầu người dùng, không cần A/C xác nhận để code nhưng hệ thống SHALL phân biệt adapter đã viết với phần nguồn/version hoặc DB/E2E chưa được kiểm chứng; không tự ghi review giả.

#### Scenario: Chạy bằng adapter thử
- **WHEN** hành vi được kiểm chứng bằng nguồn/store/provider giả
- **THEN** ghi nhận là unit/contract/component test, không tuyên bố API/DB/nguồn A hoặc B1 E2E đã hoàn thành

### Requirement: Published là nguồn cố định cho draft riêng

Hệ thống SHALL tạo bản câu hỏi cần duyệt riêng tham chiếu đúng Published version nguồn và không sửa version đó hoặc công khai draft cho learner.

#### Scenario: Sinh từ Published V1 khi Draft hoặc V2 thay đổi
- **WHEN** chủ roadmap sinh từ node của V1 và Draft hoặc V2 có nội dung khác
- **THEN** draft câu hỏi vẫn tham chiếu V1, không bị gắn nguồn V2 và không làm thay đổi V1

### Requirement: Quiz và flashcard dùng các bộ riêng có liên kết

Hệ thống SHALL tái sử dụng quiz cho MCQ/TF/SA và FlashcardSet cho flashcard, liên kết các bộ cùng lần sinh/nguồn để review chung; không biến flashcard thành enum quiz.

#### Scenario: Một lần sinh bốn loại
- **WHEN** yêu cầu gồm MCQ, TF, SA và flashcard được chấp nhận lưu
- **THEN** quiz và bộ thẻ được lưu riêng theo model đã review, truy về cùng lần sinh/nguồn và hiển thị chung để review

### Requirement: Tạo lại thay thế sau thành công và giữ bản cũ

Hệ thống SHALL tạo bản mới khi sinh lại, chỉ đánh dấu bản cũ đã thay thế và ẩn khỏi danh sách chính sau khi bản mới lưu thành công; giữ bản cũ riêng tư trong DB. UI SHALL cảnh báo chỉnh sửa chưa lưu trước tạo lại.

#### Scenario: Tạo lại thành công
- **WHEN** bản mới sinh và lưu thành công
- **THEN** danh sách chính hiển thị bản mới, record cũ được giữ và đánh dấu đã thay thế; không approve/publish bản nào

#### Scenario: Sinh hoặc lưu bản mới thất bại
- **WHEN** AI lỗi hoặc lưu bản mới thất bại
- **THEN** bản cũ không bị xóa/ẩn/chuyển trạng thái do thao tác thất bại và không xuất hiện nhóm bộ lưu dở như kết quả thành công

### Requirement: Cho phép lưu draft rỗng

Hệ thống SHALL cho người tạo xóa hết item và lưu draft rỗng; thao tác này không đồng nghĩa nội dung đã được duyệt hoặc xuất bản.

#### Scenario: Xóa hết item rồi tải lại
- **WHEN** người tạo xóa hết item và lưu thành công
- **THEN** tải lại phản ánh draft rỗng và learner không được nhận draft đó

### Requirement: D02 chỉ áp dụng ở mức bộ

Thiết kế assessment SHALL thể hiện yêu cầu ở mức cả quiz/bộ flashcard, không ở từng câu/thẻ; mặc định do người tạo chọn và được chưa chọn trong draft. Yêu cầu riêng từng lần giao SHALL không thay đổi nội dung nguồn hoặc yêu cầu của lớp khác. Chọn/duyệt/thực thi theo lần giao thuộc B2/C2, không triển khai trong B1.

#### Scenario: Draft chưa chọn bắt buộc
- **WHEN** người tạo lưu draft chưa chọn yêu cầu
- **THEN** schema không tự đổi trạng thái chưa chọn thành bắt buộc hoặc tùy chọn

#### Scenario: Review mapping hai lớp dùng cùng bộ
- **WHEN** review schema CT-02/CT-03 cho một bộ bắt buộc ở lớp A và tùy chọn ở lớp B
- **THEN** mapping biểu diễn được hai yêu cầu theo lần giao mà không thêm cờ từng câu/thẻ hoặc sửa bản nguồn; chưa coi đây là allocation runtime đã triển khai

### Requirement: Xuất bản nguồn thủ công theo D09

Hệ thống SHALL chỉ cho chủ roadmap tạo snapshot insert-only từ toàn bộ roadmap đã lưu bằng thao tác xác nhận chủ động; không tự publish khi sinh câu hỏi, không hẹn giờ hoặc thay scope/approve assessment. Snapshot SHALL giữ nodes/edges/resources inline, định danh UUID và thời điểm UTC. B1 SHALL không mở quyền đọc snapshot cho learner.

#### Scenario: Chủ xuất bản và tiếp tục sửa Draft
- **WHEN** chủ roadmap xác nhận xuất bản phiên bản V1 rồi sửa Draft
- **THEN** nguồn câu hỏi Published V1 đọc nội dung snapshot cũ và không bị thay bằng Draft mới

#### Scenario: Người ngoài hoặc nguồn xuất bản stale
- **WHEN** learner/teacher ngoài owner gọi xuất bản hoặc Draft revision đã đổi
- **THEN** từ chối trước khi ghi snapshot thành công, không tự cấp quyền hoặc ghi đè phiên bản cũ

### Requirement: Writer revision và ghi nguồn nhất quán

Hệ thống SHALL tăng sourceRevision qua repository save/saveAll và consumer realtime hiện hữu; CAS SHALL ngăn stale repository write, consumer SHALL so Redis entry ID số tin cậy để không ghi lại event cũ. Ghi source fence và private family/snapshot SHALL cùng transaction; môi trường không hỗ trợ transaction SHALL báo lỗi và không fallback ghi rời.

#### Scenario: Nội dung Draft quay lại giá trị cũ
- **WHEN** nội dung đi A→B→A qua writer mới
- **THEN** revision vẫn khác và bản câu hỏi nguồn cũ không được coi là hiện hành

#### Scenario: Realtime gửi lại hoặc đảo thứ tự
- **WHEN** Redis entry có ID không lớn hơn watermark đã lưu
- **THEN** không cập nhật nodes/edges hoặc tăng revision cho event đó

#### Scenario: Nguồn thay đổi đồng thời với ghi
- **WHEN** source fence không khớp hoặc transaction ghi xung đột/thất bại
- **THEN** không báo lưu thành công, không chấp nhận draft như nguồn hiện tại hoặc chuyển bản cũ thành đã thay thế ngoài transaction

### Requirement: Gate nội dung node chưa lưu ở giao diện

UI SHALL đối chiếu raw HTML hash của node đang mở với ref server trước tạo/lưu/xuất bản Draft, hướng dẫn lưu/chờ đồng bộ và tải lại nếu khác. Gate này SHALL không được trình bày như flush toàn graph Yjs. Published SHALL so đúng pinned version và không bị đối chiếu nội dung Draft local.

#### Scenario: Yjs đã nhận nhưng Mongo chưa lưu node
- **WHEN** HTML local khác hash node từ server
- **THEN** UI từ chối thao tác và hiển thị nguồn đang chờ lưu/đã đổi, không gọi generate/publish như đã đồng bộ
