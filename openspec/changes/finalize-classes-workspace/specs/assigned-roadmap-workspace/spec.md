# Spec Delta

## ADDED Requirements

### Requirement: Unified allocation learning items
Learning Plan SHALL kết hợp Published nodes, Learning Content, resources và activities với class-only placements trong một outline theo thứ tự Published; Teacher và Student SHALL dùng cùng cấu trúc hiệu lực với actions theo quyền.

#### Scenario: Hai allocation cùng roadmap
- **WHEN** một teacher thêm resource tại ROADMAP hoặc NODE trong allocation A
- **THEN** resource chỉ hiện trong allocation A và allocation-aware viewer của nó, không sửa Published graph hoặc `RoadMap.resources` và không xuất hiện trong allocation B hay self-learning

#### Scenario: Cấu hình item
- **WHEN** teacher đặt hoặc xóa deadline riêng cho Content, resource hoặc activity
- **THEN** item dùng deadline riêng, nếu thiếu kế thừa node rồi allocation phù hợp, nếu không có thì là No deadline; deadline muộn hơn cha cảnh báo nhưng vẫn lưu

#### Scenario: Requirement và evidence
- **WHEN** teacher đổi Required hoặc Optional cho item được hỗ trợ
- **THEN** override chỉ áp dụng trong allocation, không đổi Published default hoặc evidence; deadline độc lập completion

#### Scenario: Quyền và đồng bộ
- **WHEN** mutation thành công
- **THEN** outline và allocation-aware learning view cập nhật dữ liệu liên quan; server kiểm tra quyền allocation và placement cho cả truy cập trực tiếp

## Purpose

Cho phép giáo viên quản lý từng roadmap được giao trong một workspace riêng, đồng thời giữ lịch sử và luồng học gắn đúng class allocation.

## ADDED Requirements

### Requirement: Workspace riêng cho allocation
Teacher SHALL mở workspace quản lý cho từng allocation, tách khỏi thao tác mở roadmap Published hiện tại. Student thuộc allocation được phép mở workspace ở chế độ đọc.

#### Scenario: Mở workspace allocation
- **WHEN** teacher chọn Manage trên một roadmap được giao
- **THEN** workspace mở theo `classId` và `allocationId`, còn Open roadmap tiếp tục mở nội dung Published hiện tại

#### Scenario: Quyền allocation không hợp lệ
- **WHEN** teacher hoặc student yêu cầu allocation không thuộc lớp mà họ được phép truy cập
- **THEN** API từ chối và UI không hiển thị dữ liệu của allocation đó

### Requirement: Điều hướng workspace allocation
Workspace allocation SHALL có Overview, Learning Plan và History; thao tác thay đổi chỉ dành cho teacher. Learning Plan hợp nhất lịch, deadline, hoạt động và learning requirements. Giao diện SHALL không cung cấp Requirements tab riêng.

#### Scenario: Chuyển khu vực allocation
- **WHEN** teacher hoặc student chọn một trong ba khu vực của allocation
- **THEN** workspace hiển thị dữ liệu của allocation đang chọn và giữ class/allocation context trong liên kết

#### Scenario: Truy cập trực tiếp và quay lại
- **WHEN** teacher hoặc student tải lại URL allocation hoặc quay về từ màn hình liên quan
- **THEN** allocation đúng được mở và các tham số lọc/ngữ cảnh được giữ nếu routing hiện tại hỗ trợ

#### Scenario: Student xem hoạt động
- **WHEN** student mở Learning Plan
- **THEN** student được dẫn tới luồng bài tập/luyện tập hiện có, không thấy công cụ quản lý Class Activity

### Requirement: Hierarchical Learning Plan
Learning Plan SHALL trình bày Allocation Schedule, Roadmap Activities và mọi Published Node theo thứ tự hiện hành trong một cấu trúc phân cấp; deadline nằm cạnh đối tượng tương ứng. Learning requirements và thao tác activity hiện có vẫn khả dụng trong khu vực này.

#### Scenario: Xem lịch phân cấp
- **WHEN** teacher mở Learning Plan
- **THEN** schedule, roadmap activities, mọi node (kể cả node chưa có class-only activity), node activities và learning requirements được quản lý trong cùng khu vực; deadline explicit và inherited được phân biệt

#### Scenario: Gán activity tại đúng scope
- **WHEN** teacher thêm activity từ Learning Plan
- **THEN** contextual action truyền ROADMAP hoặc NODE cùng nodeId hợp lệ và chỉ cho phép loại activity theo placement matrix

### Requirement: Hierarchical effective deadlines
The system SHALL resolve explicit and inherited deadlines consistently: node inherits allocation deadline; roadmap activity inherits allocation deadline; node activity inherits effective node deadline. Explicit deadline takes precedence; if no applicable source exists, effective deadline is null. Deadlines SHALL remain soft deadlines.

#### Scenario: Resolve inherited deadline
- **WHEN** node hoặc activity không có explicit deadline
- **THEN** node kế thừa allocation deadline; roadmap activity kế thừa allocation deadline; node activity kế thừa effective node deadline

#### Scenario: Clear explicit deadline
- **WHEN** teacher xóa deadline riêng của node hoặc activity
- **THEN** đối tượng trở lại kế thừa deadline từ cấp cha phù hợp, hoặc hiển thị No deadline nếu không có deadline hiệu lực

#### Scenario: Child deadline later than parent
- **WHEN** teacher đặt deadline explicit muộn hơn deadline cha
- **THEN** giao diện cảnh báo nhưng cho lưu, không clamp hoặc thay đổi deadline của đối tượng khác

#### Scenario: Complete work after deadline
- **WHEN** student học, làm quiz hoặc nộp bài sau deadline
- **THEN** hệ thống vẫn cho phép hoàn tất và thể hiện lateness riêng với completion/grading status

### Requirement: Allocation-aware shared roadmap viewer
Teacher và Student SHALL dùng Roadmap Viewer hiện tại với Published allocation context. Viewer SHALL hiển thị class context, effective roadmap activities và deadline; Node Modal SHALL hiển thị effective activities và deadline của node. Teacher actions SHALL phụ thuộc capability quản lý allocation; student chỉ có learning actions. Ngoài allocation context, self-learning không hiển thị class data.

#### Scenario: Open roadmap for this class
- **WHEN** user mở roadmap từ một allocation
- **THEN** classId, allocationId và roadmap identity được giữ, Published allocation được tải có authorization, và class context cùng effective roadmap activities được hiển thị trong viewer

#### Scenario: View node activities in allocation
- **WHEN** user mở node trong allocation viewer
- **THEN** Published và class-only activities được kết hợp theo override policy hiện tại, kèm effective node/activity deadlines và role-based actions

#### Scenario: Invalid allocation context
- **WHEN** allocation không tồn tại hoặc caller không được phép truy cập
- **THEN** viewer hiển thị lỗi truy cập và không fallback sang personal roadmap

#### Scenario: Preserve self-learning
- **WHEN** user mở roadmap không có allocation context
- **THEN** class-only activities, class deadlines, class progress và teacher allocation actions không xuất hiện

### Requirement: Student visual learning plan
The Student allocation Learning Plan SHALL display current Published nodes in source order and combine allocation-only resources and activities at their configured scope. It SHALL show existing node and item progress read-only, with client-side search, progress filters, expand/collapse, and one batch progress read. It SHALL NOT change completion policy or tracking data.

#### Scenario: View progress in Published order
- **WHEN** a student opens Learning Plan for an authorized allocation
- **THEN** nodes remain in current Published order with stable numbering, and node/item states display To learn, In progress, or Done from existing evidence

#### Scenario: Show allocation-only learning items
- **WHEN** an allocation contains class-only resources or activities
- **THEN** they appear at the configured roadmap or node scope with the effective deadline and Required/Optional configuration, and are absent from another allocation and ordinary roadmap context

#### Scenario: Narrow the student outline
- **WHEN** a student searches or filters by progress
- **THEN** only matching nodes are shown, Published order and node numbers remain stable, and search does not mutate saved expansion state

#### Scenario: Load existing progress in a batch
- **WHEN** the Student Learning Plan requests progress
- **THEN** the server obtains the learner identity from the authenticated principal, checks current allocation membership, and returns only current allocation item identities and evidence-derived states without exposing answers, grades, or another learner's data

### Requirement: Unified student roadmap outline
The Student Learning Plan outline SHALL be reused on personal, public/shared, and class allocation roadmap pages. It SHALL show current Published content and preserve hierarchy, order, search, progress filters, and expand/collapse. The Teacher Learning Plan management page SHALL remain unchanged.

#### Scenario: Open outline in personal or shared roadmap
- **WHEN** a learner opens a personal, public, or shared roadmap
- **THEN** the same outline component shows current Published nodes and eligible items using personal progress scope, without class-only items or allocation deadlines

#### Scenario: Open outline in class allocation
- **WHEN** a learner opens a roadmap with classId and allocationId
- **THEN** the same outline combines current Published items and that allocation's class-only items/configuration, preserves allocation identity when opening an item, and excludes other allocations' progress and content

#### Scenario: Learning Kit is temporarily unavailable
- **WHEN** a learner opens a roadmap in the affected pages
- **THEN** Learning Kit entry points are hidden while every supported learning item remains reachable from the outline or existing roadmap viewer

### Requirement: Roadmap outline learning context
Personal outline progress SHALL use personal scope. Allocation progress SHALL be authorized by current membership and isolated by allocation identity. Allocation items and deadlines SHALL not appear in personal or other allocation contexts.

#### Scenario: Isolate personal and allocation learning state
- **WHEN** a learner opens the same roadmap in personal and class allocation contexts
- **THEN** each outline uses only its own progress, and class-only items and deadlines remain allocation-scoped

### Requirement: Current revision learning progress consistency
Batch learning progress SHALL resolve content and resource evidence only for the current Published item revision and active learning scope. Node and item status SHALL follow the existing completion policy. Reading progress SHALL NOT mutate or recompute stored completion. Unavailable progress SHALL be shown as unavailable rather than incomplete.

#### Scenario: Current content revision with stale historical states
- **WHEN** multiple ResourceStudyState records exist for a content item across Published revisions
- **THEN** the outline reads evidence for the current Published revision only and historical states cannot override it

#### Scenario: Node completion and required content
- **WHEN** Learning Content is required for node completion
- **THEN** node status and content status reflect the same current-scope evidence and a node is not shown complete when required content evidence is absent

#### Scenario: Batch progress read
- **WHEN** the outline requests progress
- **THEN** one read-only batch response returns scope-correct node and item statuses without per-item frontend requests or writes

### Requirement: Explicit Learning Content completion sync
An accepted Learning Content **Complete** action SHALL be reflected by the outline from the same saved `ResourceStudyState` identity: learner, roadmap, node, personal/allocation scope, and current content revision. The outline SHALL refresh after completion even when another required item keeps the node status unchanged.

#### Scenario: Complete content while node remains in progress
- **WHEN** the learner completes Learning Content but another required item is still incomplete
- **THEN** ContentView and the refreshed outline show the content as DONE while the node remains incomplete under the existing completion policy

### Requirement: Outline item navigation
The outline SHALL navigate to existing node content, resource, Quiz, Assignment, and Flashcard flows while preserving any active allocation identity.

#### Scenario: Open an outline item
- **WHEN** a learner opens an item from the outline
- **THEN** the existing viewer or activity flow opens in the same personal or allocation context

### Requirement: Activity workspace allocation
Activities SHALL chỉ quản lý hoạt động gắn với allocation hiện tại và SHALL không sửa Draft/Published roadmap gốc.

#### Scenario: Quản lý Class Activity
- **WHEN** teacher tạo hoặc quản lý Class Quiz, Assignment hoặc Flashcard trong allocation
- **THEN** hoạt động và thay đổi nội dung chỉ áp dụng trong phạm vi Class Activity và allocation đó

### Requirement: Class Activity placement matrix
Teacher SHALL be able to create a new class-only activity or place an eligible Content Library activity in the managed allocation. Quiz SHALL support ROADMAP and NODE scope; Assignment and Flashcard SHALL support ROADMAP only. ROADMAP placement SHALL store no nodeId. NODE placement SHALL require a node in the allocation's current Published roadmap. Every mutation SHALL verify teacher allocation access and asset ownership server-side.

#### Scenario: Create or assign Quiz at roadmap scope
- **WHEN** a teacher creates or selects a Quiz and chooses ROADMAP scope
- **THEN** the activity is placed in the current allocation without a nodeId and does not satisfy any node completion requirement

#### Scenario: Create or assign Quiz at node scope
- **WHEN** a teacher creates or selects a Quiz and chooses NODE scope with a current Published node
- **THEN** only that allocation's node receives the Quiz placement

#### Scenario: Reject invalid scope and node
- **WHEN** a request places Assignment or Flashcard at NODE, includes a nodeId at ROADMAP scope, omits nodeId at NODE scope, or names a node outside the current Published snapshot
- **THEN** the API rejects the request without creating an asset or placement

### Requirement: Management-first Activities workspace
Teacher Activities SHALL prioritize the placements already assigned to the allocation, with compact counts for Quiz, Assignment and Flashcard, search and type/scope filters, a Roadmap activities group and Node activities grouped in Published node order. The initial view SHALL not show creation forms. An empty workspace SHALL offer an Add activity action.

#### Scenario: View grouped activities
- **WHEN** a teacher opens Activities
- **THEN** active allocation placements appear grouped by ROADMAP or by their Published node, with metadata only when available and contextual Add actions carrying the selected scope

### Requirement: Creation method first flow
The Add activity flow SHALL offer Create new and From library, then scope and allowed activity type, then reuse the existing editor or a type-specific library picker. Scope changes SHALL clear incompatible type and stale node state. A library picker SHALL load and paginate one asset type at a time.

#### Scenario: Choose a valid activity target
- **WHEN** the teacher selects a method, scope and activity type
- **THEN** the UI permits continuation only for the placement matrix and shows the class, roadmap and optional node target

### Requirement: Independent class activity copy
An activity selected from Content Library SHALL be copied into an independent class-owned asset and placed in the allocation. Editing or removing the class copy SHALL not mutate the source library asset, another allocation, or the shared roadmap. File references SHALL follow existing storage policy without implicit physical file duplication.

#### Scenario: Copy library activity into allocation
- **WHEN** the teacher adds an eligible library activity to an allocation
- **THEN** a new private asset and placement are persisted atomically or idempotently, while the source asset and other allocations remain unchanged

### Requirement: Allocation-scoped student Roadmap Quiz
Student SHALL see and launch active class-only ROADMAP Quiz placements in the assigned roadmap workspace. Attempts and results SHALL retain classId/allocationId/logicalActivityId identity and use the current Quiz runtime. Roadmap Quiz SHALL not be injected into a node, complete a node, or affect self-learning progress. Membership and Published allocation access SHALL be checked server-side.

#### Scenario: Student takes a Roadmap Quiz
- **WHEN** a student in the allocation opens a ROADMAP Quiz
- **THEN** the quiz is available through existing attempt/grading flow with class allocation identity and its result is available to class reporting

#### Scenario: Không hiển thị khu vực hoãn
- **WHEN** teacher mở workspace allocation mới
- **THEN** giao diện không hiển thị Groups, Announcements hoặc Activity Log; Learning Requirements được cấu hình trong Learning Plan theo allocation
