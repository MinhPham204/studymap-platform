# Thiết kế tự động theo dõi đọc được hoãn

Nội dung dưới đây được giữ làm lịch sử thiết kế, không phải yêu cầu vận hành hiện hành.

# PDF learning tracking Specification


## Purpose

Record accumulated PDF page exposure and complete a PDF resource only after the server confirms the learner has viewed sufficient content.

## ADDED Requirements

### Requirement: PDF reader tracks normalized page regions
The learner PDF reader MUST retain continuous scrolling and lazy PDF.js canvas rendering. It MUST divide each page into ten equal normalized vertical zones and count a zone only after at least 500 ms of qualified exposure. Qualified exposure MUST require a visible document and focused window; overlapping zones on one page MUST NOT multiply elapsed time. A page is valid only with at least nine zones and 5,000 ms accumulated page exposure.

#### Scenario: Learner reads across several viewport positions
- **WHEN** the learner exposes zones over multiple scroll positions or sessions and each zone reaches the dwell threshold
- **THEN** the normalized viewed-zone mask accumulates and the page becomes valid only after nine zones and 5,000 ms total page time

#### Scenario: Fast pass or inactive tab
- **WHEN** zones are visible for less than 500 ms, or the document is hidden or window unfocused
- **THEN** those intervals do not add qualified exposure

#### Scenario: Zoom, resize, or reverse scrolling
- **WHEN** the viewport or zoom changes or the learner revisits a region
- **THEN** already recorded normalized zones remain and time is not double-counted across simultaneous zones

### Requirement: PDF progress snapshots are bounded and cumulative
The reader MUST submit only changed cumulative page snapshots through the existing activity endpoint, at most once per 15 seconds during normal reading. The backend MUST validate session, authorization, resource scope/revision, page count, page number, 10-bit mask, and qualified time bounds; merge masks with OR and time with MAX atomically. Retries and concurrent page updates MUST NOT lose recorded zones or double-advance time. PDF heartbeat MUST NOT create a ResourceStudyEvent per heartbeat.

#### Scenario: Retry or concurrent update
- **WHEN** the same or overlapping page snapshot is received more than once or concurrent sessions report disjoint regions
- **THEN** the stored mask is the union and stored qualified time is the greatest bounded snapshot

#### Scenario: New session or revision
- **WHEN** a learner opens the same revision in a later session
- **THEN** existing page evidence is returned and accumulated; a new revision starts with empty page evidence

#### Scenario: Invalid snapshot or unauthorized learner
- **WHEN** a request has invalid bounds, stale/mismatched scope/revision, invalid session, or lacks STUDENT/TEACHER role plus resource access
- **THEN** the backend rejects it without changing evidence

### Requirement: PDF auto-completion is decided by the backend
When automatic PDF tracking is enabled, the backend MUST mark a PDF resource complete when valid-page count is at least `ceil(pageCount * 0.9)`, set `completedAt` and PDF completion evidence, and return the updated evidence from activity. This automatic path MUST NOT require the last page, `reachedEndAt`, `/complete`, or a manual confirmation. Previously completed legacy PDFs MUST remain completed; legacy positions/end markers MUST NOT be converted into page evidence.

#### Scenario: Threshold reached
- **WHEN** a valid snapshot raises valid pages to the 90 percent threshold rounded up
- **THEN** the backend marks the resource completed and the reader displays Completed from backend evidence

#### Scenario: Threshold not reached
- **WHEN** fewer than the required valid pages exist
- **THEN** the PDF remains incomplete even if the learner is on the last page

### Requirement: Temporary PDF confirmation mode suspends automatic tracking
With the temporary switch off, opening a Published PDF MUST NOT call evidence, create a session, start a sampler/heartbeat, or submit page activity. The existing PDF tracker remains available when the switch is re-enabled.

#### Scenario: Open PDF without confirming
- **WHEN** the learner opens or scrolls a PDF but does not confirm
- **THEN** no evidence/session/activity request or PDF completion is created

#### Scenario: Confirm after reaching the document end
- **WHEN** the learner reaches the end of a PDF and activates `Confirm complete`
- **THEN** the server records self-confirmed PDF resource completion for the current Published revision and the reader shows the persisted result

#### Scenario: Unsupported resource or changed access
- **WHEN** the confirmation endpoint receives a non-PDF resource, stale/unavailable resource, invalid event ID, or unauthorized scope
- **THEN** the server rejects the request without changing completion

### Requirement: PDF confirmation preserves existing completion and node state
For a PDF resource target, the temporary confirmation endpoint MUST accept only an accessible Published PDF and an idempotent event ID. It MUST set `SELF_CONFIRMED` completion without creating a session/page coverage and MUST preserve any existing completion timestamp/type. It MUST NOT update NodeProgress or unlock nodes. Node-content confirmation follows the node-content contract.

#### Scenario: Reconfirm an already completed PDF
- **WHEN** the current Published PDF already has completion evidence
- **THEN** the endpoint returns existing evidence without overwriting its completion timestamp or evidence type

### Requirement: PDF progress UI is distinct from location
With automatic tracking enabled, the reader MUST open at page one, show the current page and backend-confirmed progress, and MUST NOT show resume/save-position or manual controls. In temporary confirmation mode, hide tracker-only progress, unread controls and region rails while preserving continuous scrolling, lazy rendering and page navigation; enable manual confirmation only at the scroll end. Node content `__node_content__` follows `node-content-reading-tracking`.

#### Scenario: Reopen PDF
- **WHEN** a learner reopens a PDF with saved page evidence
- **THEN** the reader opens at page one while retaining the backend-confirmed learning progress

#### Scenario: Video and app content regression
- **WHEN** a learner uses video tracking or NodeContentStudy
- **THEN** their existing resume and completion APIs remain available and unchanged

### Requirement: Guided PDF progress exposes page and region evidence
The learner PDF reader MUST provide a bounded collapsible page outline and First/Next unread navigation, plus one ten-region rail aligned to the selected page. Completed MUST require backend evidence; local-ready evidence MUST show Syncing. Feedback MUST use tracker counters for remaining time and coverage. Navigation MUST NOT create evidence. Large documents MUST avoid page cards and thumbnails.

#### Scenario: Learner skips a page
- **WHEN** pages 1 and 3 have confirmed evidence but page 2 is incomplete
- **THEN** the outline identifies page 2, First unread or Next unread navigates to page 2, and navigation does not submit activity by itself

#### Scenario: Local page evidence awaits backend acknowledgement
- **WHEN** local page time and region requirements are met but the backend has not confirmed the page
- **THEN** the UI displays Syncing for that page/region and does not display Completed

#### Scenario: Large PDF outline
- **WHEN** a learner opens a PDF with up to 2,000 pages
- **THEN** the page outline remains bounded and page canvases remain lazily rendered; only the current page shows the detailed ten-region rail

### Requirement: PDF resource card reflects backend completion
The learner-facing PDF resource card MUST show `Done` only when its backend resource evidence has a non-null `completedAt`. The card list MUST load persisted evidence when opened and reflect completion evidence returned by the reader. A reached-end position or current page alone MUST NOT set the card to `Done`.

#### Scenario: Persisted PDF completion
- **WHEN** the card list opens and the backend returns a non-null `completedAt` for a PDF
- **THEN** the PDF resource card shows `Done`

#### Scenario: Reader confirms PDF
- **WHEN** a learner confirms completion at the end of a PDF and the reader receives the backend result
- **THEN** its resource card shows `Done`

### Requirement: Study tracking authorization supports learner roles
Study tracking endpoints MUST allow STUDENT and TEACHER roles, but only when service-level checks confirm access as an allocation learner or authorized self-study reader. ADMIN MUST remain excluded. Draft authoring and preview MUST NOT start learner study sessions.

#### Scenario: Authorized self-study
- **WHEN** a STUDENT or TEACHER with access as owner, public reader, shared reader, or valid allocation learner opens a PDF in learning mode
- **THEN** the backend allows scoped evidence recording

#### Scenario: Authoring, preview, or admin access
- **WHEN** a teacher only previews/edits Draft in authoring mode or an ADMIN calls a study endpoint
- **THEN** no learner tracking is recorded and access is denied where applicable
