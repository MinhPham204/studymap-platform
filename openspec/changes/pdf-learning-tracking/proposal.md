# Proposal: PDF learning tracking

> **Điều chỉnh nghiệp vụ:** Quyết định mới ngày 02/12/2026 về Learning: hoàn thành PDF bằng nút Complete, không yêu cầu cuộn cuối. Các yêu cầu zone, dwell, heartbeat và tự động theo dõi đọc bên dưới là thiết kế hoãn, không phải cơ chế hiện hành và không được kích hoạt lại trong change này. Xem `enable-public-roadmap-learning` cho yêu cầu hiện hành; giữ implementation cũ để tương thích.

## Why

PDF tracking currently treats reaching the last page as sufficient evidence and writes a `ResourceStudyEvent` for each activity heartbeat. Learners need progress based on accumulated visible content, with the backend deciding completion while existing PDF.js rendering and resource scope are retained.

## What Changes

- Track ten vertical zones and qualified dwell time per PDF page; pages qualify at nine zones and 5,000 ms.
- Aggregate snapshots into existing `ResourceStudyState` using atomic OR/MAX updates; complete a PDF when `ceil(pageCount * 0.9)` pages qualify.
- Allow STUDENT and TEACHER roles to track only when service authorization permits; keep ADMIN excluded and prevent authoring/preview from opening study sessions.
- Remove PDF-only resume/save-position and manual completion UI; keep shared fields/endpoints for video and app content.
- Update D05 only for PDF policy and add English progress/completed UI.

## Capabilities

### New Capabilities
- `pdf-learning-tracking`: accumulated page-zone evidence and backend PDF completion.

### Modified Capabilities
- None. Resource-specific tracking is captured by the new capability; the existing resource presentation requirements remain unchanged.

## Impact

- Owner A (A5/resource); reviewer C for allocation/Node Progress. Repositories: `memap-frontend`, `roadmap-service`, root OpenSpec and docs submodule.
- Reuse PDF.js continuous lazy canvas, current session and `ResourceStudyState` scope/revision. Extend `/activity` request/evidence and state document; do not add services, collections, or dependencies.
- Existing `a5-activity-tracking-video-quiz-gate` remains independent and unfinished; this change must not mark its tasks complete or change video behavior.
- Node Progress integration must be grounded in `NodeProgressTrackingService` and current completion rules; PDF completion is resource evidence and must not bypass node requirements.
- D05's confirmed legacy policy is replaced for PDFs only. Other document confirmation behavior remains unchanged.
