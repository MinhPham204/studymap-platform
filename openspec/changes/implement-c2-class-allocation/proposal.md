# Proposal

## Why

> **Contract reconciliation (2026-10-29):** For new allocation flows, use `roadmapId` and the current Published roadmap; do not pin or switch `roadmapVersionId`. Existing version-bound allocation records remain read-compatible as legacy evidence only. The current product direction in `author-named-roadmap-variants-with-reusable-content` supersedes every version-selection/switch clause in this proposal. Group, membership, schedule and announcement requirements remain in scope.

C1 provides private classes, but teachers cannot allocate the current Published roadmap or learning activity to a class/group with independent schedules. C2 must preserve class and allocation identity plus immutable learning evidence so subsequent results cannot mix between classes.

## What Changes

- Xác nhận chủ dự án ngày 09/11/2026: Publish/Đăng là duyệt nội dung thủ công; kết quả và deadline tách riêng theo từng vị trí (`logicalActivityId`) trong một allocation, kể cả khi dùng chung asset. Các lớp vẫn tách theo `allocationId`; lịch sử thiếu scope không tự được gán lại.
- Xác nhận chủ dự án ngày 30/11/2026: Quiz placement riêng của class/node có vòng đời soft remove/reactivate; giữ Quiz và toàn bộ evidence. Attempt đang làm được tiếp tục nhưng placement inactive không cho bắt đầu lượt mới. Gán lại đúng allocation/node/Quiz khôi phục cùng placement ID để dùng lại lịch sử.

- Manage class groups and validate members against the current class roster.
- Allocate one or more roadmaps with current Published content and approved class/group learning content with start dates, deadlines and completion requirements.
- The earlier D08 decision to pin and explicitly switch an assigned Published version is superseded for new flows; existing version-bound records remain legacy read-only identity.
- D14 confirmed by the project owner on 2026-10-22: class/group deadlines, late submissions allowed and identified as late. No individual deadline overrides in this change.
- Support setting, editing and removing node deadlines and synchronizing the effective schedule with learning/submission APIs.
- Provide class/group announcements and roadmap/content-change notifications, and an authenticated integration contract for A/B exposing classId, allocationId, roadmapId and learner access.
- Deliver connected screens, persistence/authorization/integration tests and C2 acceptance evidence.

## Capabilities

### New Capabilities

- `class-allocation`: Class groups, current-Published roadmap allocations, schedules, announcements and learner access.

### Modified Capabilities

None. Existing C1 enrollment remains code/link confirmation as approved under D07.

## Impact

Extend roadmap-service classes and learning modules, memap-frontend class screens and notification integration. Reuse the existing MongoDB, JWT security and notification transport.

The project owner previously authorized expanding `a1-realtime-draft-publish` to implement version pin/switch behavior under the earlier D08 contract. That behavior is superseded for new allocations by `author-named-roadmap-variants-with-reusable-content`; do not implement or expose new version pin/switch workflows from this change. C2 continues to cover class/group allocation, approved content, schedules, notifications and learner access. Keep legacy version identity readable without reassigning it, and preserve result isolation through allocation identity and immutable evidence snapshots.
