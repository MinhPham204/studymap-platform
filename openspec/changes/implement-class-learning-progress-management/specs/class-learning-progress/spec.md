# Spec Delta

## Purpose

Cho phép chủ lớp xem tiến độ học hiện hành theo lớp, allocation, học sinh và node, đồng thời đọc bằng chứng trong đúng kế hoạch học được giao để hỗ trợ người học an toàn.

## ADDED Requirements

### Requirement: Chủ lớp truy vấn được tổng quan tiến độ theo class và allocation

Hệ thống SHALL cung cấp tổng quan tiến độ cho chủ lớp và ngữ cảnh allocation với thống kê dựa trên node học hiện hành, audience đủ điều kiện và evidence hiện có.

#### Scenario: Xem tổng quan lớp
- **WHEN** chủ lớp truy vấn tiến độ mà không chọn allocation
- **THEN** hệ thống trả về thống kê class và các allocation cùng số eligible learners, completed, in progress, not started và overdue theo chính sách mẫu số hiện hành, không lấy trung bình phần trăm của từng học sinh

#### Scenario: Xem một allocation
- **WHEN** chủ lớp chọn allocation thuộc class
- **THEN** hệ thống trả về danh tính allocation, Published context hiện hành, các node học theo thứ tự Published, số liệu learner-node và các trang học sinh trong audience đủ điều kiện

#### Scenario: Không có eligible learner-node
- **WHEN** class hoặc allocation không có cặp học sinh-node đủ điều kiện
- **THEN** hệ thống trả mẫu số bằng không và hiển thị trạng thái không có dữ liệu đủ điều kiện, không diễn giải thành một lớp đã hoàn thành 100%

### Requirement: Student View và Node View đối chiếu cùng tập eligible

Hệ thống SHALL cho phép chủ lớp xem tổng hợp theo học sinh và theo node từ cùng allocation, audience và Published context; bộ lọc/phân trang học sinh MUST NOT làm sai lệch thống kê toàn cục.

#### Scenario: Tổng hợp từng học sinh
- **WHEN** chủ lớp mở Student View
- **THEN** mỗi học sinh có số node completed trên tổng node eligible, phần trăm completion và trạng thái học riêng; missing progress evidence được tính là chưa hoàn thành

#### Scenario: Tổng hợp từng node
- **WHEN** chủ lớp mở Node View
- **THEN** mỗi node hiển thị số eligible, completed, in progress, not started và overdue cùng danh sách học sinh có thể drilldown

#### Scenario: Lọc và đổi trang
- **WHEN** chủ lớp tìm học sinh, lọc learning status hoặc overdue, rồi đổi trang
- **THEN** kết quả danh sách phản ánh bộ lọc và phân trang, còn class/allocation/node aggregates vẫn được tính trên toàn bộ tập eligible

### Requirement: Matrix thể hiện trạng thái học theo học sinh và node

Hệ thống SHALL cung cấp Student × Node Matrix chỉ gồm node học trong Published order và learner-node eligible; mỗi cell SHALL có đúng một trạng thái NOT_STARTED, IN_PROGRESS hoặc COMPLETED, còn deadline được thể hiện độc lập.

#### Scenario: Matrix có node trang trí hoặc không thuộc audience
- **WHEN** chủ lớp xem matrix của allocation có node trang trí hoặc một học sinh không thuộc audience của group allocation
- **THEN** node trang trí bị loại khỏi matrix và học sinh ngoài audience không xuất hiện trong allocation matrix

#### Scenario: In progress nhưng chưa hoàn thành node nào
- **WHEN** học sinh đã có evidence học tập một phần như video progress nhưng chưa đạt completion của node
- **THEN** matrix thể hiện IN_PROGRESS và Student View không gọi học sinh là NOT_STARTED chỉ vì số node completed bằng không

#### Scenario: Mở chi tiết từ matrix
- **WHEN** chủ lớp chọn cell của một học sinh và node
- **THEN** Student Learning Detail mở ở đúng allocation và tập trung vào node đã chọn

### Requirement: Học trạng thái và deadline được hiển thị riêng

Hệ thống SHALL phân biệt learning status NOT_STARTED, IN_PROGRESS, COMPLETED khỏi deadline status NO_DEADLINE, NOT_DUE, OVERDUE, ON_TIME, LATE hoặc UNKNOWN, chỉ dùng timestamp/effective schedule có nguồn tin cậy.

#### Scenario: Chưa đến hạn hoặc quá hạn
- **WHEN** deadline hiệu lực có thể xác định từ lịch allocation/node/activity hiện hành
- **THEN** hệ thống hiển thị NOT_DUE trước hạn hoặc OVERDUE sau hạn khi work chưa hoàn thành, độc lập với learning status

#### Scenario: Không đủ bằng chứng deadline
- **WHEN** thiếu deadline hiệu lực hoặc thiếu timestamp đáng tin cậy để xác định hoàn thành đúng/trễ hạn
- **THEN** hệ thống hiển thị NO_DEADLINE hoặc UNKNOWN tương ứng và không dùng updatedAt làm completion time

#### Scenario: Deadline hiện hành đã thay đổi
- **WHEN** hệ thống không thể xác định lịch sử deadline cần áp dụng cho một kết quả cũ
- **THEN** trạng thái lịch sử là UNKNOWN hoặc unavailable; hệ thống không tự đặt chính sách hồi tố hay sửa timestamp evidence

### Requirement: Student Learning Detail là bản đọc đầy đủ của Effective Learning Plan

Hệ thống SHALL cho chủ lớp đọc kế hoạch hiệu lực của học sinh trong allocation, gồm Published/class-only resources và activities, override requirement/deadline, active placements, trạng thái và evidence từng loại; mọi dữ liệu MUST được cô lập theo allocation và identity lưu trong evidence.

#### Scenario: Xem plan và hoạt động
- **WHEN** chủ lớp mở chi tiết học tập của học sinh eligible
- **THEN** họ thấy node cùng nội dung, quiz/assignment/video/content/PDF/flashcard liên quan và trạng thái/evidence có sẵn trong đúng context, bao gồm hoạt động node hoặc roadmap ở đúng vị trí nguồn

#### Scenario: Quiz và assignment có lịch sử
- **WHEN** quiz có nhiều attempt hoặc assignment có nhiều submission round, trạng thái chờ chấm hay yêu cầu làm lại
- **THEN** chi tiết giữ attempt/round, best score, attempt count, grading/resubmission state theo dữ liệu hiện có và không biến pending thành completed/score không có

#### Scenario: Resource placement bị ẩn hoặc gỡ
- **WHEN** activity/resource không còn active hoặc không thuộc Published/class-only effective plan hiện hành
- **THEN** nó không được tính vào matrix/completion hiện hành; evidence cũ không bị xóa, gán sang node khác hoặc nhập vào version/allocation khác

#### Scenario: Dữ liệu learner không truy xuất được
- **WHEN** chi tiết progress/evidence hiện tại không truy xuất được hoặc có identity không nhất quán
- **THEN** giao diện báo unavailable riêng phần dữ liệu đó thay vì trình bày 0% hoặc chưa bắt đầu

### Requirement: Endpoint bảo vệ class ownership và audience

Mọi truy vấn tiến độ và learner plan SHALL chỉ cho phép teacher sở hữu class; allocation phải thuộc class và student phải nằm trong audience hiệu lực, gồm group membership/enrollment identity theo quy tắc hiện hành.

#### Scenario: Truy cập hợp lệ
- **WHEN** teacher là chủ class, allocation thuộc class đó và student thuộc audience hiện hành
- **THEN** hệ thống chỉ trả tiến độ trong phạm vi class/allocation/student được yêu cầu

#### Scenario: Truy cập chéo hoặc student không eligible
- **WHEN** người gọi không phải chủ class, allocation thuộc class khác, hoặc student không thuộc audience/group/enrollment của allocation
- **THEN** hệ thống từ chối truy cập và không tiết lộ dữ liệu tiến độ hoặc evidence ngoài phạm vi

### Requirement: Tiến độ chỉ đọc và thông báo do giáo viên gửi thủ công

Student Learning Detail SHALL be read-only; giao diện SHALL chỉ mở luồng Announcement hiện có cho Whole class hoặc Group và SHALL NOT tự gửi, lên lịch, hoặc gửi tới studentID cá nhân.

#### Scenario: Giáo viên hỗ trợ học sinh
- **WHEN** giáo viên mở hành động hỗ trợ từ một hàng/cell/chi tiết học sinh
- **THEN** hệ thống mở hoặc điền trước nội dung đơn giản trong luồng Announcement hiện có, để giáo viên tự chọn class/group, xem lại và chủ động gửi

#### Scenario: Giáo viên xem chi tiết
- **WHEN** giáo viên đọc hoặc tải lại Student Learning Detail
- **THEN** request không tạo hoặc sửa progress, quiz attempt, assignment submission, video tracking, resource placement hay activity evidence của học sinh
