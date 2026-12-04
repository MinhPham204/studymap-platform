# Tasks

## 15. Unified Learning Plan MVP [C/C2–C3, reviewers A/B]

- [ ] 15.1 P0 [C/A] Thêm resource placement ROADMAP/NODE theo allocation, reuse storage, kiểm tra ownership/membership và direct access; detach không xóa file. Xác minh isolation hai lớp.
- [x] 15.2 P0 [C/A/B] Mở rộng deadline và requirement cho Content/resource theo identity ổn định; reuse effectiveSchedule và activity identity, giữ default Published và evidence. Kiểm thử inheritance, clear, warning và authorization. Verified by focused allocation config/schedule, item resolution, completion, and Unified Learning Plan tests.
- [x] 15.3 P0 [C/A/B] Hợp nhất outline Teacher/Student với Published và class-only items, contextual actions, trạng thái tải/lỗi và refetch sau mutation. Kiểm thử composition và synchronization. Verified by focused teacher/student outline, class route, and mutation refresh tests (83 frontend P0 tests pass in the final focused run).
- [x] 15.4 P0 [A/C] Tích hợp resource placements vào allocation-aware viewer, node modal, access và tracking phù hợp; không tạo node giả cho roadmap resource. Kiểm thử self-learning và allocation isolation. Verified by allocation-scoped Learning Kit/resource viewer and existing resource tracking tests. Roadmap-level resources remain Optional because they do not have completion tracking.
- [ ] 15.5 P0 [A/B/C] Chạy targeted tests, type-check, build và OpenSpec validation; xác minh Teacher/Student runtime khi có môi trường, báo NOT RUN nếu thiếu.
- [ ] 15.6 P1 [C/A/B] Sau P0, hỗ trợ hide/restore Published resource/activity nếu an toàn, bulk deadline chỉ cho selection và search/filter/expand controls.
- [ ] 15.7 Deferred [C/A/B] Giữ ngoài implementation: retroactive Late, snapshots, migration/recompute progress, hide node/graph và revision reconciliation nâng cao.
- [x] 15.8 P0 Student Visual Learning Plan [C/A/B] Student có outline riêng read-only theo thứ tự Published, hiển thị node/item status, deadline/effective requirement, roadmap/node resources và activities, search/filter cùng Smart Collapse; batch progress read dùng authenticated identity và allocation scope. Verified by StudentLearningPlan component tests (4/4), UnifiedLearningPlan regression tests (6/6), and ClassRoadmapAllocationServiceTest (14/14), including membership denial and allocation-scoped evidence.
- [x] 15.9 P0 Unified Roadmap Outline [C/A/B] Tái sử dụng StudentLearningPlan outline trên roadmap personal/public/shared và allocation; giữ scope tiến độ, Published context, item navigation và class/allocation identity; ẩn Learning Kit entry points trong roadmap viewer/Published preview mà không làm mất đường học; giữ Teacher Learning Plan nguyên trạng. Verified by the shared component's personal/allocation tests, item callbacks, hidden-entry preview test, allocation membership/scope tests, and production build. Browser E2E NOT RUN.
- [x] 15.10 P0 Learning Progress Consistency [C/A/B] Sửa batch progress để chỉ resolve evidence theo current Published item revision và personal/allocation scope; không phụ thuộc Mongo record order, không ghi dữ liệu từ GET, không đổi completion policy. Đồng bộ lifecycle node/item theo resolver hiện có; thêm regression tests cho nhiều revision, stale node state, unavailable batch và completion event sync. Verified by current-vs-historical revision order, stale evidence-derived node projection with no Mongo writes, scope/membership, and NodeCompletionService tests.

### Trạng thái kiểm chứng P0 (2026-12-02)

Implementation P0 đã được thêm nhưng P0 acceptance chưa hoàn tất: 15.1 và 15.5 còn mở vì chưa có xác minh cross-service Storage↔roadmap authorization/isolation trên test stack an toàn; app type-check và full frontend suite còn lỗi ngoài phạm vi P0. Kết quả cuối: roadmap-service targeted 93/93 PASS; storage-service authorization/media/range 16/16 PASS; frontend P0 focused 83/83 PASS; full frontend 848 PASS, 9 FAIL trên 237 test files. Hai stale assertions về banner và tab Activities cũ đã được cập nhật. Các lỗi còn lại: một assertion My Learning phân trang (kết quả standalone không ổn định); một test student leave-class (lỗi trong full suite, file Classes chạy riêng 39/39 PASS); hai test Content Library; hai test legacy Flashcard route; một Knowledge Check publish; hai Draft ResourceProperties. `type-check:node` PASS; app type-check FAIL với 38 diagnostics, tất cả ngoài Unified Learning Plan và dependency trực tiếp sau khi đổi `RoadmapViewer` sang `PanOnScrollMode.Vertical`; frontend production build PASS; OpenSpec strict validation PASS. Browser E2E và live cross-service/database integration NOT RUN: Mongo/Postgres đang dùng persistent volumes của stack StudyMap, không có test-only DB hay tài khoản demo xác nhận; không ghi dữ liệu lớp thật. Các test controller/service hiện có dùng mocked gRPC/Mongo nên không được tính là live integration. 15.2–15.4 được đánh dấu theo implementation và focused tests; 15.1 còn mở đến khi xác minh file access/isolation xuyên các service; 15.5 còn mở đến khi giải quyết verification residuals. P1 và Deferred giữ nguyên.

### Bổ sung Student Visual Learning Plan (2026-12-02)

15.8 hoàn thành: Student có component read-only độc lập, Published order/số thứ tự ổn định, progress node/item từ batch endpoint allocation-scoped, deadline/requirement, class-only resources/activities, search/filter và Smart Collapse. Kiểm tra mới nhất: frontend component/regression 10/10 PASS, roadmap-service allocation/completion 24/24 PASS, production build PASS, `openspec validate finalize-classes-workspace --strict` PASS. `type-check:app` vẫn FAIL với lỗi pre-existing ở các file khác; không có diagnostic tại Student Learning Plan, class route hoặc class service. Browser E2E và runtime DB không chạy trong lượt này. Trạng thái 15.1 và 15.5 không đổi; P0 tổng thể chưa được đánh dấu hoàn thành.

### Bổ sung Unified Roadmap Outline và progress consistency (2026-12-02)

15.9 và 15.10 hoàn thành theo kiểm chứng component/service-level: StudentLearningPlan được dùng trong Outline của Student ở ViewRoadmapPage cho cả personal và allocation context; Published Preview và Roadmap Viewer không còn entry point Learning Kit; các item mở qua viewer/activity flow hiện có. Batch API trả Required/Optional metadata, lọc ResourceStudyState theo current Published revision và scope, batch-load activity metadata một lần cho mỗi loại asset, và phản chiếu LEARNING_EVIDENCE node bị stale thành IN_PROGRESS như NodeCompletionService mà không ghi dữ liệu từ GET. ContentView gửi đúng `__node_content__` và allocationId tới `confirmComplete`; ResourceStudyService ghi `SELF_CONFIRMED` theo learner/scope/current revision, còn batch resolver lọc đúng cùng identity. Sau Complete, Outline được refresh cả khi status node không đổi do còn required item khác. Final focused tests: backend 108/108 PASS across completion/progress, Quiz, Assignment, and Flashcard services; final core completion/progress rerun 40/40 PASS after adding GET no-write assertions for personal and allocation scopes. Frontend 67/67 PASS across ContentView/outline, PDF reader, video player, Quiz attempt/video gate, Assignment submission/history, and Student Flashcards. Current `type-check:app`, `type-check:node`, production build, `git diff --check`, and strict OpenSpec validation PASS. The full frontend suite, cross-service/live database integration, and browser E2E were not rerun in this completion audit; browser/live verification remains NOT RUN. 15.5 and 15.1 remain open, so overall P0 is not complete.

### Learning Content Complete consistency verification (2026-12-02)

- Regression: ContentView refreshes Outline after `confirmComplete` succeeds even when reconciliation returns the same node status; current frontend regression suite spans 9 files and passes 67/67, including PDF/Video, Quiz gate, Assignment submission/history, Flashcards, and outline.
- Persistence and resolution: `ResourceStudyServiceTest`, `ClassRoadmapAllocationServiceTest`, and `NodeCompletionServiceTest`: 40/40 PASS. Mocked-Mongo tests assert both personal and allocation `ResourceStudyState` write identity/revision and completion event, and the batch resolver reads only matching current-scope/current-revision evidence. The GET read-only test verifies no state update/upsert/event/session writes.
- `type-check:app`: PASS; `type-check:node`: PASS; `npm.cmd run build`: PASS; `openspec validate finalize-classes-workspace --strict`: PASS; `git diff --check`: PASS.
- Backend regression suite spans seven service classes and passes 108/108; final completion/progress subset passes 40/40 after asserting personal and allocation GET paths do not call state `updateFirst` or `upsert`.
- Browser E2E and live database verification: NOT RUN. The tests verify persistence commands and read resolution through mocked MongoTemplate, not actual runtime records.

## 1. Giao diện và contract của lớp [C/C1, reviewer B]

- [x] 1.1 [C/C1] Mở rộng request/response và document `Classroom` hiện tại với `classColor` preset tùy chọn; giữ record legacy có giá trị mặc định xác định; kiểm tra tương thích create/edit/detail/list bằng test tập trung trong roadmap-service.
- [ ] 1.2 [C/C1] Thay banner Class Detail bằng header gọn và điều hướng Overview/Roadmaps/Students/Submissions/Settings cho teacher, giữ Student navigation hiện tại; kiểm tra query routing, bàn phím và trạng thái loading/error bằng test frontend tập trung.
- [x] 1.3 [C/C1] Cập nhật class card và form tạo lớp theo avatar sinh tự động/màu preset; giữ search, lọc role, sort, grid/list, join/create; kiểm tra tên dài, màu legacy bị thiếu, loading/error/empty và điều hướng sau tạo lớp.
- [ ] 1.4 [C/C1] Sắp xếp Settings thành Class Information, Enrollment & Invitation và Danger Zone; ẩn Activity Log UI, tách thao tác lưu và kiểm tra lỗi không mất input, Enrollment không ghi đè thông tin chưa lưu. Phần Danger Zone phụ thuộc Class lifecycle successor.

## 2. Cấu trúc thông tin Class Detail [C/C1, reviewers A/B]

- [ ] 2.1 [C/C1] Thay Groups bằng Students table toàn chiều rộng và bổ sung Teacher Overview; Student không được thấy kết quả của bạn học. Kiểm tra quyền teacher/student, empty/loading/error và thao tác bảng bằng bàn phím. Chế độ học sinh cũ phụ thuộc persistent membership.
- [x] 2.2 [C/C1] Bỏ Groups, Announcements và cấu hình Learning Requirements khỏi navigation/workspace Class Detail mới, dừng các API call không cần thiết; giữ component/API/dữ liệu legacy và xác minh allocation group cũ không đổi quyền truy cập.
- [ ] 2.3 [C/C1] Thêm lọc lifecycle Active mặc định, Archived và All; kết hợp search/lọc role. Status thiếu được hiểu là Active cho tới khi tích hợp membership/class lifecycle API. Kiểm tra fixture Active, Archived và record legacy.

## 3. Assigned Roadmap Workspace [C/C2, reviewers A/B]

- [ ] 3.1 [C/C2] Thêm route bảo vệ `/classes/:classId/roadmaps/:allocationId` với các tab Overview/Learning Plan/History; chuẩn hóa alias `schedule`/`activities`, tải allocation qua API lớp hiện có. Kiểm tra tải trực tiếp, allocation không hợp lệ, quyền theo role, query context và browser history.
- [ ] 3.2 [C/C2] Hợp nhất schedule, Class Activity, roadmap history và redo panel vào khu vực allocation tương ứng; tách “Open roadmap for this class” khỏi Manage và giữ class/allocation identity trong link học sinh. Xác minh mỗi thao tác gọi đúng component/API sẵn có.
- [ ] 3.3 [C/C2] Reconcile UI/API placement matrix: Class Quiz tại ROADMAP hoặc NODE; Assignment/Flashcard chỉ ROADMAP; giữ whole-class allocation và legacy group audience. Xác minh payload, quyền allocation và Published node validation.
- [ ] 3.4 [C/C2] Hoàn thiện tổng quan theo contract dashboard class/allocation đã duyệt bằng report/progress API hiện có; giữ Best graded class-result aggregation mà không đổi Quiz Latest analytics. Phân biệt no-data, unavailable và giá trị số 0.

## 4. Xác minh tích hợp và bàn giao [C/C1–C4, reviewers A/B]

- [ ] 4.1 [C/C1–C4] Chạy type-check/test frontend tập trung và test roadmap-service cho API đã đổi; validate change và reconcile acceptance C2–C5. Ghi PASS/FAIL/NOT RUN trung thực, giữ unchecked phần cần shared live stack hoặc owner review.

## 5. Teacher Action First Overview [C/C4, reviewer B]

- [ ] 5.1 [C/C4] Bổ sung API teacher dashboard trong Classes hiện có: summary, per-roadmap progress, upcoming deadlines, pending review và overdue students; kiểm tra class-owner authorization, allocation audience, Published identity và no-data/error.
- [ ] 5.2 [C/C4] Xây Teacher Overview theo header, 4 compact summary cards, deadlines/needs attention, roadmap progress, student preview và Top 5 leaderboard; mọi action điều hướng đúng tab/filter, không dùng placeholder.
- [ ] 5.3 [C/C4] Thêm tests cho empty/no roadmap/multiple roadmap, progress denominator, overdue, pending review, deep links, responsive và role denial.

## 6. Combined Tracking and deadlines [C/C3–C4, reviewers A/B]

- [ ] 6.1 [C/C3] Tái sử dụng progress/evidence hiện có; hiển thị node completion tách khỏi quiz/assignment/resource outcomes, không cộng trùng; giữ Published-only và class allocation scope.
- [ ] 6.2 [C/C3] Bổ sung report deadline/late data theo deadline cấu hình có thật; soft deadline không khóa học/nộp, due/completion/grading status riêng, evidence timestamp từ backend.
- [ ] 6.3 [C/C3] Kiểm thử deadline boundary, late-but-submitted, due/overdue, whole-class và legacy group audience, unassign/access changes.

## 7. Dedicated Student Detail [C/C4, reviewers A/B]

- [ ] 7.1 [C/C4] Bổ sung class-scoped teacher API cho một student: overview, roadmap/node tracking, activity/submission summary và lịch sử có sẵn; không thêm tracking store hoặc analytics song song.
- [x] 7.2 [C/C4] Thêm Student Detail Page riêng với Overview, Roadmaps, Submissions, Activity History, các filter và links quay lại đúng class.
- [ ] 7.3 [C/C4] Kiểm thử student thuộc/không thuộc lớp, roster/access, multiple allocations, no data, submission history, responsive và deep-link.

## 8. Unified Submissions [C/C4, reviewer B]

- [ ] 8.1 [C/C4] Thêm class-level submissions API gồm assignment rounds hiện có và nghĩa vụ missing sau hạn; định danh theo class/allocation/logical activity/student, không tạo submission giả.
- [ ] 8.2 [C/C4] Thêm tab Submissions với summary, filter student/roadmap/assignment/review/timeliness và tái sử dụng AssignmentSubmissionsPage/SubmissionsList review flow.
- [x] 8.3 [C/C4] Hỗ trợ Previous/Next trong filtered authorized set; kiểm thử round history, pending/graded/late/missing, file access và class scoping.

## 9. Combined Ranking [C/C4, reviewer B]

- [ ] 9.1 [C/C4] Tính leaderboard teacher-only từ bốn thành phần chuẩn hóa: Learning Progress 40%, Quiz Performance 30%, Assignment Performance 20%, On-time Completion 10%; loại component chỉ khi lớp không có loại work tương ứng và chuẩn hóa weights còn lại.
- [ ] 9.2 [C/C4] Thiếu dữ liệu cá nhân trả provisional/no official rank, không gán 0 hoặc reweight riêng; Quiz best graded attempt, Assignment grade hiện hành hợp lệ, On-time trên obligation đã đến hạn; ties theo độ chính xác hiển thị.
- [ ] 9.3 [C/C4] Hiển thị Top 5 trong Overview và full leaderboard view; payload tối thiểu và teacher-only authorization.
- [ ] 9.4 [C/C4] Kiểm thử từng denominator, lớp thiếu component, pending/missing data, ties, roster changes, permission và privacy payload.

## 10. Verification and reconciliation [C/C1–C4, reviewers A/B]

- [ ] 10.1 [C/C1–C4] Chạy type-check/test/build frontend và tests/build roadmap-service liên quan; validate OpenSpec strict; giữ unchecked phần chưa được xác minh.
- [ ] 10.2 [C/C1–C4] Rà diff root và từng submodule, xác nhận không ghi đè local changes; đối chiếu C4/C5 docs với source và cập nhật API/acceptance đúng bằng chứng.

## 11. Student Class Workspace requirements giữ nguyên [C/C3, reviewers A/B]

- [ ] 11.1 [C/C3] Hoàn tất Student navigation/Action First Overview, hierarchical tracking, deadlines, submissions và state semantics theo requirement hiện hữu; không đổi teacher CW01–CW06.
- [ ] 11.2 [C/C3] Hoàn tất Student leaderboard D21 với toggle teacher, mặc định tắt/backward compatibility, ba mode Progress/Performance/On-time, cohort fairness, privacy và competition ties.
- [ ] 11.3 [C/C3] Kiểm thử Student route/access, class allocation scope, soft deadlines, submit sau hạn, Published-only, leaderboard visibility và payload privacy; không đánh dấu hoàn thành chỉ dựa vào UI component tồn tại.

## 12. Student Class Workspace D01–D06 [C/C3, reviewers A/B]

- [x] 12.1 [D01] Student navigation hiển thị Overview, Roadmaps, Deadlines, Submissions; Leaderboard chỉ hiện khi setting lớp bật. Giữ quyền Teacher ở Students/Settings.
- [x] 12.2 [D02] Overview cho thấy tiến độ chủ đề cá nhân, deadline gần nhất, bài bắt buộc còn thiếu/quá hạn và submission đã ghi nhận; dữ liệu lấy trong class allocation context.
- [ ] 12.3 [D03] Hiển thị tiến độ phân cấp roadmap/topic/node cùng trạng thái riêng cho node completion, resource, quiz và assignment; tránh double count và phân biệt no-data/unavailable/zero. Hiện Overview mới có tổng hợp số chủ đề, chưa có cây phân cấp và trạng thái resource đầy đủ.
- [x] 12.4 [D04] Thêm trang Deadlines với danh sách việc đã giao, sắp tới và quá hạn; deadline là soft deadline, submission sau hạn vẫn được giữ và trạng thái late dựa trên due/evidence timestamp backend.
- [ ] 12.5 [D05] Hiển thị toàn bộ Quiz attempts và Assignment submission rounds của Student, trạng thái từng lượt, và liên kết mở nội dung đã nộp. Hiện đã có danh sách lịch sử/điểm vào workspace submission hiện hữu; chưa xác minh được mở mọi nội dung/round trực tiếp từ trang này.
- [ ] 12.6 [D06] Hoàn thiện leaderboard riêng tư gồm Progress/Performance/On-time, toggle Teacher mặc định tắt và cohort audience công bằng; cần thêm kiểm thử tính điểm/tie/missing-data và xác minh API end-to-end với test Mongo.
- [ ] 12.7 [D01–D06] Chạy test UI trọng tâm và production build; chạy backend compile, unit tests và validate OpenSpec strict. Ghi rõ type-check fail do lỗi baseline ngoài phạm vi và integration tests bị skip khi không có test Mongo.

## 13. Class Activity Workspace D01–D06 [C/C2–C3, reviewers A/B]

- [x] 13.1 [AW01–AW03] Refactor Activities main view thành management-first header, compact type counts, search/type/scope filters, Roadmap group và Node groups theo Published order; empty/loading/error states lấy dữ liệu allocation thật.
- [x] 13.2 [AW02–AW03] Thêm Add Activity dialog Create new/From library → scope → allowed type; xóa node/type không hợp lệ khi đổi scope; truyền đúng class/allocation/roadmap/node context.
- [x] 13.3 [AW03] Mở rộng class creation API để tạo Quiz ở ROADMAP không có nodeId; giữ NODE Quiz và từ chối Assignment/Flashcard NODE hoặc node ngoài Published snapshot. Quyền dựa trên allocation, không quyền sửa roadmap nguồn.
- [x] 13.4 [AW04] Tích hợp Quiz, Assignment và Flashcard editor hiện có cùng Library Picker từng loại; pagination/search chỉ gọi loại đang chọn; library selection lưu independent class copy và tránh asset mồ côi khi placement lỗi.
- [x] 13.5 [AW05] Bổ sung actions chỉ dùng API hỗ trợ: edit/view, deadline, results và remove; giữ Soft Deadline, allocation scope và kết quả học sinh. Tận dụng schedule, result, submissions và asset editor hiện hữu.
- [x] 13.6 [AW03–AW05] Hiển thị Roadmap Quiz trong learner allocation inventory/runtime; giữ attempt/result identity và deadline; không tính vào node completion hoặc self-learning progress.
- [x] 13.7 [AW06] Dùng Published endpoint theo allocation; tách lỗi placements/nodes/library/mutation/refresh, reset lỗi theo context, retry vùng tải và giữ success nếu refresh lỗi.
- [ ] 13.8 [AW01–AW06] Thêm focused frontend/backend tests cho placement matrix, access denial, create/copy retries, grouped/filter state, student execution, error race, theme/responsive/keyboard; chạy typecheck, lint/test/build phù hợp và báo PASS/FAIL/NOT RUN.

## 14. Allocation Learning Plan & Shared Roadmap Viewer [C/C2–C3, reviewers A/B]

- [ ] 14.1 [C/C2] Reconcile allocation navigation to Overview/Learning Plan/History; alias schedule/activities URLs; rename action to “Open roadmap for this class”; verify direct links and browser history.
- [ ] 14.2 [C/C2–C3] Build a cohesive hierarchical Learning Plan reusing allocation schedule batch save, current Published nodes, class placements and requirements; show roadmap activities and all nodes, including empty nodes; place deadline and contextual add actions beside each scope.
- [x] 14.3 [C/C3] Resolve effective deadlines consistently in existing roadmap-service data paths: explicit-first allocation/node/activity inheritance, clear-to-inherit, allow child after parent with non-blocking warning, soft deadline; preserve completion/submission evidence and leave retroactive historical lateness policy open. Verified against allocation/dashboard/reminder source and focused schedule, tracking, dashboard, and reminder tests.
- [ ] 14.4 [A/C2–C3] Extend existing ViewRoadmapPage/ContentView/Node Modal to show allocation context, effective roadmap/node activities and role actions; keep Published-only learning and personal learning isolated; do not create a parallel viewer.
- [ ] 14.5 [B/C3] Propagate and validate allocation identity through Quiz, Assignment and Flashcard detail/start/submit/result paths used by the viewer and Learning Kit; preserve attempt/submission/progress isolation.
- [ ] 14.6 [C/C2–C4] Reconcile existing deadline/progress/dashboard/submission consumers with shared effective values without duplicating tracking, grading or analytics systems; do not expand compare/export.
- [ ] 14.7 [A/B/C] Add focused tests for routing, deadline precedence/clear/warning/soft behavior, activity merge/override, allocation identity, role access and self-learning isolation; run validation/builds and mark only verified tasks complete.
