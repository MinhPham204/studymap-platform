# Design

> **Allocation contract update (2026-10-29):** New allocations identify a roadmap using `roadmapId` and read the current Published content. Do not add `roadmapVersionId` pin/switch behavior. Existing version-bound records remain read-compatible legacy evidence only. D08's earlier pin/switch rule is superseded by `author-named-roadmap-variants-with-reusable-content`.

## Context

See proposal.md. C1 uses MongoTemplate and JWT-derived identity under com.techmap.classes, with owner/member checks and a connected React class detail screen. No AGENTS.md applies to these modules. Existing C1 changes and unrelated working-tree edits must be preserved.

Inspection on 2026-10-22 found no published-version entity, versionId or publication API in roadmap-service. RoadMap stores mutable nodes/edges. QuizAttemptServiceImpl checks availability and counts attempts by quiz/student; AssignmentSubmissionServiceImpl retrieves by assignment/student and checks the global assignment window. These paths cannot provide C2 isolation or D14 late submission behavior as they stand. Existing Redis notification publishing can be reused, with class-specific templates/consumer support added and tested.

## Goals / Non-Goals

Goals: persistent allocation identity, owner-controlled schedules, current-membership authorization and end-to-end class isolation while reading current Published content.

Non-goals: silently implementing A2 publication, inventing version identifiers for mutable sources, deciding C3 completion formulas or C5 warning thresholds, and changing Community permissions. C1 remains code/link joining under the already accepted D07.

## Decisions

- Xác nhận ngày 09/11/2026: mỗi vị trí có kết quả và deadline riêng. Hợp đồng mới dùng `allocationId` + `logicalActivityId` + asset snapshot; không dùng riêng `assetId` để suy ra vị trí khi một bài xuất hiện nhiều lần. API tương thích chỉ có thể suy ra vị trí khi nguồn hiện hành có đúng một vị trí phù hợp; nguồn mơ hồ bị từ chối. Không gán lại evidence legacy thiếu scope.
- Deadline hiệu lực: activity/vị trí → node → allocation → không hạn. Ngày bắt đầu ở allocation. Lịch lớp/nhóm không sửa cửa sổ toàn cục của nguồn; luồng mới nhận bài nộp muộn và lưu thời điểm/hạn/late tại lúc nộp, không tính lại kết quả cũ khi sửa hạn. Luồng version-bound legacy giữ identity và hành vi tương thích riêng.
- Flashcard theo allocation đã nằm trong ghi chú task 08/11: API start/resume/rate/complete mang scope vị trí, snapshot bộ thẻ bất biến và kiểm tra lại membership/nhóm ở từng thao tác. Phiên self-study/legacy giữ riêng. Không biến việc học Flashcard thành công thức completion C3.
- DDL có kiểm soát: unique Assignment submission theo assignment/student/allocation/logical activity/round; unique Flashcard IN_PROGRESS theo set/student/allocation/logical activity, chỉ áp dụng record mới có scope. Các helper migration chỉ chạy khi được gọi rõ; không chạy trên DB ứng dụng trong task. Chặn migration legacy làm mất tính duy nhất theo allocation sau khi đã nâng schema.
- Allocation, lịch và yêu cầu học lưu outbox trong cùng document với mutation; retry giữ event ID. Transport hiện hữu giữ `referenceType=CLASS_ALLOCATION` và `referenceId` JSON chứa `classId`, `allocationId`, `roadmapId`. Inbox chỉ chứa thông báo chung; API đích kiểm tra quyền hiện tại. Không thêm email, lịch nhắc hay ngưỡng C5.

- Xác nhận của chủ dự án ngày 09/11/2026: nội dung tạo thủ công dùng thao tác Publish/Đăng hiện hữu làm xác nhận duyệt, không thêm bước Approve riêng. Asset nằm trong Published hiện hành hoặc đã Đăng (`visible`) được dùng để giao học; bản nháp mới tạo trong màn soạn hoạt động lớp không được lộ cho học sinh trước khi Đăng. AI knowledge check vẫn đi qua hợp đồng approve/publish hiện hữu. Cờ thư viện không phải xác nhận duyệt. Yêu cầu hoàn thành chỉ lưu required/optional, không quyết định ngưỡng hay công thức C3.

- D14 was explicitly approved in conversation on 2026-10-22: deadlines at class/group level; allow late submissions and classify them. D08's earlier pin-until-switch rule is superseded for new allocations; retain existing version identities as legacy read-only evidence.
- Keep the class/group/allocation module in roadmap-service and extend existing class screens. A separate service would add deployment and consistency costs without an existing boundary requiring it.
- Store groups and allocations separately with immutable classId and server-generated allocationId. Owner/member checks always resolve the parent class. Group targeting additionally checks current roster membership, preventing stale group records from granting access after leaving.
- Store schedule overrides on allocations/nodes, rather than changing the source quiz or assignment. Node deadlines fall back to allocation deadlines when removed. Validate date ordering on every mutation; use consistent UTC instants at the integration boundary.
- A1 provides persistent class roadmap allocation IDs, current Published content and immutable learning evidence. C2 extends allocations with group audience, approved learning content and schedules. Do not map a mutable Draft or visibility flag to Published. Preserve existing attempt/submission snapshots when current Published changes; new integrations scope by allocation and content snapshot, not a selected version.
- Integrate scoped quiz, flashcard and assignment access/results with B2. Retain existing non-class APIs for compatibility, but they must not satisfy or write evidence for an allocation without its authorization and scope checks.
- Use the existing notification transport and add explicit class/group event/template support. Resolve recipients server-side; test delivery and access after roster changes.

## Dependency gate

The project owner authorized `a1-realtime-draft-publish` to implement the A2 current-Published API, class allocation identity and B-owned allocation-scoped evidence. C2 must consume those APIs and fields rather than mock Published state or write directly to another module's collections. C2 still owns group targeting, approved learning-content allocation, schedules/deadlines, class-specific learner authorization, notifications and full UI/acceptance. Tasks 1.1 and 1.2 (class groups) remain independently completed using C1.
Group membership stores the roster enrollment identity alongside userId. New class enrollments receive an internal UUID (not exposed in JSON); legacy C1 enrollments without it use their timestamp until departure. Responses intersect that enrollment with the current roster; leaving and rejoining does not restore an old group membership, even if timestamps match. Owners see all class groups; students see only their current groups. Group updates replace the submitted name/member selection and never change the parent classId.

Independent partial work under tasks 4.1/4.2 adds class/group announcements without claiming roadmap allocation integration. Announcements capture recipient enrollments at posting and intersect them with current membership on reads/retries. MongoDB persists the announcement before notification publication, and records sent recipients for explicit owner retry. A client UUID makes create retries idempotent. Redis events carry a stable per-announcement/recipient identity for consumer deduplication; notification content is generic so durable inbox records do not leak private messages after removal. Full text is served only by the class API. Notifications link to the class announcements section; allocation links and roadmap/content/schedule events remain pending. Deploy the new notification event consumer before publishers.

Bell inbox loading is tied to authenticated subject. It clears state on identity changes, ignores stale fetch responses and merges saved results with already-received SSE items by notification ID, preserving newer live state. Tests reproduce the old live-event overwrite and stale-user response failures. Transport evidence uses real Redis/MongoDB and HTTP SSE under an isolated test application with the production security chain and a test-only identity decoder; it does not certify the Keycloak/gateway/browser or roadmap-service publisher integration.

## Risks / Trade-offs

- Published content changes after allocation -> resolve current Published by roadmapId and preserve existing evidence snapshots.
- Global submission lookups mix classes -> use class/allocation scope throughout access, attempt counts, active attempts and result persistence.
- Existing global date checks reject allowed late work -> apply the allocation schedule consistently across learner APIs.
- Membership changes race with group edits -> validate on mutations and every access; stale group entries alone confer no permission.
- Notification processing failure -> retain delivery evidence and exercise existing transport failure/retry behavior before acceptance.

## Class Quiz placement lifecycle — confirmed 2026-11-30

- The existing `/api/classes/{classId}/allocations/{allocationId}/activities` controller is excluded from the scoped `GlobalExceptionHandler`. Add it to that advice's controller scope so `AppException`/validation failures use the existing `ErrorCode` status and response envelope. Do not weaken the approved/manual asset gate: a non-visible Quiz that is not attached to current Published remains a 403 business rejection.
- Soft remove uses `DELETE /api/classes/{classId}/allocations/{allocationId}/activities/{placementId}`. The backend checks teacher allocation ownership and exact class, placement, `scope=NODE`, and `assetType=QUIZ`; atomically marks only that placement inactive and appends one `PLACEMENT_REMOVED` outbox event. Repeating DELETE for the same inactive row succeeds without another event.
- Existing placement `active` is also the learner inventory gate. Removal does not delete assets/results. Attempt lookup/submit remains tied to its stored allocation, logical activity and immutable snapshot; only new starts require an active matching placement. Inactive exact placement is restored in place on reassignment; its identity keeps the old attempt history scoped to that same learning position.
- `learningInventory` filters inactive rows already, so learner activity lists and existing consumers of that inventory re-evaluate from the current active set. Repository audit did not find an activity-based node unlock evaluator; do not add a new unlock subsystem under this task. Keep this as an explicit follow-up if product acceptance requires automatic unlock recalculation.

## Migration Plan

Use A1 current-Published and allocation-scoped evidence APIs before enabling C2's broader class allocation screens. Add collections and scoped indexes without fabricating allocations or result snapshots for historical results. Keep historical unscoped learning data accessible through its existing flow. Roll back C2 UI/API exposure while retaining stored allocation records and scoped evidence. Do not relabel old results as class-scoped during migration.
