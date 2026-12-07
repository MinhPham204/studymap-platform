# Design

> **Điều chỉnh nghiệp vụ:** Quyết định mới ngày 02/12/2026 về Learning: hoàn thành Learning Content bằng nút Complete, không yêu cầu cuộn cuối. Các yêu cầu manifest, segment, dwell, heartbeat và tự động theo dõi đọc bên dưới là thiết kế hoãn, không phải cơ chế hiện hành và không được kích hoạt lại trong change này. Xem `enable-public-roadmap-learning` cho yêu cầu hiện hành; giữ implementation cũ để tương thích.

## Context

See `proposal.md` for motivation and the delta spec for user-visible behavior. `ResourceStudyController` and `ResourceStudyService` already own session/evidence for PDF/video/content, and the current node-content identity is `__node_content__` plus the SHA-256 of Published HTML. `ResourceStudyState` is already the unique scope/revision document. Mongo transactions exist in the service, but Compose and application URIs use `directConnection=true`; correctness for this feature will therefore not depend on a multi-document transaction.

`ViewRoadmapPage` is the Learning Mode route. It must always load current Published content independent of OWNER/EDIT/VIEW; editor routes keep their separate Draft source. Published Preview, Draft Preview, community preview and history are not learning contexts. `ContentView` sanitizes content before mounting `NodeContentStudy`; `contentReadOnly` controls editing only and must not suppress student tracking in an allocation Learning Mode. The backend currently authorizes CONTENT session/activity POSTs for STUDENT only; frontend eligibility must reflect both explicit Learning Mode and that backend authorization. A TEACHER/OWNER can be tracked only after an existing backend policy authorizes that role, without changing the permission model in this change. PDF and video share the surrounding service and must keep their separate paths and policies.

## Goals / Non-Goals

**Goals:**
- Reuse Published/scope access checks, revision hashing, endpoint base path, existing state/session collections and design system.
- Let the backend own manifest, block weights, accepted cumulative time, coverage and `completedAt`.
- Make per-session retries and concurrent updates safe without atomic writes across documents.
- Keep reading coverage, resume position, focus analytics and `NodeProgress` separate.

**Non-Goals:**
- Do not track Draft or teacher preview; change PDF/video policy; create a new service, collection, queue, Redis use, websocket or offline store.
- Do not update node status, required-activity evaluation, unlock, class aggregation, quiz, assignment, scores or old DONE-capable routes.
- Do not change TipTap schema, run migrations, infer block coverage from legacy position/time, or perform anti-cheat beyond request/session/time validation.

## Decisions

### Manifest and DOM mapping

- Add a focused backend manifest builder in `roadmap-service`, reusing the already-declared Jsoup dependency. It parses the server-resolved Published HTML; it does not trust client weights. `GET /evidence` returns manifest descriptors with stable revision-local `blockIndex`, type, required milliseconds and normalized-text fingerprint, plus existing evidence. GET stays read-only.
- The frontend derives the render candidates from the sanitized DOM, in DOM order, and maps by type plus normalized-text fingerprint. Only block elements (`h1..h6`, `p`, top-level list groups, `img`/actual image node, `table`, `pre`, `blockquote` and allow-listed YouTube iframe) and actual custom block node wrappers qualify. Inline links/marks remain part of their parent text. Exclude empty nodes, whitespace, `<hr>`, `<br>` and layout wrappers. Do not count table cells and parent+children twice.
- A heading fingerprint is SHA-256 of its entire visible text after the shared whitespace/NFC normalization, preserving punctuation, symbols and Unicode. Heading Range geometry is derived separately; word-range fingerprinting remains for paragraphs and quotes where the backend segments by normalized words. Manifest validation remains strict for count, index/order, type and fingerprint.
- Long units split deterministically: paragraphs at each 120 normalized words; list groups every 5 direct items; code every 20 lines; tables every 10 body rows, with repeated header excluded; blockquote paragraphs independently, splitting any paragraph over 120 words. The parent required weight is computed once and divided across children using integer quotient/remainder in DOM order; no child minimum is applied. This keeps total weight unchanged.
- Ordinary text weights use whitespace-normalized, HTML-unescaped visible text and count Unicode letter/number word runs consistently; paragraph/list/quote use `min(30,max(3,ceil(words/10)))` seconds, heading 3 seconds. List/table split groups use the parent’s computed total; table is 10 seconds. Code is 10 seconds per whole code block; image and supported embed are 5 seconds. All APIs use milliseconds. The shared fixture cases will cover sanitization, inline formatting, unsupported/empty tags, lists and split boundaries in both language suites.
- For a block that remains taller than the reader viewport after splitting, the client measures the union of its visible line/row regions through DOM `Range` geometry, not page pixels. For a large image (rendered height greater than 1.5 times the reader viewport), divide its fixed 5-second weight across four equal vertical bands and require each band to satisfy the same 70% visibility rule. Failed images remain weighted but accrue no time. Supported iframe readiness is its load event plus non-zero geometry; no cross-origin DOM or video state is inspected.

### Published source identity and diagnostics

- Learning Mode carries raw node HTML from the current Published response regardless of roadmap permission. Draft editing and Draft Preview use Draft through their separate paths; previews never mount the tracker. Backend manifest and evidence use the current Published HTML/revision.
- Development diagnostics include roadmap/node/scope/mode/source, backend evidence/manifest revision, a frontend-computed revision using the backend's documented identity input (`__node_content__\nCONTENT\n` + raw frontend HTML), the sanitized HTML hash, segment counts and first mismatch. The independently computed frontend hash is compared to the backend revision; copying the backend revision into a second diagnostic field is not proof of parity. Never log content or credentials.

### Valid reading and session start

- Keep an IntersectionObserver per content container and one shared timer (250 ms sampling) for all candidate blocks. The observer maintains the current intersecting-unit set; each tick measures only intersecting, incomplete units. Recheck geometry for those units before accruing so stale observer state cannot earn time after leaving the viewport. Clear dwell when a target leaves. Reconcile targets after resize/layout/image load. Accrual requires 70% of the block/subunit’s area in the reader scroll viewport, ready geometry, visible document, focused window, active learning content, and no covering modal. Browser elapsed samples above 1 second are treated as suspension and discarded. Concurrent visible blocks accrue independently; focus analytics use one elapsed interval, not the sum of block intervals.
- Do not recompute full coverage or force a React render every 250 ms. Update visible progress only when a block becomes complete or acknowledged evidence/status changes the displayed value.
- A candidate block must pass the validity checks continuously for 1 second before the client calls `POST /sessions` with current revision and a start-evidence tuple (`blockIndex`, visible/focused, event ID). This 1-second delay distinguishes reading from a click/open but does not satisfy or backdate block dwell. The session clock and per-session block counters start from the server’s session response. No open-close session is sent for open/GET alone.
- For CONTENT only, `openedAt` means first valid reading session. If a revision mismatch is returned, abort all old observer/timers/retries, retain the rendered content, show a reload action, and do not resubmit old snapshots. Do not change open semantics for PDF/video.

### Persistence, concurrency and API

- Add content coverage and sparse per-session checkpoints to the existing `ResourceStudyState` document. Aggregate fields are capped block milliseconds; a session checkpoint holds latest sequence/event ID, accepted cumulative block values, last accepted server time and a closed tombstone. Close marks the tombstone with the same document CAS used by activity, so an in-flight stale heartbeat cannot restore a closed checkpoint; tombstones older than the existing 12-hour session limit are pruned during state access. This bounds retained checkpoint data to active/recent sessions and creates no new collection/index.
- Each activity request contains the current `contentRevision`, one event ID/sequence, visibility/focus, cumulative `sessionQualifiedMillis` by block and optional resume location. Backend resolves context and manifest again, validates block IDs and caps cumulative values at server-elapsed limits. It computes deltas from the last accepted session checkpoint, caps aggregate values at server weights, and calculates completion from server state.
- Use one atomic `ResourceStudyState` update guarded by a `contentProgressRevision` compare-and-set. In that same document write, persist coverage deltas, session checkpoint, resume location and (if crossing 90%) `completedAt`. If a concurrent request changes the compare revision, reread and recompute with a small bounded retry; a duplicate or stale sequence returns current evidence without applying a delta. The state CAS is the source of truth; after it succeeds, write a `CONTENT_ACTIVITY` event for active-time analytics. A retry of the same accepted sequence/event repairs a missing analytics event without applying progress twice. Existing event/interval analytics remain unchanged for other resource kinds.
- `POST /sessions` is idempotent by its existing open event ID and validates the start tuple against the current manifest. `POST /activity` branches on `__node_content__` and accepts content snapshots; the generic `/reached-end` and `/complete` endpoints reject CONTENT so a legacy call cannot bypass coverage. PDF and video keep their existing request models/policies. `POST /close` flushes first on the client and then marks that session’s checkpoint closed in the same state CAS, retaining a tombstone for up to 12 hours so late snapshots are rejected. Auth remains STUDENT/TEACHER at controller, with service scope/Published authorization; teacher is not a learner tracking caller.
- `completedAt` is written only in the same state CAS as the crossing coverage; the server compares integer products without rounding and preserves the first timestamp. Already completed same-revision content is review-only and does not open a session.

### Resume and client lifecycle

- Persist `blockIndex`, relative position inside that rendered block and fallback whole-container offset only on heartbeat/flush, not scroll. During re-entry, load evidence and render sanitized HTML, restore position before installing timers/observer, then suppress restore-generated scroll events. Fresh/revision-changed/completed content starts at top; in-progress restores nearest saved position. Do not scroll through the article or auto-jump to first unread.
- Replace the current footer buttons with a slim 3–4px progress indicator in the content header. Coverage percentage is `min(99,floor(readingCoverage / 0.9 * 100))` until server-confirmed completion, then 100. Inline “syncing/paused/error” text is quiet; short retries are silent, and reduced-motion preference is respected. On completion stop timers/observer/heartbeat and keep the content view mounted.
- Heartbeat every 10 seconds only when data changed, with immediate flush on first valid evidence, near 90%, hidden/blur, close or node change. Serialize one request per session; keep the newest dirty cumulative snapshot separate while one is in flight. Retry the same payload/event ID/sequence after 2, 5 and 10 seconds; clear pending only on ACK. After 30 seconds offline, stop the reading timer but keep content accessible. Reconnect revalidates session/revision and syncs only accepted pre-pause evidence; offline time is not backfilled.
- Smart close tries flush for at most 3 seconds, then offers Retry, Close anyway or Continue reading. `pagehide` is best effort. On session expiration (12 hours), reload evidence and wait for fresh valid reading before opening a new session. Multiple sessions remain allowed; overlapping device time is accepted in MVP, while duplicate time in any one session is prevented.

### Compatibility and deployment

- Reuse additive fields in `ResourceStudyState` and `ResourceStudySession`; old documents deserialize with empty coverage. Legacy `completedAt` stays visible but does not synthesize block coverage. New SHA-256 revision naturally starts a new state; no migration or deletion is required.
- Update `docs/roadmap-service/API.md` with content-only endpoint behavior, manifest/snapshot schema, retry and revision errors, while clearly retaining PDF/video contracts. Keep OpenSpec D11 deferral explicit; do not alter C3/A5 or unrelated open change artifacts.
- Deploy backend before frontend so the additive evidence fields and content snapshot endpoint exist before clients send them. Rollback is frontend-first (restore prior component) then backend; extra state fields remain harmless and are ignored by older code. Validate on a test environment only; do not seed or migrate a live database.

## Risks / Trade-offs

- Sanitizer and backend parser can disagree on malformed/custom HTML → map by normalized fingerprint and type; skip tracking when mapping is ambiguous; maintain matching fixture cases.
- DOM range geometry may be costly in very large pages → compute layout targets on render/resize and share the 250 ms timer; avoid DOM polling and per-scroll requests.
- CAS retries can contend across tabs → keep each operation bounded and return current evidence after duplicate/stale updates; the frontend retries only with the same event identity.
- A crash after marking a checkpoint closed but before closing the session document may leave the two records disagreeing → the state tombstone is authoritative for content activity and a repeated close completes the session document update; prune the tombstone after 12 hours.
- Offline or pagehide can lose unacknowledged in-memory updates → present retry/close choice when the page is active; accepted server progress remains durable.
- The API’s other legacy node-status route can still write DONE independently → explicitly deferred and left untouched under D11.

## Migration Plan

1. Ship additive backend manifest/evidence/snapshot support and legacy CONTENT bypass protection; existing data remains readable.
2. Ship frontend that opens sessions only after first valid evidence and consumes the new response; monitor server errors and coverage consistency.
3. Verify Published-only behavior, 90% boundary, duplicate/reordered request, concurrent session CAS, offline and revision mismatch on the test stack.
4. To roll back, restore the prior frontend reader and leave additive backend fields in place. Do not migrate old completion/position into block coverage.

## Open Questions

None. Thresholds and scope are defined by the approved implementation request; the design choices above resolve the accepted technical details.

## Guided progress presentation (D01–D10)

Reuse the already validated manifest-to-DOM `ReadingUnit` mapping; display labels and the nearest preceding Published heading are frontend presentation metadata and do not alter identity, fingerprints, weights, or segmentation. The collapsible outline groups by those headings, or by consecutive groups of 20 when no headings exist. Each expanded group exposes at most 20 segment rows at a time, with direct range navigation, backend-confirmed weighted progress, and an explicit local pending amount. First unread and Next unread skip server-completed and locally-ready pending segments. A compact current-segment rail reports only the active mapped segment and the remaining milliseconds derived from the existing shared 250 ms sample. Programmatic navigation jumps directly to the target range and its brief settling interval is excluded from evidence; no per-segment timer, new tracker, or auto-advance is added. Reader-level error/revision/offline states remain separate from the five per-segment presentation states.

## Temporary reading mode

The shared frontend `READING_TRACKING_ENABLED` switch currently defaults to `false`. With it disabled, keep `NodeContentStudy` and its D1–D12 behavior in source but do not mount it in Learning Mode; do not request node-content evidence. Render the existing sanitized Published HTML directly. Open PDFs in `ResourceStudyReader` with `trackingEnabled=false`; this branch does not call `open`, sample/observe reading time or heartbeat. For PDF or node HTML, only an explicit click on `Confirm complete`, enabled after its scroll area reaches the end, calls the additive server confirmation route. Keep the existing sequential `TrackedVideoPlayer` enabled; it creates its normal video session and submits validated pulses so video completion can still become `Done`. Resource lists may load read-only PDF/video evidence to restore persisted status; these GETs do not create sessions or activity. Other non-PDF/non-video resources open through their existing href. Re-enabling the switch restores the PDF and node-content tracking paths.
