# Tasks

Tasks 1.1–1.2 are independent work authorized by the owner using C1 alone. For allocation/version/learning integration, the published-version provider from A2 and allocation/version-aware learning contract from B2 must be available, or expanding into those areas must be authorized. See design.md, Dependency gate. No task is complete merely because these planning files exist.

## 1. Class groups

- [x] 1.1 Implement persistent owner-managed groups and member add/remove with current class-roster validation; document endpoints and pass backend tests for ownership, ID substitution, stale membership, invalid students and persistence after reload.
- [x] 1.2 Connect group create/rename/delete and roster selection to class detail; pass frontend interaction tests for owner/student controls, errors and membership updates, and document the demo steps.

## 2. Published allocations and version selection

- [ ] 2.1 Integrate real A2 published versions and approved learning content into persistent class/group allocations with stable classId/allocationId/versionId and completion requirements; document the A/B contract and pass tests rejecting drafts, inaccessible sources and mismatched roadmap/version/content IDs.
- [ ] 2.2 Implement explicit owner-only published-version switching while retaining old-version evidence; pass integration tests proving a new publication does not auto-switch and switching one class does not change another class or relabel historical results; document the version behavior.
- [ ] 2.3 Connect published-content selection, allocation list/detail and confirmed version switching to the class UI; pass interaction tests for several roadmaps, group targeting, source selection and failed API requests, and document the teacher/student flow.

## 3. Schedules and learner integration

- [ ] 3.1 Implement start dates and optional allocation/node deadlines with set/edit/remove and consistent fallback; document date semantics and pass tests for invalid windows, deadline removal and cross-class isolation.
- [ ] 3.2 Connect quiz/flashcard/assignment learner access and persistence to authenticated class/allocation/version scope and effective schedules, including late submission acceptance/classification; pass integration tests for one learner in two classes, independent attempts/results, start-date enforcement and access revocation, and document compatible non-class behavior.
- [ ] 3.3 Connect schedule editing and effective schedule/late-state display to learner and teacher screens; pass frontend tests for edit/remove, group scope and server failures, and document the screens.

## 4. Announcements

Partial delivery on 2026-10-22: class/group compose/list, enrollment-aware audiences, generic CLASS notifications, stable event deduplication and explicit owner delivery retry are implemented and tested. Real Redis Stream/consumer/MongoDB/PubSub/HTTP SSE transport now passes 2 integration tests; 5 bell tests cover navigation and stale-inbox/identity-switch races, with fixes for the latter. See roadmap-service/docs/CLASS_ANNOUNCEMENTS.md and ACCEPTANCE_C2.md. Both tasks remain unchecked: version/schedule-change events and allocation navigation require the missing allocation/version integration; the complete class API/publisher/gateway/Keycloak/browser flow is still pending.

- [ ] 4.1 Implement class/group announcements and version/schedule notifications through the existing notification transport with class-specific templates and authorized deep links; document event payloads and pass tests for exact recipients, revoked access, delivery and transport failure behavior.
- [ ] 4.2 Connect announcement compose/list and notification navigation to class/allocation UI; pass interaction tests for group audience, student permissions and errors, and document usage.

## 5. Cross-module acceptance

- [ ] 5.1 Run reproducible two-class/shared-roadmap acceptance with one learner in both classes, group changes, leave/rejoin/removal, deadline changes and explicit version switching; record actual API/UI/persistence/notification results in ACCEPTANCE_C2.md, run affected builds/tests and strict OpenSpec validation, and leave original checklist items open until actual acceptance and required review are complete.

## Workflow follow-up

- Obtain the actual A2/B2 integration inputs or authorization to implement the missing prerequisites before their dependent tasks.
- Obtain review from Người B and affected A/B consumers before closing C2 acceptance.
- C3-C6 remain subsequent phases with their own pending decisions; this change does not declare them complete.

Real Chrome/Keycloak/gateway acceptance on 2026-10-22 passed current groups/announcements including Redis outage and retry (consolidated runner 13/13). See ACCEPTANCE.md. Tasks 4.1/4.2/5.1 remain partial: allocation/version/schedule integration and required review are outstanding.
