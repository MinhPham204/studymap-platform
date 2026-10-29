# Proposal

## Why

C1 provides private classes, but teachers cannot allocate a published roadmap or learning activity to a class/group with independent schedules. C2 must preserve class, allocation and version identity so subsequent learning results cannot mix between classes.

## What Changes

- Manage class groups and validate members against the current class roster.
- Allocate one or more published roadmaps and approved quiz/flashcard/assignment content to a class or group with start dates, deadlines and completion requirements.
- D08 confirmed by the project owner on 2026-10-22: retain the assigned version until the teacher explicitly selects a newer published version.
- D14 confirmed by the project owner on 2026-10-22: class/group deadlines, late submissions allowed and identified as late. No individual deadline overrides in this change.
- Support setting, editing and removing node deadlines and synchronizing the effective schedule with learning/submission APIs.
- Provide class/group announcements and version-change notifications, and an authenticated integration contract for A/B exposing classId, allocationId, versionId and learner access.
- Deliver connected screens, persistence/authorization/integration tests and C2 acceptance evidence.
- Quyết định giao diện 29/10/2026: roadmap được giao xuất hiện trong tab Roadmap/Shared With Me của học sinh; mở trang `/roadmap/{id}` hiện hữu với ngữ cảnh lớp/lần giao. Trang lớp chỉ quản lý giao học, lịch và báo cáo, không chứa khu học riêng.

## Capabilities

### New Capabilities

- `class-allocation`: Class groups, version-bound learning allocations, schedules, announcements and learner access.

### Modified Capabilities

None. Existing C1 enrollment remains code/link confirmation as approved under D07.

## Impact

Extend roadmap-service classes and learning modules, memap-frontend class screens and notification integration. Reuse the existing MongoDB, JWT security and notification transport.

Observed dependency gap: RoadMap currently stores mutable nodes/edges with no published version entity or versionId. QuizAttempt and AssignmentSubmission currently lack allocation/version scope. C2 cannot treat visibility or a roadmapId as a published version, or claim isolation while using the old result APIs. A2 publication and the B2 version/allocation contract must be supplied or separately authorized before those integration tasks proceed; implementing A2 is not silently included in C2.
