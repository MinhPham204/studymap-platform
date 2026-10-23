# Design

## Context

See proposal.md. C1 uses MongoTemplate and JWT-derived identity under com.techmap.classes, with owner/member checks and a connected React class detail screen. No AGENTS.md applies to these modules. Existing C1 changes and unrelated working-tree edits must be preserved.

Inspection on 2026-10-22 found no published-version entity, versionId or publication API in roadmap-service. RoadMap stores mutable nodes/edges. QuizAttemptServiceImpl checks availability and counts attempts by quiz/student; AssignmentSubmissionServiceImpl retrieves by assignment/student and checks the global assignment window. These paths cannot provide C2 isolation or D14 late submission behavior as they stand. Existing Redis notification publishing can be reused, with class-specific templates/consumer support added and tested.

## Goals / Non-Goals

Goals: persistent allocation identity, owner-controlled schedules/version selection, current-membership authorization and end-to-end class isolation.

Non-goals: silently implementing A2 publication, inventing version identifiers for mutable sources, deciding C3 completion formulas or C5 warning thresholds, and changing Community permissions. C1 remains code/link joining under the already accepted D07.

## Decisions

- D08 and D14 were explicitly approved in conversation on 2026-10-22: pin until explicit teacher switch; deadlines at class/group level; allow late submissions and classify them. These are confirmed product decisions, not test evidence.
- Keep the class/group/allocation module in roadmap-service and extend existing class screens. A separate service would add deployment and consistency costs without an existing boundary requiring it.
- Store groups and allocations separately with immutable classId and server-generated allocationId. Owner/member checks always resolve the parent class. Group targeting additionally checks current roster membership, preventing stale group records from granting access after leaving.
- Store schedule overrides on allocations/nodes, rather than changing the source quiz or assignment. Node deadlines fall back to allocation deadlines when removed. Validate date ordering on every mutation; use consistent UTC instants at the integration boundary.
- Pin allocations to real immutable published versions supplied by A2. Do not map a mutable RoadMap ID or visibility flag to versionId. Preserve evidence under the previous version when switching; A/B integrations must use the selected allocation/version scope.
- Integrate scoped quiz, flashcard and assignment access/results with B2. Retain existing non-class APIs for compatibility, but they must not satisfy or write evidence for an allocation without its authorization and scope checks.
- Use the existing notification transport and add explicit class/group event/template support. Resolve recipients server-side; test delivery and access after roster changes.

## Dependency gate

Allocation/version/learning integration is paused on an observed dependency, not an OpenSpec CLI blocked state: A2 publication and the allocation/version-aware B2 contract are missing. The owner must authorize expanding work into these A/B areas or provide their actual implementation/contract. Do not claim C2 integration done using mocked versions or the old global result paths. The final persistence/API details of those dependencies must be reconciled before integration code is written. The owner subsequently requested independent work: tasks 1.1 and 1.2 (class groups) can proceed using C1 alone.

Group membership stores the roster enrollment identity alongside userId. New class enrollments receive an internal UUID (not exposed in JSON); legacy C1 enrollments without it use their timestamp until departure. Responses intersect that enrollment with the current roster; leaving and rejoining does not restore an old group membership, even if timestamps match. Owners see all class groups; students see only their current groups. Group updates replace the submitted name/member selection and never change the parent classId.

Independent partial work under tasks 4.1/4.2 adds class/group announcements without claiming allocation integration. Announcements capture recipient enrollments at posting and intersect them with current membership on reads/retries. MongoDB persists the announcement before notification publication, and records sent recipients for explicit owner retry. A client UUID makes create retries idempotent. Redis events carry a stable per-announcement/recipient identity for consumer deduplication; notification content is generic so durable inbox records do not leak private messages after removal. Full text is served only by the class API. Notifications link to the class announcements section; allocation links and version/schedule events remain pending. Deploy the new notification event consumer before publishers.

Bell inbox loading is tied to authenticated subject. It clears state on identity changes, ignores stale fetch responses and merges saved results with already-received SSE items by notification ID, preserving newer live state. Tests reproduce the old live-event overwrite and stale-user response failures. Transport evidence uses real Redis/MongoDB and HTTP SSE under an isolated test application with the production security chain and a test-only identity decoder; it does not certify the Keycloak/gateway/browser or roadmap-service publisher integration.

## Risks / Trade-offs

- Source edits change allocated content -> consume immutable published content, never mutable roadmap data as the version source.
- Global submission lookups mix classes -> use class/allocation/version scope throughout access, attempt counts, active attempts and result persistence.
- Existing global date checks reject allowed late work -> apply the allocation schedule consistently across learner APIs.
- Membership changes race with group edits -> validate on mutations and every access; stale group entries alone confer no permission.
- Notification processing failure -> retain delivery evidence and exercise existing transport failure/retry behavior before acceptance.

## Migration Plan

After resolving the dependency gate, deploy publication and allocation-aware learning contracts before enabling C2 screens. Add collections and scoped indexes without fabricating allocations for historical results. Keep historical unscoped learning data accessible through its existing flow. Roll back C2 UI/API exposure while retaining stored allocation records and scoped evidence. Do not relabel old results as class-scoped during rollback or migration.
