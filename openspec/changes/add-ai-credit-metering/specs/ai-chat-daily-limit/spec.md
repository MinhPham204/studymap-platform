# Spec Delta

## Purpose

Giới hạn số lượt hỏi chatbot node mỗi người dùng được dùng trong một ngày, theo vai trò, để kiểm soát chi phí LLM mà không trừ credit của học sinh hay giáo viên.

## ADDED Requirements

### Requirement: Chatbot node không trừ credit
Hỏi đáp chatbot node SHALL không gọi trừ credit của bất kỳ vai trò nào. Quyền đọc node và quyền sở hữu phiên chat hiện có SHALL tiếp tục được kiểm tra trước hạn mức.

#### Scenario: Học sinh hỏi trong node được giao
- **WHEN** học sinh có quyền đọc node gửi một câu hỏi hợp lệ và còn lượt trong ngày
- **THEN** hệ thống trả lời như hiện tại và số dư credit của học sinh không thay đổi

#### Scenario: Không có quyền đọc node
- **WHEN** người dùng hỏi trong node hoặc phiên chat không thuộc quyền của mình
- **THEN** hệ thống trả lỗi từ chối truy cập như hiện tại và không tính lượt

### Requirement: Hạn mức lượt hỏi theo ngày và theo vai trò
Hệ thống SHALL giới hạn số câu hỏi chatbot node của mỗi người dùng trong một ngày. Hạn mức lấy từ cấu hình theo vai trò (STUDENT, TEACHER). Ngày SHALL tính theo múi giờ `Asia/Ho_Chi_Minh` và đặt lại lúc 00:00. Hạn mức MUST áp dụng gộp trên mọi node và mọi phiên chat của người dùng.

#### Scenario: Còn lượt
- **WHEN** số câu hỏi đã tính trong ngày của người dùng nhỏ hơn hạn mức của vai trò
- **THEN** hệ thống xử lý câu hỏi và tăng số lượt đã dùng thêm một

#### Scenario: Hết lượt
- **WHEN** người dùng đã dùng hết hạn mức của ngày và gửi thêm câu hỏi
- **THEN** hệ thống trả HTTP 429 với mã lỗi hết lượt, số lượt còn lại bằng 0 và thời điểm đặt lại, đồng thời không gọi LLM

#### Scenario: Sang ngày mới
- **WHEN** người dùng đã hết lượt hôm trước và hỏi sau 00:00 giờ Việt Nam
- **THEN** hệ thống tính lượt theo ngày mới và xử lý câu hỏi

#### Scenario: Đổi node hoặc phiên chat
- **WHEN** người dùng hết lượt rồi mở phiên chat mới ở một node khác
- **THEN** hệ thống vẫn trả 429 vì hạn mức là của người dùng trong ngày

### Requirement: Lượt hỏi thất bại không bị tính
Một câu hỏi SHALL chỉ bị tính khi hệ thống trả được câu trả lời. Khi lỗi LLM, nguồn node thay đổi hoặc nguồn node không khả dụng, lượt đã giữ cho câu hỏi đó MUST được trả lại.

#### Scenario: LLM lỗi
- **WHEN** câu hỏi đã được giữ lượt nhưng LLM lỗi và người dùng nhận lỗi tạm thời
- **THEN** số lượt đã dùng trong ngày trở về giá trị trước câu hỏi đó

#### Scenario: Request không hợp lệ
- **WHEN** câu hỏi bị từ chối vì dữ liệu không hợp lệ hoặc không có quyền
- **THEN** số lượt đã dùng không thay đổi

### Requirement: Người dùng biết số lượt còn lại
Hệ thống SHALL trả hạn mức, số lượt còn lại và thời điểm đặt lại kèm mỗi câu trả lời thành công. Hệ thống SHALL có cách đọc các giá trị này mà không cần gửi câu hỏi. Giao diện SHALL hiển thị số lượt còn lại và khóa ô nhập khi hết lượt.

#### Scenario: Mở khung chat
- **WHEN** người dùng mở khung chat của một node
- **THEN** giao diện hiển thị số lượt còn lại trong ngày lấy từ backend

#### Scenario: Nhận 429
- **WHEN** backend trả 429 hết lượt
- **THEN** giao diện giữ lịch sử hội thoại, khóa ô nhập và hiển thị thời điểm được hỏi tiếp

### Requirement: Bộ đếm lỗi không chặn việc học
Khi kho đếm lượt hỏi không khả dụng, hệ thống SHALL vẫn xử lý câu hỏi đã qua kiểm tra quyền. Hệ thống SHALL ghi log cảnh báo không chứa nội dung câu hỏi.

#### Scenario: Kho đếm lượt ngừng hoạt động
- **WHEN** không đọc hoặc ghi được bộ đếm lượt hỏi
- **THEN** người dùng có quyền vẫn nhận câu trả lời, và hệ thống ghi cảnh báo kèm userId và mã lỗi, không ghi nội dung câu hỏi
