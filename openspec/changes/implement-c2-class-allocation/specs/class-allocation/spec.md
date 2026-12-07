# Spec Delta

## Purpose

Allow teachers to allocate the current Published roadmap and class-specific learning content to private classes and groups with independent schedules and authenticated learner access.

## ADDED Requirements

### Requirement: Kết quả độc lập theo từng vị trí
Theo xác nhận ngày 09/11/2026, hệ thống MUST tách Quiz attempt, Assignment submission và Flashcard session theo allocation và `logicalActivityId`, giữ snapshot nội dung/kết quả bất biến. Evidence thiếu scope MUST được giữ trong luồng legacy/self-study, không tự kế thừa vào vị trí mới.

#### Scenario: Một bài dùng hai lần trong một allocation
- **WHEN** học sinh làm cùng asset ở hai vị trí của cùng allocation
- **THEN** số lượt, câu trả lời, bài nộp và tiến độ phiên học của vị trí thứ nhất không thay trạng thái vị trí thứ hai

#### Scenario: Request thiếu vị trí và nguồn có nhiều vị trí
- **WHEN** request học chỉ có allocation/asset và nguồn hiện hành có nhiều vị trí phù hợp
- **THEN** API từ chối thay vì chọn một vị trí hoặc gộp evidence

### Requirement: Deadline từng vị trí
Hệ thống MUST cho phép đặt/sửa/bỏ hạn từng activity. Hạn hiệu lực MUST ưu tiên activity, rồi node, rồi allocation. Hạn MUST không trước ngày bắt đầu allocation; thay lịch MUST không sửa lịch nguồn hay allocation khác. Kết quả đã nộp MUST giữ hạn hiệu lực và late classification đã ghi nhận.

#### Scenario: Gỡ hạn activity
- **WHEN** giáo viên bỏ hạn của một vị trí
- **THEN** vị trí đó dùng hạn node/allocation còn hiệu lực; vị trí khác và kết quả đã ghi nhận không đổi

### Requirement: Thông báo allocation có thể retry và mở đúng scope
Mutation giao học/lịch/yêu cầu MUST lưu event bền vững cùng dữ liệu. Dispatcher MUST dùng audience hiện tại của lớp/nhóm, giữ event identity khi retry và gửi qua transport hiện hữu. Reference MUST đủ lớp/allocation/roadmap; nội dung inbox MUST không lộ nội dung riêng khi quyền bị thu hồi.

#### Scenario: Retry sau lỗi transport
- **WHEN** publish thông báo lỗi rồi được thử lại
- **THEN** event vẫn pending cho đến khi gửi được và consumer khử trùng theo cùng event identity

#### Scenario: Mở thông báo sau khi bị gỡ khỏi nhóm
- **WHEN** học sinh mở liên kết allocation đã mất quyền
- **THEN** API đích từ chối; reference không tự cấp quyền xem hoặc làm bài

### Requirement: Xác nhận duyệt nội dung thủ công
Nội dung Quiz/Flashcard/Assignment tạo thủ công MUST dùng thao tác Publish/Đăng làm xác nhận duyệt; không yêu cầu bước Approve riêng. Nội dung chưa Đăng và chưa thuộc Published hiện hành MUST NOT được giao cho học sinh bằng API chọn nguồn. Việc tạo bản nháp trong màn soạn hoạt động lớp MUST NOT tự làm bản nháp khả dụng cho học sinh. AI knowledge check MUST giữ hợp đồng approve/publish hiện hữu.

#### Scenario: Nguồn thủ công chưa Đăng
- **WHEN** giáo viên chọn một asset thủ công chưa Đăng và chưa thuộc Published hiện hành để giao học
- **THEN** API từ chối nguồn đó, không coi quyền sở hữu hoặc cờ thư viện là bằng chứng duyệt

#### Scenario: Nguồn thủ công đã Đăng
- **WHEN** giáo viên có quyền giao nội dung thủ công đã Đăng
- **THEN** hệ thống cho phép dùng nội dung mà không thêm bước Approve riêng

### Requirement: Class groups
The system SHALL preserve existing class groups and group-targeted allocations, and any existing group access SHALL require current class membership. New allocation flows in the Class Workspace SHALL target the whole class; group management and group selection are deferred from that workspace while their API, records and legacy authorization remain available.

#### Scenario: Invalid member
- **WHEN** the owner adds a student from a different class
- **THEN** the request is rejected without changing the group

#### Scenario: Leaving a class
- **WHEN** a student leaves or is removed from a class
- **THEN** old group membership grants no access to that class's allocations

### Requirement: Current Published roadmap allocation
The system SHALL let owners allocate a roadmap with current Published content to their whole class. Existing group-targeted allocations SHALL remain readable and retain their audience without conversion. Each allocation SHALL expose stable `classId`, `allocationId` and `roadmapId` identifiers. New allocations MUST NOT pin a `roadmapVersionId`. Draft, unpublished, missing and unauthorized sources SHALL be rejected.

#### Scenario: Shared roadmap in two classes
- **WHEN** a teacher allocates the same published roadmap to two classes
- **THEN** each allocation has its own identity, schedule, audience and isolated learner results, and both read the roadmap's current Published content

#### Scenario: Multiple roadmaps
- **WHEN** a class receives several published roadmaps
- **THEN** students can distinguish and open each authorized allocation

#### Scenario: New allocation audience
- **WHEN** a teacher creates an allocation from the Class Workspace
- **THEN** the whole class is the audience and no group selector is shown

#### Scenario: Existing group allocation
- **WHEN** a class already has a group-targeted allocation
- **THEN** its group audience and access semantics remain unchanged, and it is not converted to whole-class

#### Scenario: Publish after allocation
- **WHEN** the roadmap owner publishes updated current Published content
- **THEN** existing allocations for that roadmap read the updated content, while prior learning evidence remains unchanged

### Requirement: Legacy version-bound allocation compatibility
An existing allocation with a stored `roadmapVersionId` SHALL retain that identity for compatible evidence reads. New allocation flows MUST NOT reassign legacy identities or expose version switching or restoration of an old roadmap graph.

#### Scenario: Legacy version-bound allocation
- **WHEN** an existing legacy allocation contains a `roadmapVersionId`
- **THEN** the stored identity remains unchanged for compatible evidence reads and the new allocation flow does not expose version switching or restore the old roadmap graph

### Requirement: Allocation schedules
Owners SHALL set, edit and remove class/group allocation and node deadlines. Learner-facing content and submission APIs SHALL use the same effective schedule and enforce the start date. Late submissions SHALL remain allowed and be identified as late using the applicable deadline. An edit SHALL NOT mutate the global source schedule or another allocation.

#### Scenario: Late submission
- **WHEN** an authorized learner submits after the effective deadline
- **THEN** the submission is accepted with its submitted time and late classification

#### Scenario: Remove a node deadline
- **WHEN** an owner removes a node deadline
- **THEN** content and submission views consistently use the remaining applicable allocation deadline, or no deadline if none remains

#### Scenario: Invalid schedule
- **WHEN** an owner sets a deadline before the applicable start date
- **THEN** the request is rejected without changing the saved schedule

### Requirement: Class and group announcements
Owners SHALL publish announcements to a class or group. Only current authorized recipients SHALL receive or read that announcement. Notifications SHALL link to the relevant authorized class/allocation and include roadmap/content or schedule changes when applicable.

#### Scenario: Group announcement
- **WHEN** an owner publishes an announcement to a group
- **THEN** current students in that group receive it and other students do not

### Requirement: Authenticated allocation contract
Learner access SHALL be derived from authenticated identity, current class membership, target group and start date. A/B integration SHALL receive `classId`, `allocationId`, `roadmapId`, effective schedule and learner permissions. Changing an ID SHALL NOT disclose another class's content or results. Learning evidence SHALL retain its authenticated allocation identity and immutable content/result snapshot; a legacy `roadmapVersionId`, when present, is historical metadata only.

#### Scenario: Same learner in two classes
- **WHEN** a learner submits work for the same content in two class allocations
- **THEN** each result remains scoped to its allocation and content snapshot after reload

#### Scenario: ID substitution
- **WHEN** an outsider substitutes a class, group or allocation ID
- **THEN** private reads and writes are denied and existing data is unchanged

### Requirement: Class-only node Quiz placement eligibility
Giáo viên MUST chỉ gán Quiz thuộc quyền sở hữu và đã được duyệt theo Publish/Đăng hoặc đã thuộc Published hiện hành. Lỗi nghiệp vụ từ API placement MUST được ánh xạ thành response theo `ErrorCode`, không trả HTTP 500 do thiếu exception advice cho controller.

#### Scenario: Asset chưa được duyệt
- **WHEN** giáo viên chọn Quiz không visible và không thuộc Published hiện hành
- **THEN** API từ chối bằng response nghiệp vụ `CANNOT_ACCESS_RESOURCE`, không trả HTTP 500

### Requirement: Class-only node Quiz soft removal
Class Quiz placement MUST hỗ trợ soft remove bằng `active=false`; thao tác chỉ áp dụng placement Quiz scope NODE đúng class/allocation/node. Không xóa placement, Quiz gốc, Published Roadmap, placement khác hoặc evidence. Placement inactive MUST bị loại khỏi learner activity inventory và không được dùng để bắt đầu attempt mới.

#### Scenario: Gỡ một Quiz placement
- **WHEN** chủ allocation gỡ Quiz placement scope NODE
- **THEN** placement được đánh dấu inactive, được ghi event, và Quiz/PUBLISHED/evidence cùng placement ở allocation/node khác không đổi

#### Scenario: Gỡ lặp lại
- **WHEN** giáo viên gửi lại DELETE cho placement đã inactive trong cùng allocation
- **THEN** API trả thành công idempotent và không ghi thêm event remove

#### Scenario: Không vượt phạm vi placement
- **WHEN** giáo viên gỡ bằng class/allocation/placement ID không khớp hoặc placement không phải Quiz scope NODE
- **THEN** API từ chối và không thay đổi placement khác

### Requirement: Ongoing attempts after Quiz placement removal
Attempt đã tồn tại trước khi gỡ MUST tiếp tục được đọc/lưu/submit/grading theo snapshot, deadline, auto-submit và AI Credit hiện hành; quyền tiếp tục chỉ dựa trên attempt sở hữu và membership allocation hiện tại, không đòi placement còn active. Attempt history, answers, scores và best attempt MUST được giữ.

#### Scenario: Attempt đang làm sau khi gỡ
- **WHEN** học sinh có attempt IN_PROGRESS trước lúc placement bị gỡ và còn là thành viên allocation
- **THEN** học sinh tiếp tục hoặc submit attempt đó bằng ID hiện có; không thể bắt đầu attempt mới từ node

### Requirement: Reassigning a removed node Quiz
Khi gán lại cùng Quiz vào đúng node/allocation, hệ thống MUST khôi phục placement inactive tương ứng với cùng placement ID và `logicalActivityId`, không tạo bản ghi trùng hoặc trộn evidence của placement khác. Việc remove/reactivate thay đổi learner inventory để consumer hiện có tính lại hoạt động hiện hành; evaluator unlock theo completion chưa thuộc phần đã triển khai của C2.

#### Scenario: Gán lại Quiz
- **WHEN** giáo viên gán lại cùng Quiz vào cùng node/allocation sau soft remove
- **THEN** placement ID và logicalActivityId cũ được kích hoạt lại, còn lịch sử/result/best attempt giữ nguyên
