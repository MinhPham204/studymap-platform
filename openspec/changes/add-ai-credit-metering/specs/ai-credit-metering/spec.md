# Spec Delta

## Purpose

Quy định cách các tác vụ AI tạo nội dung tính, trừ và hoàn credit trong ví của người khởi chạy, để chi phí LLM gắn với credit đã cấp hoặc đã mua.

## ADDED Requirements

### Requirement: Tác vụ AI tạo nội dung phải trừ credit trước khi gọi LLM
Hệ thống SHALL trừ credit của người dùng đã xác thực trước khi gọi LLM cho các tác vụ: sinh lộ trình, sinh nội dung node, sinh knowledge check, tóm tắt node và quiz cấp lộ trình. Chi phí mỗi tác vụ SHALL lấy từ cấu hình. Tác vụ MUST không gọi LLM khi việc trừ credit chưa thành công.

#### Scenario: Đủ credit
- **WHEN** giáo viên còn đủ credit và khởi chạy sinh nội dung node
- **THEN** hệ thống trừ đúng chi phí đã cấu hình cho tác vụ, ghi một giao dịch USAGE, rồi mới gọi LLM và trả kết quả

#### Scenario: Thiếu credit
- **WHEN** tổng credit còn hiệu lực nhỏ hơn chi phí của tác vụ
- **THEN** hệ thống trả HTTP 402 với mã lỗi thiếu credit, không gọi LLM, không tạo job và không thay đổi số dư

#### Scenario: Sinh lộ trình bất đồng bộ
- **WHEN** giáo viên đủ credit gửi yêu cầu sinh lộ trình
- **THEN** hệ thống trừ credit trước khi tạo hoặc dispatch job và trả 202 như hiện tại

#### Scenario: Không có danh tính người dùng
- **WHEN** request tới tác vụ tạo nội dung không có JWT người dùng hợp lệ
- **THEN** hệ thống từ chối trước khi gọi payment-service hoặc LLM

### Requirement: Chi phí tác vụ hiển thị được trước khi chạy
Hệ thống SHALL cho người dùng đã đăng nhập đọc bảng chi phí credit hiện hành của từng tác vụ tạo nội dung. Giá hiển thị MUST trùng với giá được trừ khi chạy.

#### Scenario: Xem chi phí trước khi sinh
- **WHEN** giáo viên mở hộp thoại sinh lộ trình hoặc sinh knowledge check
- **THEN** giao diện hiển thị chi phí credit của tác vụ lấy từ backend

#### Scenario: Thiếu credit trên giao diện
- **WHEN** backend trả 402 cho một tác vụ tạo nội dung
- **THEN** giao diện báo không đủ credit, giữ dữ liệu người dùng đã nhập và đưa ra lối vào trang mua credit

### Requirement: Mỗi lần chạy chỉ bị trừ một lần
Mỗi lần chạy tác vụ SHALL có một `referenceId` ổn định gửi kèm khi trừ credit. Gửi lại cùng request vì lỗi mạng MUST không trừ thêm. Mỗi lần retry job do người dùng yêu cầu SHALL được tính là một lần chạy mới với `referenceId` riêng.

#### Scenario: Gửi lại khi timeout mạng
- **WHEN** ai-service gửi lại lệnh trừ credit với cùng `referenceId` sau khi lần đầu đã thành công
- **THEN** payment-service trả lại kết quả cũ và số dư chỉ bị trừ một lần

#### Scenario: Hai yêu cầu retry đồng thời
- **WHEN** hai yêu cầu retry (job hoặc step) cùng nhắm một job đã thất bại
- **THEN** chỉ một yêu cầu được nhận và bị trừ credit; yêu cầu còn lại nhận lỗi conflict và không bị trừ

#### Scenario: Retry job đã thất bại
- **WHEN** giáo viên retry một job sinh lộ trình đã thất bại và đã được hoàn credit
- **THEN** hệ thống trừ credit cho lần chạy mới bằng `referenceId` của lần chạy đó, trước khi dispatch lại

### Requirement: Hoàn credit khi tác vụ thất bại
Khi một lần chạy đã trừ credit nhưng thất bại trước khi giao kết quả (lỗi LLM, timeout, phản hồi AI không hợp lệ, hàng đợi đầy, job bị watchdog đánh dấu thất bại), hệ thống SHALL hoàn toàn bộ credit của lần chạy đó đúng một lần.

#### Scenario: Sinh nội dung node lỗi LLM
- **WHEN** LLM lỗi sau khi đã trừ credit cho một yêu cầu sinh nội dung node
- **THEN** người dùng nhận lỗi tác vụ và số dư trở lại như trước khi gọi

#### Scenario: Job sinh lộ trình chuyển FAILED
- **WHEN** job sinh lộ trình của một lần chạy chuyển sang FAILED
- **THEN** hệ thống hoàn credit của lần chạy đó, ghi một giao dịch REFUND và không hoàn thêm khi trạng thái FAILED được ghi lại lần nữa

#### Scenario: Lần chạy bị bỏ dở
- **WHEN** credit đã bị trừ nhưng tiến trình dừng hoặc kho dữ liệu lỗi trước khi lần chạy được kết thúc, và quá thời hạn cấu hình
- **THEN** hệ thống hoàn credit của lần chạy đó; job sinh lộ trình còn đang chạy thì không bị hoàn, job đã hoàn tất thì giữ phí

#### Scenario: Tác vụ thành công
- **WHEN** tác vụ trả kết quả thành công
- **THEN** hệ thống không hoàn credit, kể cả khi người dùng sau đó bỏ draft

### Requirement: API hoàn credit nội bộ
`payment-service` SHALL cung cấp `POST /api/v1/internal/credits/refund`, xác thực bằng `X-Internal-Api-Key` giống consume. API nhận `userId`, `referenceId` của giao dịch USAGE gốc và `refundReferenceId`, rồi hoàn đúng số đã trừ vào các grant gốc. API MUST idempotent theo `refundReferenceId`.

#### Scenario: Hoàn thành công
- **WHEN** caller nội bộ hợp lệ yêu cầu hoàn một giao dịch USAGE của user đó
- **THEN** hệ thống cộng lại phần đã trừ vào từng grant gốc, ghi một giao dịch REFUND liên kết giao dịch gốc và cập nhật số dư

#### Scenario: Grant gốc đã hết hạn
- **WHEN** một grant bị trừ trong giao dịch gốc đã hết hạn tại thời điểm hoàn
- **THEN** phần thuộc grant đó không được cộng vào số dư khả dụng, và giao dịch REFUND ghi rõ số credit thực sự được hoàn

#### Scenario: Hoàn lặp lại
- **WHEN** caller gửi lại cùng `refundReferenceId`
- **THEN** hệ thống trả kết quả lần hoàn trước và không cộng thêm credit

#### Scenario: Hai lệnh hoàn đồng thời cho một giao dịch
- **WHEN** hai lệnh hoàn cho cùng giao dịch USAGE được xử lý đồng thời
- **THEN** credit chỉ được cộng lại một lần

#### Scenario: Giao dịch gốc không thuộc user
- **WHEN** `referenceId` gốc không tồn tại, không phải USAGE hoặc thuộc user khác
- **THEN** hệ thống trả lỗi, không thay đổi số dư và không tiết lộ giao dịch của user khác

#### Scenario: Thiếu credential nội bộ
- **WHEN** request không có `X-Internal-Api-Key` hợp lệ, kể cả khi có JWT người dùng
- **THEN** hệ thống từ chối trước khi đọc hoặc thay đổi ledger

### Requirement: Không chạy miễn phí khi payment-service lỗi
Khi payment-service không phản hồi hoặc lỗi trong lúc trừ credit, hệ thống SHALL từ chối tác vụ tạo nội dung bằng lỗi tạm thời và MUST không gọi LLM. Khi lệnh hoàn credit lỗi, hệ thống SHALL lưu lại để thử lại, không bỏ qua.

#### Scenario: Payment-service ngừng khi trừ
- **WHEN** lệnh trừ credit bị timeout hoặc nhận lỗi 5xx
- **THEN** người dùng nhận lỗi 503 tạm thời và LLM không được gọi

#### Scenario: Payment-service ngừng khi hoàn
- **WHEN** tác vụ thất bại nhưng lệnh hoàn credit lỗi
- **THEN** yêu cầu hoàn được giữ lại và thử lại với cùng `refundReferenceId` cho tới khi thành công

#### Scenario: Phản hồi không phải của sổ cái
- **WHEN** lệnh hoàn nhận 404 hoặc 409 không mang mã "không có giao dịch để hoàn" hay "đã hoàn"
- **THEN** yêu cầu hoàn vẫn ở trạng thái chờ và được thử lại

### Requirement: Hạn mức gói vẫn áp dụng độc lập với credit
Việc trừ credit SHALL không thay thế kiểm tra quota `ROADMAP` hiện có khi lưu kết quả AI thành lộ trình mới. Bị chặn bởi quota ở bước lưu MUST không làm hoàn credit của lần sinh đã thành công.

#### Scenario: Hết quota lộ trình sau khi sinh
- **WHEN** lần sinh lộ trình thành công nhưng lúc lưu thì giáo viên đã hết quota `ROADMAP`
- **THEN** bước lưu trả lỗi quota như hiện tại và credit của lần sinh không bị hoàn
