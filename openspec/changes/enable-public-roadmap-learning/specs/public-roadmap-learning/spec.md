# Spec Delta

## Purpose

Cho phép người học sử dụng Published public trong phạm vi cá nhân có thể tiếp tục, đồng thời bảo vệ quyền và dữ liệu riêng.

## ADDED Requirements

### Requirement: Preview và bắt đầu học độc lập
Preview MUST không ghi progress. STUDENT và TEACHER MUST có thể bắt đầu hoặc tiếp tục học roadmap public bằng workspace hiện có; ADMIN-only và khách MUST NOT ghi progress. Start MUST idempotent và không clone.

#### Scenario: Preview và start
- **WHEN** người có quyền mở preview rồi chọn Start Learning nhiều lần
- **THEN** preview không tạo trạng thái học, start mở Published workspace và chỉ có một identity học cá nhân

#### Scenario: Không có role học
- **WHEN** khách hoặc ADMIN-only cố bắt đầu học
- **THEN** backend từ chối ghi và không tạo trạng thái học

### Requirement: Scope cá nhân và allocation độc lập
Personal Learning MUST dùng user và roadmap; public và owner self-learning cùng scope. Mỗi allocation MUST tách progress, evidence, attempts và kết quả khỏi personal và allocation khác.

#### Scenario: Một người học ở hai lớp
- **WHEN** learner hoàn thành activity cá nhân và học cùng roadmap ở hai allocation
- **THEN** ba phạm vi giữ kết quả độc lập và không tự hoàn thành lẫn nhau

### Requirement: Published hiện hành và quyền truy cập
Learning MUST đọc Published hiện hành, không đọc Draft hoặc legacy graph làm nội dung; backend MUST kiểm tra quyền và membership của node, resource và activity trong context trước mỗi thao tác.

#### Scenario: Publish và thu hồi public
- **WHEN** Published thay đổi hoặc roadmap chuyển private
- **THEN** lần đọc tiếp theo dùng Published mới nếu còn quyền; nếu mất quyền thì từ chối nội dung, file, activity và AI nhưng giữ evidence cá nhân

#### Scenario: Public trở lại
- **WHEN** roadmap trở lại public
- **THEN** learner có thể tiếp tục evidence hợp lệ đã lưu; node mới chưa bắt đầu và node đã xóa không được tính

#### Scenario: AI dùng nội dung Published của learner
- **WHEN** STUDENT hoặc TEACHER hỏi AI về node trong personal learning
- **THEN** AI lấy nội dung và quan hệ node từ Published hiện hành qua quyền personal; Draft không được dùng làm ngữ cảnh và ADMIN-only bị từ chối

#### Scenario: Discussion chỉ gắn vào node Published được phép xem
- **WHEN** learner mở hoặc đăng Discussion cho node trong roadmap PUBLIC
- **THEN** backend cho phép node thuộc Published hiện hành, từ chối node chỉ có trong Draft và tiếp tục từ chối roadmap private nếu learner không có quyền riêng

### Requirement: Hoàn thành nội dung và node
Learner MUST hoàn thành Learning Content và PDF bằng Complete; video giữ tracking hiện hành. Backend MUST tự hoàn thành node khi mọi điều kiện bắt buộc trong Published và scope hợp lệ đã đạt; optional không chặn.

#### Scenario: Thiếu required activity
- **WHEN** nội dung và PDF đã hoàn thành nhưng quiz required chưa đạt
- **THEN** node chưa Done

#### Scenario: Đủ requirements
- **WHEN** tất cả requirement hiện hành đã hoàn thành hợp lệ
- **THEN** backend ghi Done, không áp dụng class-only requirement cho personal

### Requirement: Danh sách học cá nhân
My Learning MUST hiển thị roadmap cá nhân đã bắt đầu và roadmap được giao cho learner thuộc audience hợp lệ trong các section riêng. Allocation chưa mở MUST thể hiện Assigned, allocation đã mở để học MUST thể hiện Learning. Khi còn quyền card MUST mở workspace với đúng context; khi mất quyền MUST thể hiện Unavailable mà không tiết lộ metadata private. MVP không bắt buộc progress; saved items không hiển thị ở trang nhưng dữ liệu và chức năng hiện có MUST được bảo toàn.

#### Scenario: Giao trước khi học
- **WHEN** student thuộc audience hợp lệ được giao roadmap đã tới ngày bắt đầu nhưng chưa mở workspace
- **THEN** Class Roadmaps hiển thị allocation là Assigned mà không cần tạo marker riêng trước.

#### Scenario: Học theo lớp và cá nhân
- **WHEN** learner mở cùng roadmap cá nhân và theo hai allocation khác nhau
- **THEN** danh sách phân biệt một personal và hai allocation, không trộn context.

#### Scenario: Quyền bị thu hồi
- **WHEN** public learner không còn quyền độc lập sau khi roadmap chuyển private
- **THEN** card không cho tiếp tục và không lộ nội dung private, evidence không bị xóa

### Requirement: Hoạt động cá nhân
Workspace MUST hỗ trợ nội dung, resource, Quiz, Assignment, Flashcard, AI, Discussion và ghi chú cá nhân theo quyền và contract hiện hành; không tạo nghĩa vụ chấm lớp hoặc đưa dữ liệu lớp vào personal.

#### Scenario: Hoạt động thuộc lớp
- **WHEN** learner mở roadmap trong personal context
- **THEN** hoạt động, deadline, submission và ranking chỉ thuộc lớp không xuất hiện

### Requirement: Clone độc lập
Clone MUST tuân quyền và policy hiện hành, tạo identity mới và không sao chép progress, attempts, submissions, điểm hoặc ghi chú cá nhân.

#### Scenario: Clone sau khi học
- **WHEN** người được phép clone Published
- **THEN** bản sao độc lập không có evidence của nguồn
