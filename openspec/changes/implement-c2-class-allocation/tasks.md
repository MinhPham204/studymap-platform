# Tasks

Tasks 1.1–1.2 are independent work authorized by the owner using C1 alone. For allocation/version/learning integration, the published-version provider from A2 and allocation/version-aware learning contract from B2 must be available, or expanding into those areas must be authorized. See design.md, Dependency gate. No task is complete merely because these planning files exist.

> **Scope update (2026-11-29):** The final Classes contract keeps group APIs/data and old group-targeted allocation audiences for compatibility, but new allocations from Class Workspace target the whole class. Groups, Announcements, Learning Requirements configuration and Class Activity Log are hidden/deferred in that workspace. Whole-class UI work is tracked in `finalize-classes-workspace`; persistent membership/lifecycle work is tracked in `manage-class-membership-and-lifecycle`. Allocation identity remains `roadmapId` + current Published; do not add version pin/switch requirements. Existing version-bound records remain legacy read-compatible evidence.

## 1. Class groups

- [x] 1.1 Implement persistent owner-managed groups and member add/remove with current class-roster validation; document endpoints and pass backend tests for ownership, ID substitution, stale membership, invalid students and persistence after reload.
- [x] 1.2 Connect group create/rename/delete and roster selection to class detail; pass frontend interaction tests for owner/student controls, errors and membership updates, and document the demo steps.

## 2. Current Published allocations

- [x] 2.1 Extend the class allocation API to group-targeted allocations and approved Quiz/Flashcard/Assignment content with completion requirements; use `roadmapId` and current Published content, document the A/B contract, and test rejection of Draft/unpublished/inaccessible sources and mismatched roadmap/content IDs.
- [x] 2.2 Superseded by the 2026-10-29 product contract: do not implement or expose allocation version switching for new flows. Preserve any existing `roadmapVersionId` as legacy read-only evidence; new allocations read current Published content by `roadmapId`.
- [ ] 2.3 Connect Published-content selection and allocation list/detail to the Class Workspace without a version picker or group selector; pass interaction tests for several roadmaps, whole-class audience, legacy group display, source selection and failed API requests, and document the teacher/student flow. Keep unchecked until the remaining source-selection acceptance and C2 reviewer sign-off pass.

## 3. Schedules and learner integration

- [ ] 3.1 Implement start dates and optional allocation/node/activity-position deadlines with set/edit/remove and activity → node → allocation fallback; document UTC semantics and pass tests for invalid windows, deadline removal and cross-class/position isolation (position scope confirmed 2026-11-09).
- [ ] 3.2 Extend Quiz/Assignment/Flashcard evidence with class/group learner authorization, allocation/logical-activity identity and immutable content/result snapshots plus effective schedules, including late submission acceptance/classification; pass integration tests for one learner in two classes, repeated assets in different positions, independent attempts/results, start-date enforcement and access revocation, and document compatible non-class behavior. New evidence does not require a Published version pin; legacy `roadmapVersionId` remains unchanged when present. Flashcard scope follows the existing 2026-11-08 note and position identity confirmed 2026-11-09.
- [ ] 3.3 Connect schedule editing and effective schedule/late-state display to learner and teacher screens; pass frontend tests for edit/remove, group scope and server failures, and document the screens.

## 4. Announcements

Partial delivery on 2026-10-22: class/group compose/list, enrollment-aware audiences, generic CLASS notifications, stable event deduplication and explicit owner delivery retry are implemented and tested. Real Redis Stream/consumer/MongoDB/PubSub/HTTP SSE transport now passes 2 integration tests; 5 bell tests cover navigation and stale-inbox/identity-switch races, with fixes for the latter. See roadmap-service/docs/CLASS_ANNOUNCEMENTS.md and ACCEPTANCE_C2.md. Both tasks remain unchecked: roadmap/content/schedule notifications and allocation navigation require the remaining allocation/schedule integration; the complete class API/publisher/gateway/Keycloak/browser flow is still pending.

- [ ] 4.1 Implement class/group announcements and roadmap/content/schedule notifications through the existing notification transport with class-specific templates and authorized deep links; document event payloads and pass tests for exact recipients, revoked access, delivery and transport failure behavior.
- [ ] 4.2 Connect announcement compose/list and notification navigation to class/allocation UI; pass interaction tests for group audience, student permissions and errors, and document usage.

## 5. Cross-module acceptance

- [ ] 5.1 Run reproducible two-class/shared-roadmap acceptance with one learner in both classes, group changes, leave/rejoin/removal and deadline changes; record actual API/UI/persistence/notification results in ACCEPTANCE_C2.md, run affected builds/tests and strict OpenSpec validation, and leave original checklist items open until actual acceptance and required review are complete. Do not include allocation version switching; new allocations follow current Published by `roadmapId`.

## Workflow follow-up

- Consume the current Published-by-`roadmapId` and immutable evidence contracts; do not add version pin/switch behavior for new allocations.
- Obtain review from Người B and affected A/B consumers before closing C2 acceptance.
- C3-C6 remain subsequent phases with their own pending decisions; this change does not declare them complete.

Real Chrome/Keycloak/gateway acceptance on 2026-10-22 passed current groups/announcements including Redis outage and retry (consolidated runner 13/13). See ACCEPTANCE.md. Tasks 4.1/4.2/5.1 remain partial: allocation/version/schedule integration and required review are outstanding.

## Merge và tương thích dữ liệu cũ — 29/10/2026

Owner C, reviewer B và A/B. Repo tổng, docs, roadmap-service và memap-frontend. Luồng mới dùng current Published của upstream; không coi các test legacy là nghiệm thu luồng mới.

- [x] 6.1 Resolve conflict và tách API version-bound legacy khỏi API current Published để không trùng mapping; giữ các kết quả cũ, tab Roadmap/Flashcard và luồng xuất bản mới.
- [x] 6.2 Chạy build/test/lint phù hợp, ghi giới hạn/baseline trong ACCEPTANCE.md, push các repo sở hữu lên vutran trước khi cập nhật gitlink repo tổng. Không archive hoặc seed/migrate dữ liệu thật.

### Sửa lỗi truy cập allocation — 08/11/2026

Theo yêu cầu người dùng, tiếp tục phần mở roadmap của task 2.3 trong roadmap-service/memap-frontend: Shared with me phải mở đúng classId/allocationId; trạng thái metadata Published không được dùng để khóa quyền thành viên. Bổ sung đọc tương thích snapshot Published lớp cũ theo nhận dạng và tính duy nhất, không lấy Draft hoặc thay dữ liệu học. Owner C, reviewer B và A cho hợp đồng Published. Chi tiết và bằng chứng ở `roadmap-service/docs/SHARED_ROADMAP_ALLOCATIONS.md`.

Task 2.3 giữ unchecked vì các tiêu chí group targeting/source selection rộng hơn chưa được nghiệm thu trong sửa lỗi này. Không đánh dấu các task C2 khác, tự push hoặc archive. Theo ràng buộc người dùng, kiểm thử dùng container hiện có, không tạo container phụ.

Sửa tiếp tab Flashcard cho student theo phần nội dung của task 2.1/2.3: lấy các bộ thuộc Published/placement của roadmap đã giao, bao gồm snapshot lớp cũ, mang classId/allocationId vào dòng và phiên học; tách tiến độ và kiểm tra thu hồi membership. Bằng chứng và hợp đồng ở `roadmap-service/docs/ALLOCATED_FLASHCARDS.md`. Các task tổng giữ unchecked; không tự chọn quy tắc kế thừa dữ liệu học lịch sử hoặc công thức C3.

### Quiz placement lifecycle — xác nhận 30/11/2026

Owner C, reviewer B; tích hợp Quiz Attempt thuộc B. Phạm vi: repo tổng/OpenSpec, docs, roadmap-service, memap-frontend. Không mở rộng sang evaluator unlock mới; phần đó cần change/duyệt riêng nếu được yêu cầu.

- [x] 7.1 Sửa lỗi 500 có bằng chứng: map `AppException` của `ClassActivityPlacementController` qua exception advice hiện có; giữ Publish/visible eligibility, trả error nghiệp vụ cho asset chưa duyệt; unit-test advice binding cùng status và error envelope.
- [x] 7.2 Thêm DELETE soft remove với kiểm tra class/allocation/node/Quiz, event outbox, idempotency, giữ dữ liệu gốc và restore đúng placement ID/logicalActivityId khi gán lại; kiểm thử remove/repeat, isolation và không tạo duplicate.
- [x] 7.3 Tách quyền start attempt mới khỏi continue/submit attempt hiện có sau inactive; kiểm thử start bị chặn, resume và submit/grade attempt đã có, không reset answer/history.
- [x] 7.4 Thêm Quiz action menu và modal xác nhận vào Class Activity Placement UI; giữ loading/error/success, cập nhật cục bộ, kiểm thử accessibility và không ảnh hưởng các item khác.
- [ ] 7.5 Chốt completion/unlock khi Quiz placement inactive/reactivated. Hiện chưa tìm thấy evaluator unlock activity-based trong code; theo xác nhận 30/11/2026, không tạo evaluator mới trong task này và để mục này mở cho phần C3 nếu cần.
