# Design: PDF learning tracking

> **Điều chỉnh nghiệp vụ:** Quyết định mới ngày 02/12/2026 về Learning: hoàn thành PDF bằng nút Complete, không yêu cầu cuộn cuối. Các yêu cầu zone, dwell, heartbeat và tự động theo dõi đọc bên dưới là thiết kế hoãn, không phải cơ chế hiện hành và không được kích hoạt lại trong change này. Xem `enable-public-roadmap-learning` cho yêu cầu hiện hành; giữ implementation cũ để tương thích.

## Context and reuse

`ResourceStudyReader` already uses PDF.js, continuous scroll and lazy canvas rendering. `ResourceStudyService.context()` resolves Published resource identity, revision and scope (self or allocation), while `ResourceStudyState` is uniquely keyed by learner/scope/resource/revision. Keep these paths. PDF-only resume and manual-complete behavior are isolated in the reader; `NodeContentStudy` and video still consume shared `lastReadPosition`, `reachedEndAt`, `/complete` and event records, so those contracts remain available.

## Evidence collection

For each rendered page, use its PDF.js viewport transform to map visible viewport intersection back to normalized page Y coordinates. Divide [0,1] into ten equal zones. Accumulate dwell for zones intersecting the viewport, only while the document is visible and window focused. Each zone becomes viewed after at least 500 ms cumulative dwell. On a page, add elapsed time once per wall-clock interval regardless of how many zones overlap; cap `qualifiedMillis` at 5000. Pause timers on hidden/blur and reset timestamps on focus/visibility return so no hidden time is credited. Zoom/resize only changes the viewport-to-page mapping, not stored normalized zones.

Use the existing 15-second interval pattern, but send only dirty page snapshots. Keep a pending snapshot in memory and retry on network restoration / later heartbeat. Closing flush is best-effort. The existing viewer remains; no DOM virtualization or new library.

## API and persistence

Extend the PDF branch of `/sessions/{sessionId}/activity` with `pageCount` and changed page snapshots `{page, viewedZones, qualifiedMillis}` plus visible/focused. Existing video pulse contract is untouched. On open, return stored page progress in evidence so a new session can seed local state. PDF always opens at page 1 and does not read/write `lastReadPosition`.

Persist in `ResourceStudyState`: `pdfPageCount`, and a map keyed by page number with `viewedZones` (10-bit integer) and `qualifiedMillis` (0..5000). Validate the published resource/revision, page count, page bounds and payload bounds server side. Use Mongo atomic `$bit.or` for masks and `$max` for time at dotted page paths, not whole-map read/modify/write. OR/MAX make retries idempotent and concurrent region updates monotonic; two active tabs intentionally do not add overlapping time. Inspect Spring Data Mongo's supported operators and test emitted updates before implementation.

Backend computes qualified pages (`bitCount(mask)>=9 && millis>=5000`) and threshold `ceil(pageCount*0.9)`. Preserve already completed legacy PDF states; do not infer page evidence from old positions or end markers. When threshold is met, atomically set `completedAt` if null and `completionEvidenceType=PDF_PAGE_COVERAGE`. Return updated evidence in the same activity response. PDF does not call `/reached-end` or `/complete`; retain those endpoints for other readers/video.

## Authorization and authoring

Change controller gate to STUDENT or TEACHER, keeping ADMIN excluded. Preserve `context()` access checks for learner allocation or self scope (owner, public, shared permission). `ResourceStudyReader` is only mounted by the learner resource panel; verify Draft editor and preview call paths. Do not mount/open the tracked reader in authoring preview. No caller-supplied mode flag or contextual role is needed.

## Node progress

`NodeProgressTrackingService` persists and reads the existing per-node status; it does not consume `ResourceStudyState`. Its direct update path rejects `DONE` with `COMPLETION_EVIDENCE_REQUIRED`. Keep PDF resource evidence independent and do not add a coupling that would mark a node complete or bypass the node's other completion requirements.

## Compatibility and risks

Old documents lacking PDF fields mean zero new page evidence. Keep `completedAt` legacy states intact. Revision remains part of the state identity. No backfill or live database migration is needed. Keep schema bounded by page count and cap each page time. The UI progress percentage comes only from backend-confirmed qualified pages; position on page N is not progress N/pageCount.

## Verification

Unit/service and Mongo tests cover OR/MAX atomic updates, validation, retries, concurrent pages, revision and authorization. Frontend tests cover dwell/visibility/zoom/scroll and dirty heartbeat. Regression checks cover `TrackedVideoPlayer`, `NodeContentStudy`, Node Progress and authoring/preview. Run targeted tests then repo verification commands; do not treat test fixtures as end-to-end evidence.

## Guided progress presentation (D01–D10)

Keep the PDF.js reader and its existing 100 ms sampler/15-second dirty heartbeat. The collapsible page outline renders only a 41-page window centered around the current page, with First unread/Next unread controls; continuous page placeholders remain lightweight and canvases remain lazy. A single ten-cell rail is shown beside the current page and shares its page height, so each cell maps to one normalized tracking zone. Page time and zone masks come only from the existing local and evidence counters. Backend mask/time determine Completed; local-only qualification is Syncing. Unread navigation skips locally qualified pending pages and issues no activity request. One page IntersectionObserver maintains the visible page set used by the sampler and current-page scroll handler; the existing shared sampler remains the only tracking timer.

## Temporary confirmation mode

`READING_TRACKING_ENABLED` in the frontend currently defaults to `false`, pausing automatic PDF and node-content reading trackers. Keep those implementations intact behind the switch. In this mode, opening a PDF only downloads/parses the Published PDF; it does not call evidence/open/activity or create a session, and tracker-only progress, countdowns, unread states and region rails are hidden. The same continuous reader enables `Confirm complete` once the scroll viewport reaches the end. The click calls the additive `POST /confirm-complete` endpoint directly, without creating a session. The server resolves the current Published PDF and access scope, validates the event ID, writes self-confirmed resource completion once, and leaves any existing completion unchanged. This resource evidence does not touch NodeProgress. Node HTML is shown without `NodeContentStudy`, with the same explicit end-of-scroll confirmation.

Sequential video tracking remains enabled during this temporary mode because completion after watching a video is still expected. The existing `TrackedVideoPlayer` creates and closes its normal session, submits validated video pulses and receives server evidence. Resource lists load read-only PDF/video evidence so completed resources continue to show `Done` after reopening. These status reads do not create a session or activity. Other non-PDF/non-video resources open directly.
