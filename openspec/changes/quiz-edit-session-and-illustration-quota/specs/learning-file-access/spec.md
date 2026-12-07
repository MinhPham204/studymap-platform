# Spec Delta

## ADDED Requirements

### Requirement: Illustration Quiz được đọc theo quyền owner hoặc attempt
API file SHALL cho owner của file đọc Illustration Quiz/option của mình. Learner hoặc giáo viên xem bài SHALL chỉ đọc illustration trong `QuizAttempt` mà người gọi có quyền truy cập; việc biết URL hoặc file ID không cấp quyền.

#### Scenario: Chủ Quiz xem Illustration trong editor hoặc Library
- **WHEN** owner file mở Quiz editor hoặc preview bằng tài khoản của mình
- **THEN** Storage cho đọc file theo owner hiện có

#### Scenario: Learner xem Illustration của attempt được phép
- **WHEN** learner mở Quiz/answer trong attempt thuộc chính learner hoặc giáo viên mở attempt thuộc phạm vi quản lý theo quyền hiện có
- **THEN** Storage xác thực attempt và xác nhận file được tham chiếu trong snapshot của attempt trước khi trả bytes

#### Scenario: Người ngoài đoán URL hoặc attempt ID
- **WHEN** người gọi không sở hữu file và không có quyền đọc attempt tham chiếu file đó
- **THEN** Storage từ chối truy cập không để lộ metadata hoặc bytes

#### Scenario: Học sinh xem ảnh trong class-only Quiz
- **WHEN** Quiz được tạo trực tiếp trong class và `quiz.roadmapId` là null, nhưng attempt lưu allocation, roadmap, version và Quiz asset context hợp lệ
- **THEN** Roadmap xác minh quyền theo context đã lưu trên attempt, đồng thời yêu cầu file được tham chiếu trong snapshot; không từ chối chỉ vì `quiz.roadmapId` null

#### Scenario: Học sinh xem ảnh trong kết quả đã nộp
- **WHEN** chủ attempt lấy kết quả sau submit
- **THEN** response cung cấp ảnh question, option đã chọn và option đúng từ attempt snapshot; tải ảnh vẫn cần `attemptId` và Storage xác minh quyền snapshot

#### Scenario: Kết quả chưa được phép xem
- **WHEN** attempt chưa submit hoặc grading chưa hoàn tất
- **THEN** response không tiết lộ ảnh/đáp án review; endpoint ảnh vẫn chỉ cho phép file thuộc attempt của caller

#### Scenario: Roadmap authorization RPC không khả dụng
- **WHEN** Storage không nhận được kết quả xác minh quyền từ Roadmap trong deadline gRPC
- **THEN** Storage không trả file bytes và báo service unavailable; chỉ kết quả quyền đã được xác minh nhưng bị từ chối mới được báo forbidden

### Requirement: File Illustration còn được Quiz tham chiếu không bị xóa
Storage SHALL từ chối xóa file còn được Quiz, option hoặc Quiz Attempt snapshot tham chiếu. Gỡ hoặc thay reference trong editor SHALL không tự động xóa file.

#### Scenario: File còn được Quiz hoặc option trong thư viện tham chiếu
- **WHEN** owner yêu cầu xóa file đang được Quiz hoặc một option lưu reference
- **THEN** Storage từ chối xóa và giữ nguyên file cùng metadata

#### Scenario: File chỉ còn trong attempt snapshot
- **WHEN** Quiz hiện hành không còn dùng file nhưng một attempt snapshot còn tham chiếu file
- **THEN** Storage từ chối xóa để bảo toàn lượt làm và lịch sử cũ

#### Scenario: Không còn Quiz hoặc evidence tham chiếu
- **WHEN** không còn Quiz, option, attempt snapshot hoặc tham chiếu hợp lệ nào dùng file
- **THEN** owner có thể xóa file theo API hiện tại và Storage cập nhật dung lượng lưu theo chính sách hiện hành
