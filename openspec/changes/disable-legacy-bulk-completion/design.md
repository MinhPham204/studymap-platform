# Design

## Context

See proposal.md. RoadmapProgressTrackingController exposes POST /api/roadmap-tracking-progress/done/{roadmapId}; NodeProgressTrackingService.markAllDone loads and writes the caller's entire progress list as DONE. updateTracking accepts any ENodeStatus, so disabling only the bulk endpoint leaves a per-node loop bypass. No frontend bulk call exists. ViewRoadmapPage's outline toggle and ContentView's StatusDropdown currently offer individual manual DONE.

## Goals / Non-Goals

Goals: prevent legacy self-asserted completion before database access; communicate the retired contract and align learner controls.

Non-goals: define D01/D02/D11 formulas, implement a replacement evidence API, validate all roadmap access paths, migrate historical progress, count real learning nodes or close the parent C3 phase. Those requirements retain their dependencies and pending status.

## Decisions

- Keep the bulk route as an explicit HTTP 410 tombstone rather than removing its mapping: stale clients receive a clear retirement explanation. Reject directly in the controller and guard the service method as well, so both HTTP and internal callers fail without persistence access.
- Reject individual caller-supplied DONE with HTTP 403/evidence-required instead of silently accepting or downgrading it. This closes the same completion bypass without inventing replacement completion rules. Trusted evidence processing will need a separately authorized integration; there is no bypass flag in this API.
- Validate nonblank nodeId and nonnull status at both API and service boundaries; no persistence access for malformed inputs.
- Retain historical DONE display and the existing reset/non-completion methods. Remove the outline's completion mutation and disable DONE as a selectable dropdown action with a short explanation. Existing completion indicators and filters still work.
- Add narrowly scoped MVC/security tests using the real progress service and mocked repository/mapper to prove absence of database calls. Existing C1/C2 integration tests remain regression coverage for the shared error handler.

## Risks / Trade-offs

- Old clients relying on manual completion receive errors -> document HTTP/application codes and deploy aligned UI.
- Evidence-based completion is not yet available -> report this limitation explicitly; do not fabricate completion or mark the entire C3 checklist done.
- Historical DONE values may have been manually asserted -> preserve existing records; auditing or migrating them requires a separate decision.

## Migration Plan

No database migration. Deploy the backend guard and frontend together; a stale frontend may display a manual command, but backend rejection still prevents writes. Preserve the guard during UI rollback. Do not restore the old completion writes as a routine rollback. Obtain review before archiving.
