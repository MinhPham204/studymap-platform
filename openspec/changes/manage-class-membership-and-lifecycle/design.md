# Thiết kế

## Bối cảnh và trạng thái hiện tại

- `Classroom.students` là embedded list; record hiện tại có `userId`, `displayName`, `joinedAt`, `enrollmentId`.
- `ClassService.leave/remove` hiện dùng `$pull`, `isMember` chấp nhận bất kỳ record còn lại, roster/count đọc toàn bộ list.
- Access cho class/allocation được gọi từ nhiều service và có consumers ngoài graph tĩnh (HTTP/gRPC). Mọi consumer phải được cập nhật trước khi Former Student được cấp quyền truy cập lịch sử.
- `ClassDetailPage`, `ClassesPage`, `ClassSettings` và `ClassAllocationWorkspacePage` đã được tổ chức lại trong `finalize-classes-workspace`; UI lifecycle chưa hoàn chỉnh.

## Quyết định kiến trúc

1. Tái dùng embedded `Classroom.Student`; thêm `status` enum ACTIVE/LEFT/REMOVED, `leftAt`, `removedAt`, `restoredAt` tối thiім. Missing status tương thích ngược thành ACTIVE. Không tạo Membership service/entity riêng.
2. Thêm `classStatus` enum ACTIVE/ARCHIVED cùng `archivedAt` trên `Classroom`; missing status tương thích ngược thành ACTIVE. Không cập nhật hàng loạt allocation/activity khi archive.
3. Một logical membership giữ lịch sử. Rejoin LEFT hoặc teacher restore REMOVED tạo `enrollmentId` mới; không khôi phục Group membership. Removed không thể tự rejoin.
4. Trước khi bật trạng thái Former, tất cả consumer authorization phải dùng predicate Active. Rà soát REST clients, gRPC, database query, event consumers, cache, reminder, result aggregation và các service ghi learning. Consumer chưa xác định được status phải fail closed cho write/access mới.
5. Former Student chỉ được xem historical result theo quyền Teacher của owner lớp; Student chỉ xem record cá nhân của chính họ theo policy hiện tại. Không cho Former tạo attempt/submission/progress mới.
6. Quiz archive exception được thực hiện tại Quiz submit gate riêng: attempt owner/snapshot, startedAt trước archivedAt, attempt/time limit còn hợp lệ, allocation/activity hợp lệ và membership vẫn ACTIVE. Không dùng exception này cho các learning writes khác.
7. Archive chặn join, allocation mới, chỉnh schedule/activity/membership thông thường và learning writes mới. Teacher có thể đọc roster/results và restore. Student ACTIVE có thể đọc thông tin/kết quả cá nhân và leave.
8. Protected permanent delete là fail-closed. Backend kiểm tra tất cả dependency tại thời điểm xóa; nếu consumer/reference không thể xác minh chắc chắn hoặc không có guard chống race với writer liên quan, trả lỗi và hướng dùng Archive. Không cascade-delete.
9. Không thay đổi global roles, class ID, result identity, Group/Announcement storage, storage quota hay dữ liệu học tập. Không khôi phục former memberships/groups/activities khi restore.

## Thứ tự triển khai và phụ thuộc

1. Contract + consumer inventory: enumerate source callers and runtime integrations; tests characterize current behavior. Không rollout field status/API mutation trước khi access gate inventory đầy đủ.
2. Model/API migration-compatible reads: thêm trạng thái và DTOs, test legacy-null behavior, active counts, owner roster visibility.
3. Central class/allocation guards: update callers đã kiểm tra; verify every learning write/read entry point, including REST/gRPC and legacy group/announcement semantics.
4. Membership mutations: leave/remove/rejoin/restore idempotency, concurrency and enrollment behavior; then expose Active/Former roster and Invite Students.
5. Class lifecycle backend: archive/restore gates, narrow Quiz exception, deadline-history behavior and fail-closed delete guard.
6. Frontend: Active/Former table/detail, lifecycle filters, enrollment settings, Danger Zone/archive view. Preserve query and allocation context.
7. Run target tests per service, full frontend type-check, API integration in isolated test environment, C2–C5 reconciliation and security regression review.

## Kiểm thử và rollout

- Legacy fixture missing status remains ACTIVE; no historical LEFT/REMOVED inference.
- Permission matrix for owner, ACTIVE, LEFT, REMOVED and non-member across class, allocations, legacy group/announcements and all learning write gates.
- Rejoin/restore uses same logical membership and fresh enrollmentId without resetting learning records.
- Archive prevents new writes, keeps history, and only permits narrowly eligible Quiz submit while membership remains ACTIVE.
- Delete rejects any dependency and unknown/unverifiable dependency. Include concurrent writer race test before enabling delete.
- Roll out API gates and UI together only after all dependent services are ready. No real DB migrations or destructive operations in development/test setup.

## Rủi ro

- Embedded record update/query syntax may differ across repository consumers; source graph alone is insufficient.
- Current user worktree contains unrelated local changes in learning/storage services. Preserve them and review diff per submodule.
- No claim of end-to-end completion until isolated cross-service tests cover the complete permission matrix.
- User-provided request file is truncated at Storage Access; no extra ownership semantics may be inferred.
