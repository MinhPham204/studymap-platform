# Thiết kế

## Unified Learning Plan MVP

Resource riêng được định danh bằng placement thuộc allocation, có scope ROADMAP hoặc NODE; file identity độc lập placement identity. Dùng storage và viewer hiện hữu, gỡ placement không xóa file vật lý. Mở rộng schedule hiện tại cho Content/resource theo identity và tính explicit → node → allocation → null, giữ `startAt` và soft deadline. Requirement override theo allocation giữ default Published; loại thiếu completion evidence không được giả lập completed. Reuse activity inventory và logicalActivityId. Các đường đọc, file access và tracking phải xác thực allocation và placement; roadmap thông thường không nhận cấu hình lớp. Teacher và Student dùng cùng effective structure với actions theo quyền; refetch dữ liệu liên quan sau mutation. Roadmap-level resource không dùng node giả; nếu tracker phụ thuộc node thì vẫn hỗ trợ mở resource và báo giới hạn tracking. Hide/restore Published resource/activity và bulk là P1 sau khi P0 được kiểm chứng. Không thay đổi graph, scoring, tracking thresholds hoặc historical evidence.

## Bối cảnh

Xem `proposal.md` và các spec delta. `ClassDetailPage` hiện dùng query parameter cho section, hiển thị banner lớn và đặt nhiều thao tác allocation trong phần mở rộng. `ClassAllocationSchedule`, `ClassActivityPlacementPanel`, class service và các component history đã có sẵn. `AppRoute.tsx` có thay đổi local ở route khác; mọi chỉnh sửa phải giữ nguyên các thay đổi đó.

UI dùng semantic theme light/dark, font DM Sans và component hiện có theo `memap-frontend/DESIGN.md`, `AGENTS.md` và `SKILL.md`. C2/C3/C4/C5 còn acceptance chưa xong; checkbox cũ không chứng minh hành vi hiện tại.

## Mục tiêu và ngoài phạm vi

**Mục tiêu:**

- Tổ chức màn lớp theo role, giữ query URL để tải lại và mở trực tiếp.
- Tách thao tác quản lý allocation khỏi thao tác mở roadmap Published.
- Tái sử dụng service/component hiện hữu; ẩn UI legacy đã hoãn nhưng giữ API/dữ liệu.
- Dùng class card và header gọn, hỗ trợ theme, bàn phím và màn hình hẹp.

**Ngoài phạm vi:**

- Thay đổi grading, progress semantics, Published binding hoặc group/announcement backend. Cấu hình Learning Requirements trong Learning Plan thuộc MVP allocation; không khôi phục cấu hình legacy trong Class Detail.
- Xóa component/API/dữ liệu legacy hoặc thay framework điều hướng toàn ứng dụng.
- Thêm UI library, design system hoặc animation dependency.
- Triển khai Membership/Class lifecycle hoặc Protected Activity lifecycle; các phần này thuộc change kế tiếp và là dependency của lọc lifecycle cùng các thao tác tương ứng.

## Quyết định

1. **Route allocation trong router hiện tại.** Dùng `/classes/:classId/roadmaps/:allocationId` và query `tab`; các alias cũ `schedule` và `activities` ánh xạ sang `learning-plan` để giữ deep link/back-forward. Route cho TEACHER/STUDENT; API xác thực lớp/allocation, mutation chỉ dành cho teacher. Nút Open roadmap for this class mở Published roadmap với class/allocation context. Student dùng cùng workspace ở chế độ theo vai trò.

2. **Tái sử dụng feature components.** `ClassAllocationSchedule`, `ClassActivityPlacementPanel`, `ClassRoadmapChangeHistory` và `ClassRedoRequirementsPanel` được tái sử dụng trong Overview/Learning Plan/History. Learning Plan thống nhất schedule, activities và requirements theo cây Allocation → Roadmap activities → Published nodes → Node activities; không chỉ xếp hai trang cũ nối tiếp nhau. `classroomService` tải class/allocation; API vẫn kiểm tra quyền. Không tạo lại editor lịch, activity editor hay history API.

3. **Điều hướng Class Detail theo role.** `ClassDetailPage` giữ `section` trong query. Teacher thấy Overview/Roadmaps/Students/Settings; Student thấy Overview/Roadmaps. Student không tải roster hoặc kết quả của bạn học. Group và Announcement API không được gọi từ workspace mới.

4. **Trình bày Classes gọn.** Giữ search, lọc role, sort và grid/list; lifecycle filter được hoàn tất khi successor API sẵn sàng. Record thiếu status được hiểu là Active. Avatar lấy chữ cái từ tên lớp; màu dùng palette preset chung, không thêm asset/thư viện.

5. **Màu lớp trên Classroom hiện tại.** Thêm field nullable `classColor` theo preset ID vào document và request/response hiện hữu; không tạo appearance entity. Record cũ vẫn đọc được; UI dùng màu blue khi thiếu/không hợp lệ. Create mặc định blue; edit legacy không gửi field này thì không đổi màu. Settings revision, idempotency receipt và audit ghi nhận màu để giữ optimistic concurrency.

6. **Class Settings theo khu vực.** Class Information có thao tác Save riêng; Enrollment/Invitation gọi API hiện tại và xác nhận trước thao tác nhạy cảm. UI workspace mới không hiển thị Activity Log. Lỗi lưu giữ nguyên input; cập nhật Enrollment không được ghi đè form Class Information.

7. **Giữ quyền legacy.** Ẩn tab Group/Announcements/Activity Log/cấu hình Requirements chỉ thay đổi presentation. Endpoint và access check giữ nguyên. Allocation mới dùng whole-class; allocation group cũ vẫn hiển thị nhãn legacy, không sửa `groupId`.

8. **Class Activity placement matrix (AW03).** Class-only Quiz được đặt ở ROADMAP hoặc NODE; Assignment và Flashcard chỉ ở ROADMAP. `ROADMAP` placement bắt buộc `nodeId=null`; `NODE` cần node hiện diện trong Published snapshot của allocation và chỉ chấp nhận Quiz. Allocation authorization là nguồn quyền; không dựa vào quyền sửa roadmap nguồn. Không sửa Draft/Published attachment hay completion rules.

9. **Management-first Activity Workspace (AW01–AW06).** Màn hình chính chỉ tải placement hiện hành và Published nodes qua class/allocation-scoped APIs, hiển thị summary từ placement thật, search/filter trên tập đã tải và nhóm Roadmap riêng cùng Node theo thứ tự Published. `+ Add activity` mở dialog theo thứ tự creation method → scope → type → editor/library; contextual Add truyền sẵn scope/node. Chuyển scope xóa node và loại không hợp lệ. Library picker chỉ tải một loại mỗi lần, dùng pagination/search API hiện có.

10. **Editor và independent class asset (AW04).** Dùng các create/copy service hiện có nhưng lưu asset độc lập cho allocation, không sửa asset nguồn hay roadmap dùng chung. Placement và bản sao được tạo trong transaction Mongo hiện có ở roadmap-service; request ID hiện hữu bảo vệ retry. Quiz copy giữ nội dung/cấu hình học; Assignment/Flashcard copy giữ nội dung và file reference theo chính sách file hiện hành, không nhân bản file vật lý. Không xây editor/engine mới.

11. **Student Roadmap Quiz.** Allocation learning inventory tiếp tục cung cấp logical activity, placement và deadline; quiz runtime dùng allocation + logical activity hiện có. Quiz ở ROADMAP không được gán node, không tự hoàn thành node và không ghi progress tự học. API learner tiếp tục xác minh membership, Published roadmap hiện hành và placement active.

12. **Context-aware loading/mutation (AW06).** Đọc Published snapshot bằng `classroomService.publishedAllocation(classId, allocationId)` thay vì owner-scoped roadmap endpoint. Tách trạng thái tải placements, Published nodes và library; retry từng vùng. Mutation thành công được giữ là thành công nếu refresh lỗi; lỗi refresh hiển thị riêng và có retry. API tiếp tục kiểm tra class owner/allocation audience và asset ownership.

9. **Progress response.** Bổ sung `status` tùy chọn `AVAILABLE`/`UNAVAILABLE` cho dashboard progress; kết quả không có record tiếp tục được trả về như no-data riêng. Giữ constructor/DTO compatibility cho callers cũ.


## Allocation Learning Plan and shared roadmap viewer

13. **Learning Plan.** Reuse existing schedule, activity placement and requirements APIs and extend allocation-scoped configuration and resource placements where required. Render roadmap resources/activities and all Published nodes with Content, resources and activities in one hierarchy. Include nodes without class-only activities. Keep deadline source and compact edits on each item; do not copy the Published graph.

14. **Hierarchical deadline policy.** Effective deadline: allocation = allocation deadline; node = explicit node deadline else allocation; roadmap activity = explicit activity deadline else allocation; node activity = explicit activity deadline else effective node deadline. Child deadline later than parent is allowed with non-blocking warning; clearing explicit deadline returns to inheritance. Deadlines remain soft and status stays separate from completion/grading. Preserve the existing startAt behavior (the service checks it when a learner accesses the allocation); this deadline task does not change that policy.

15. **Shared allocation viewer.** Reuse ViewRoadmapPage, ContentView and Learning Kit/Node Modal. Show class context and roadmap-scope effective activities in the viewer; show node activities in the existing node modal. Preserve scope, override and source identity. Teacher sees allocation management actions without writing student evidence; Student gets learning actions. Self-learning stays isolated.

16. **Deadline history remains open.** Never rewrite completion/submission timestamps. The retroactive impact of a changed deadline on historical Late status is not specified and must not be inferred; use current effective deadline for current/future status unless the existing backend contract already preserves historical evaluation.
## Rủi ro và đánh đổi

- [Chưa có API lifecycle] → client tạm coi status thiếu là Active; hoàn tất lọc Archived khi membership/class lifecycle successor được tích hợp.
- [Route file có thay đổi local liên quan Quiz/PDF] → thêm route cạnh hiện trạng bằng patch hẹp, giữ nguyên diff khác.
- [Component cũ có assumption về role/trạng thái] → xác minh bàn phím, dark mode, loading/error, responsive và API trước khi đổi composition.
- [Ẩn UI legacy gây khó truy cập dữ liệu cũ] → giữ API/source và các entry point khác; không đổi membership/group semantics trong change này.

## Chuyển đổi

Không cần data migration cho route. Rollout frontend sau khi xác nhận API hiện có. Khi API lifecycle chưa có, client xem record thiếu status là Active. Có thể quay lại composition/tab cũ mà không sửa Mongo data.

## Teacher Class Workspace (CW01–CW06)

### Ranh giới và reuse

- Teacher navigation có đúng Overview, Roadmaps, Students, Submissions, Settings; giữ query URL, deep link và điều hướng hiện có cho Student.
- Tái sử dụng `ClassesProgressService`, `ClassesDashboardService`, allocation learning inventory, `LearningActivityHistoryService`, Quiz result và Assignment submission history. Backend tổng hợp theo class, allocation và Published identity; không tạo progress engine, leaderboard store hoặc collection mới.
- Overview theo thứ tự: header, bốn summary cards, deadline/needs attention, roadmap progress, student preview và Top 5 leaderboard. Mỗi card phải điều hướng tới tab hoặc detail kèm filter cụ thể.
- Student Detail là trang riêng trong class context; hiển thị overview, roadmap tree/timeline, submissions và activity history. Chỉ teacher quản lý lớp được đọc dữ liệu student thuộc roster hiện hành.
- Submissions gộp assignment đã nộp và nghĩa vụ chưa nộp sau deadline theo allocation/logical activity/student, tái sử dụng review UI hiện có; giữ round history và filter context.
- Node progress và activity/resource evidence là hai lớp dữ liệu độc lập. Required node completion làm mẫu số progress; evidence hoạt động trình bày riêng, không cộng trùng.

### Deadline và ranking

- Deadline aggregation đọc cấu hình allocation/node/activity hiện có, chỉ tạo item khi có due time thật. Không suy ra deadline cha-con nếu contract chưa xác định.
- Soft deadline: deadline không khóa học hoặc nộp; due status, completion status và grading status tách riêng. Late xác định bằng timestamp evidence server-side.
- Leaderboard teacher-only dùng bốn component chuẩn hóa thang 100: Learning Progress 40%, Quiz Performance 30%, Assignment Performance 20%, On-time Completion 10%. Nếu lớp hoàn toàn không có loại hoạt động thì bỏ component đó và chuẩn hóa lại các trọng số còn lại.
- Thiếu dữ liệu của từng học sinh không được thay bằng 0 hoặc tăng trọng số riêng: score hiển thị provisional và chưa xếp hạng chính thức. Quiz dùng best graded attempt; Assignment dùng grade hợp lệ hiện hành; On-time là tỷ lệ nghĩa vụ có deadline đã đến và hoàn tất đúng hạn trên tổng nghĩa vụ đến hạn.
- Ties dùng độ chính xác hiển thị thống nhất và cùng thứ hạng; không dùng secondary tie-breaker để đổi hạng. Payload tối thiểu, teacher phải có quyền quản lý lớp.

### Trạng thái và giao diện

- Overview và các tab giữ loading, error, empty, no-data, unavailable và provisional riêng; refetch không thay dữ liệu hợp lệ bằng Not Started.
- Tận dụng cache invalidation/refetch hiện có, tránh request theo từng node/activity. Dùng semantic theme hiện tại, responsive stack, keyboard/focus/accessibility labels và reduced motion; không thêm UI framework/dependency.

### Scope nghiệp vụ

- CW06 là bảng xếp hạng teacher-only; giữ nguyên Student leaderboard D21 như capability riêng với setting, quyền và công thức riêng.
- D14 giữ Soft Deadline; quan hệ kế thừa được xác nhận trong phạm vi change này theo Hierarchical Deadline. Tác động retroactive của việc sửa deadline lên late status lịch sử vẫn OPEN; không viết lại timestamp hay evidence.
- Groups/Announcements và thay đổi completion/grading/Published policy không nằm trong phần bổ sung này.

## Câu hỏi còn mở

- D14 hierarchy/source được chốt theo explicit-first: node ← allocation; roadmap activity ← allocation; node activity ← effective node deadline. Deadline ownership là allocation. Tác động retroactive của deadline change lên late status lịch sử vẫn OPEN.
- Các API report C4 được mô tả trong tài liệu nhưng chưa thấy ở source; chỉ thêm API cần cho CW01–CW06, không triển khai compare/export.
# Unified learner outline and progress consistency addendum (2026-12-02)

Reuse `StudentLearningPlan` as the learner outline in `ViewRoadmapPage` for both personal and allocation contexts. Keep context resolution close to the existing page/service APIs: personal scope uses the authenticated learner's current Published roadmap; allocation scope keeps `classId` and `allocationId` and uses the existing membership-protected allocation reads. The outline delegates opening nodes/items to existing viewer, resource, and activity routes. `UnifiedLearningPlan` remains the separate teacher management surface.

Temporarily hide Learning Kit controls/panels in roadmap learner pages and Published preview without deleting the component or API. Before hiding those entry points, preserve navigation to every supported resource/activity through the outline or existing node viewer.

The allocation `learning-progress` batch read currently combines persisted node tracking with item evidence. Item evidence must be limited to the current Published item revision and current personal/allocation scope; do not infer current evidence from record order. Keep GET read-only. Share the existing revision/evidence identity rule with `ResourceStudyService` and `NodeCompletionService`; resolve stale node status through the existing completion lifecycle/policy rather than marking content complete from node status or recomputing all learners.

This work adds no progress collection, no completion policy change, and no Teacher Learning Plan redesign. Preserve allocation membership denial and avoid per-item frontend progress requests.
