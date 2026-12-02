# Tasks

> **Điều chỉnh nghiệp vụ:** Quyết định mới ngày 02/12/2026 về Learning: hoàn thành Learning Content bằng nút Complete, không yêu cầu cuộn cuối. Các yêu cầu manifest, segment, dwell, heartbeat và tự động theo dõi đọc bên dưới là thiết kế hoãn, không phải cơ chế hiện hành và không được kích hoạt lại trong change này. Xem `enable-public-roadmap-learning` cho yêu cầu hiện hành; giữ implementation cũ để tương thích.

Owner A/A5, Phase 3, F01/F06; reviewer C for completion boundaries. Repos: root OpenSpec, `roadmap-service`, `memap-frontend`, docs submodule. Dependencies: current Published/scope/revision contract and existing `ResourceStudyState`/`ResourceStudySession`; do not alter the open PDF/video, C3, or quiz-gate tasks. D1–D12 are approved by the user in this implementation request. Test against an identified local/test environment only; no real DB seed/migration, deploy, commit or archive.

## 1. Server manifest and evidence

- [x] 1.1 [A/A5] Add a server-owned HTML block manifest for `__node_content__` using existing Jsoup and current Published SHA-256 identity; include stable `blockIndex`, type, fingerprint and millisecond weight, exact 120-word/5-item/20-line/10-row/quote segmentation, and fixtures for sanitized/empty/custom/image/embed/table content. Verify with `NodeContentManifestTest` in `roadmap-service`; document why the new manifest builder is needed because no existing equivalent exists.
- [ ] 1.2 [A/A5] Extend read-only evidence to return manifest and aggregate content coverage without creating state/session; ensure Draft/preview/empty/access-denied scopes are not tracked and legacy completion does not synthesize coverage. Verify with service/controller tests in `roadmap-service` and old evidence callers still deserialize.

## 2. Server session, checkpoint and completion

- [ ] 2.1 [A/A5] Make CONTENT session creation require valid start evidence while preserving PDF/video open semantics; reject `/reached-end` and `/complete` for CONTENT. Verify open-close without evidence, valid start, already-completed revision, Published-only, self-study/allocation and legacy PDF/video behavior in service/controller tests.
- [ ] 2.2 [A/A5] Add CONTENT cumulative snapshots with event ID/sequence and per-block session counters; validate user/session/scope/revision/index/visibility/time against server manifest. Persist aggregate coverage, checkpoint, location and threshold completion in one atomic `ResourceStudyState` CAS; retry contention safely. Verify duplicate/reordered requests, two simultaneous sessions, partial failure, exact 90% boundary and no double-add in Mongo integration tests on a replica-set test container.
- [ ] 2.3 [A/A5] Add bounded checkpoint cleanup on session close/12-hour expiry, idempotent flush/retry errors and completed-state behavior; keep state document growth bounded and do not change `ResourceStudyEvent` semantics for PDF/video. Verify stale checkpoint cleanup, retry ACK, expired/revoked session and resource regression tests.

## 3. Frontend block reader

- [ ] 3.1 [A/A5] Replace immediate `open` and generic 5-second position tracking in `NodeContentStudy` with manifest-to-sanitized-DOM mapping, one IntersectionObserver/shared dwell timer, 70% visibility/focus/modal/readiness gates and 1-second valid-read start trigger; account for long text ranges and image geometry. Verify fixture parity, short content/no-scroll, long blocks, concurrent visible blocks, hidden/blur/modal/suspension, image/embed readiness and teacher/read-only preview in Vitest.
- [ ] 3.2 [A/A5] Implement 10-second dirty-only heartbeat, single in-flight request, stable event/sequence retries at 2/5/10 seconds, 30-second offline stop, revision/session recovery and bounded close flow. Verify duplicate ACK, stale snapshot, offline grace/no backfill, revision change, node switch, pagehide and retry/close/continue choices with fake timers.
- [ ] 3.3 [A/A5] Implement separate block/offset resume, restore-before-tracking, fresh/in-progress/completed/revision behavior, saved location on heartbeat/flush only and resize recalculation. Verify reopen/resume, no auto-jump to unread, no restore-generated evidence and older location retry cannot overwrite newer location.
- [ ] 3.4 [A/A5] Fix Published-only Learning source and tracker eligibility: OWNER/EDIT/VIEW Learning Mode uses current Published; allocation `contentReadOnly` does not suppress authorized STUDENT tracking; Draft editing and all previews do not mount the tracker; current backend role authorization remains unchanged. Add independent source/evidence revision diagnostics and first-mismatch context without logging HTML/token. Verify callers of `loadRoadmapView`, missing Published, Draft-vs-Published and eligibility modes.
- [ ] 3.5 [A/A5] Optimize the existing shared observer/timer to process geometry only for currently intersecting incomplete units, refresh targets after layout/resize/image load, discard stale intersection before accruing and update React progress only when displayed progress/status changes. With a 1,155-segment fixture, compare operation counts and coverage/completion outputs before/after; retain 70%, dwell, weights and D1–D12.

## 4. Reader UI and API documentation

- [ ] 4.1 [A/A5] Remove CONTENT “Mark as completed” and “Save position”; add 3–4px header progress with backend-confirmed 100%, reader-level sync/error/paused/revision status, collapsible heading-grouped outline with 20-row windows, weighted section progress, mapped segment states, First/Next unread navigation and current-segment countdown from tracker counters only. Preserve completion/threshold/observer gates and keep-open behavior. Verify missed middle segment, heading/fallback grouping, >1,000 segment bounds, local-to-server ACK/rejection, navigation adds no evidence, offline/focus pause, 89/90/100% reconciliation, keyboard/reduced motion, and `npm.cmd run type-check`.
- [x] 4.2 [A/A5] Update `docs/roadmap-service/API.md` for the CONTENT manifest, session-start evidence, activity snapshot, CAS/idempotency, resume, revision/offline/close behavior; preserve and verify existing PDF/video contract text. Record legacy DONE route and NodeProgress integration as deferred under D11. Verify all documented JSON field names against controller DTOs and current `DECISIONS.md` without editing unrelated documentation.

## 5. Integrated verification and handoff

- [ ] 5.1 [A/A5] Run focused backend unit/service/controller and replica-set Mongo tests plus frontend Vitest/type-check/build as authorized; record commands and PASS/FAIL/NOT RUN, distinguish baseline failures, and verify PDF/video regression paths.
- [ ] 5.2 [A/A5, C review] In the identified test stack, exercise Published content open-without-reading, first valid read, two sessions/retry, exact 90% completion, resume, completed review, revision change, teacher preview and allocation scope; verify no `NodeProgress` write and no class/quiz side effects. Record environment and evidence; do not treat fixtures or health status as E2E.
- [ ] 5.3 [A/A5] Verify Published source parity and node-content POST session/activity with mocked services or an isolated test stack only; verify teacher/preview rejection follows the unchanged backend authorization and regression tests cover PDF/video, quiz, assignment, flashcard, Draft editing, Publish, allocation, NodeProgress and unlock. Do not write learning activity to shared/live data.

## 6. Temporary tracking suspension

- [x] 6.1 [A/A5] Thêm công tắc tạm để Learning Mode không mount `NodeContentStudy`, không tải resource evidence, mở PDF ở chế độ không tracking và mở các resource khác không qua tracked player; giữ tracker cũ trong source để bật lại.
- [ ] 6.2 [A/A5] Bổ sung kiểm thử các entry point ContentView/Learning Kit, xác nhận không gọi evidence/session/activity khi tắt và tracker cũ vẫn hoạt động khi bật.
- [x] 6.3 [A/A5] Thêm nút xác nhận hoàn thành node content chỉ bật sau khi cuộn tới cuối; lưu completion evidence cho `__node_content__` qua endpoint xác nhận tường minh, không tạo reading session/coverage và không cập nhật NodeProgress/unlock.
- [x] 6.4 [A/A5, C3] Restore the persisted `__node_content__` completion state when reopening the node and request the server-owned aggregate completion reconciliation; content evidence alone does not mark the node Done.
