# Spec Delta

## ADDED Requirements

### Requirement: Quiz dùng chung một phiên chỉnh sửa
Giáo viên SHALL mở Quiz từ Content Library, Node, Roadmap hoặc Class trong `QuizQuestionsPage` và giữ ngữ cảnh quay lại bằng `returnTo` trong URL. Metadata, Settings, câu hỏi, đáp án, thứ tự, Code Snippet và Illustration SHALL chỉ được giữ trong phiên editor cho tới khi Save.

#### Scenario: Mở Quiz từ Content Library
- **WHEN** giáo viên chọn mở Quiz trong Content Library
- **THEN** editor tải đúng Quiz metadata, câu hỏi, đáp án và Illustration theo Quiz ID; URL giữ đường quay lại Content Library kể cả sau refresh

#### Scenario: Mở Quiz từ Node, Roadmap hoặc Class
- **WHEN** giáo viên mở Quiz từ Node, Roadmap hoặc Class
- **THEN** cùng editor tải đúng Quiz và khi Back/Exit quay về context nguồn đã truyền trong URL

#### Scenario: Hủy thay đổi chưa lưu
- **WHEN** giáo viên chọn Cancel trong editor
- **THEN** mọi thay đổi metadata, Settings, câu hỏi, đáp án, thứ tự và Illustration chưa lưu bị bỏ; Quiz đã lưu không đổi

#### Scenario: Rời editor khi có thay đổi
- **WHEN** giáo viên Back/Exit, điều hướng hoặc tải lại trang khi phiên chỉnh sửa còn thay đổi chưa lưu
- **THEN** giao diện cảnh báo; chọn tiếp tục ở lại giữ nội dung đang chỉnh, còn xác nhận rời trang bỏ thay đổi chưa lưu

### Requirement: Quiz được so sánh trước khi Save
Trước khi lưu Quiz hiện có, frontend SHALL chuẩn hóa và so sánh metadata có thể chỉnh sửa cùng toàn bộ danh sách câu hỏi, thứ tự, đáp án, lựa chọn, nội dung, Code Snippet và Illustration với baseline đã tải. So sánh SHALL bỏ trạng thái UI, ID tạm và khác biệt thứ tự key JSON.

#### Scenario: Save khi Quiz không thay đổi
- **WHEN** dữ liệu chuẩn hóa trong phiên giống baseline
- **THEN** editor không gọi API Save, không tạo Quiz mới và không cập nhật `updatedAt`

#### Scenario: Bắt được thay đổi dữ liệu Quiz
- **WHEN** bất kỳ trường nội dung có ý nghĩa hoặc thứ tự câu hỏi khác baseline
- **THEN** editor coi Quiz là đã thay đổi và tiếp tục kiểm tra usage trước khi Save

### Requirement: Save Quiz chưa được dùng là một thao tác nguyên tử
Quiz chưa có tham chiếu sử dụng trong Draft, Published, Class hoặc dữ liệu legacy được hỗ trợ SHALL được cập nhật trực tiếp với Quiz ID hiện tại. Backend SHALL ghi metadata và các thay đổi câu hỏi của một Save thành công đầy đủ hoặc không ghi thay đổi nào.

#### Scenario: Lưu Quiz chưa được dùng
- **WHEN** giáo viên Save Quiz có thay đổi và backend xác nhận không có usage
- **THEN** Quiz được lưu với ID hiện tại, bao gồm metadata, câu hỏi, đáp án, thứ tự và Illustration

#### Scenario: Một phần ghi Quiz thất bại
- **WHEN** một phần thao tác Save Quiz không thể lưu thành công
- **THEN** backend rollback toàn bộ thao tác; frontend báo lỗi và giữ nguyên nội dung trong editor

#### Scenario: API ghi trực tiếp Quiz đã được dùng
- **WHEN** client gọi bất kỳ API ghi metadata/câu hỏi nào cho Quiz có usage Draft, Published, Class hoặc legacy
- **THEN** backend từ chối sửa Quiz gốc và giữ dữ liệu không đổi

### Requirement: Save Quiz đã được dùng tạo Quiz mới trong thư viện
Khi Quiz có usage trong Draft, Published, Class hoặc dữ liệu legacy được hỗ trợ, Save có thay đổi SHALL mở luồng Create Quiz hiện có với toàn bộ nội dung đang chỉnh sửa và cho phép nhập tên Quiz mới. Tạo Quiz mới SHALL không thay thế asset nguồn hoặc attachment.

#### Scenario: Tạo bản Quiz mới từ nội dung đang chỉnh sửa
- **WHEN** giáo viên chọn Create từ Dialog Save as New và cung cấp tên hợp lệ
- **THEN** hệ thống tạo Quiz đầy đủ metadata, câu hỏi, đáp án, thứ tự và Illustration với ID mới, được liệt kê trong Content Library

#### Scenario: Hủy Dialog Save as New
- **WHEN** giáo viên đóng hoặc Cancel Dialog tạo Quiz mới
- **THEN** Quiz nguồn không đổi và phiên editor giữ nguyên toàn bộ nội dung đang chỉnh để giáo viên tiếp tục

#### Scenario: Tạo Quiz mới không thay usage
- **WHEN** Quiz mới được tạo từ Quiz nguồn đang gắn ở Draft, Published hoặc Class
- **THEN** mọi attachment tiếp tục trỏ tới asset nguồn; hệ thống không hiển thị nơi sử dụng, hỏi vị trí thay hoặc tự chạy Replace Usage

#### Scenario: Bảo toàn Quiz gốc và kết quả cũ
- **WHEN** Quiz mới được tạo thành công
- **THEN** Quiz gốc, attachments, Quiz Attempt, Submission, điểm và lịch sử học tập đã có giữ nguyên

### Requirement: Illustration của lựa chọn đáp án được lưu đầy đủ
Quiz SHALL lưu, tải, hiển thị và copy Illustration của từng lựa chọn đáp án như một file reference, cùng với Illustration ở cấp câu hỏi.

#### Scenario: Lưu và tải lại Illustration đáp án
- **WHEN** giáo viên thêm Illustration cho một lựa chọn và Save Quiz thành công
- **THEN** mở lại Quiz hoặc preview Quiz trả đúng file reference cho lựa chọn đó

#### Scenario: Save as New dùng lại Illustration đáp án
- **WHEN** giáo viên tạo Quiz mới từ Quiz đang chỉnh có Illustration đáp án
- **THEN** Quiz mới giữ cùng file reference mà không upload lại file hoặc tạo bản sao vật lý
