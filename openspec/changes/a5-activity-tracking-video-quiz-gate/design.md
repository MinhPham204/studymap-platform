# Design

## Context

Xem `proposal.md`. Checkout `TuanKit` có `node.resources[].resourceId/fileId/kind`, `RoadmapPublishedCurrent.publishEventId`, `RoadmapActivityAttachment`, `ClassActivityPlacement` và hai đường start trong `QuizAttemptServiceImpl`; màn học hiện mở URL/preview nhưng chưa ghi evidence. `origin/vutran` có `StudyEvidenceService`, `StudyEvent`, `StudyResourceState`, `TrackedMedia` và hook heartbeat 5 giây; chúng gắn với `legacy-allocations/{allocationId}/study/{versionId}` và có tracking YouTube nên không thể chép nguyên sang D08 hiện hành. `docs/codex/CONTRACTS.md` không có trong checkout; hợp đồng thực tế cần cập nhật tại tài liệu API của `roadmap-service` và OpenSpec.

## Goals / Non-Goals

**Goals:** Một nguồn evidence do `roadmap-service` quyết định cho tài nguyên và video; gate có scope rõ cho allocation và tự học; reader dùng trạng thái backend; dữ kiện D11 của tài liệu/video có thể được C tiêu thụ mà không đọc DB chéo.

**Non-Goals:** Không viết lại completion C3, dashboard A6/C4, full Published history hay nguồn YouTube/iframe có tracking. Không tự backfill trạng thái hoàn thành từ số lần mở hoặc kết quả cũ.

## Decisions

### 1. Định danh nội dung và nơi đặt gate

- Evidence key: `studentId + scopeType + scopeId + roadmapId + nodeId + resourceId + contentRevision`. `scopeType` là `ALLOCATION` hoặc `SELF`; `scopeId` là allocation ID hoặc roadmap ID. Server tạo `contentRevision` bằng SHA-256 của `resourceId`, kind và content identity: `fileId` nếu có, URL nếu tài nguyên không có file, hoặc nội dung node. Publish không đổi các giá trị này giữ revision; thay file/URL/nội dung sinh revision mới. Duration video được lấy riêng từ storage metadata server-side và không phải một phần của revision hiện triển khai. `publishEventId` là bằng chứng Published chứa resource, không phải revision của mọi tài nguyên. Không nhận identity hoặc `studentId` do client tự quyết; evidence cũ không bị viết lại.
- Cấu hình `requiredVideoResourceIds` trên `RoadmapActivityAttachment` của Published và `ClassActivityPlacement` khi Quiz được đặt riêng cho lớp. Không đặt trên asset `Quiz` dùng lại. Backend kiểm tra video thuộc cùng roadmap/node hoặc phạm vi nội dung được phép của placement, `resourceId` có trong Published hiện hành, `kind=VIDEO`, `fileId` còn truy cập được và có metadata thời lượng hợp lệ. Nếu video hoặc Quiz thay đổi/biến mất khi Publish, cấu hình phải được đánh giá lại và báo lỗi cấu hình; không bỏ gate âm thầm.
- Với Quiz tự học, resolve attachment Published và dùng `SELF` scope. Với đường start legacy không mang đủ context, backend resolve duy nhất một placement/attachment được phép; nếu Quiz có gate nhưng context mơ hồ, trả lỗi yêu cầu scope, không tạo attempt. Quiz không gate giữ tương thích. B review thay đổi start API và error contract; C review allocation/placement.

### 2. Video đủ điều kiện đo và heartbeat

- Gate chỉ cho file video được hệ thống phục vụ qua quyền storage hiện hành, có `resourceId`, `fileId`, duration hữu hạn dương và HTML5 player phát được. URL ngoài, YouTube, iframe và video nhúng trong HTML thiếu resource identity được gắn nhãn không hỗ trợ gate. Có thể tiếp tục mở chúng như tài liệu tham khảo theo quyền hiện hữu.
- Player native dùng URL `/storage/file/{fileId}/access` thay Blob download. Endpoint hiện có giữ `Range`, trả 206/416 và gọi `downloadRange`; mọi Range request đều chạy lại `authorizeFile` trước khi mở stream. MinIO dùng offset/length sẵn có.
- Frontend gọi `POST /storage/file/{fileId}/media-cookie` qua Axios Bearer trước khi đặt native media URL. Storage chỉ phát cookie sau khi request đã qua Gateway authentication và `authorizeFile` cho file đó thành công. Cookie host-only, HttpOnly, Secure theo cấu hình HTTPS, SameSite=Lax, Path giới hạn đúng access route, TTL cấu hình ngắn (mặc định 15 phút). Cookie mang JWT HS256 với `sub`, `purpose=media`, `file_id`, `iat`, `exp` và role ADMIN nếu có; khóa lấy từ secret cấu hình. Storage chỉ resolve media cookie cho GET access route, xác minh chữ ký/issuer/audience/thời hạn/purpose và khớp file ID. Gateway chỉ chuyển tiếp cookie; Storage xác minh và kiểm tra quyền từng request. Gateway và Storage dùng allowlist CORS origin tường minh với credentials; không dùng wildcard origin. Bearer auth thường không đổi.
- Hook React/TypeScript/Vite tái sử dụng theo dõi `play`, `pause`, `timeupdate`, `seeking`, `seeked`, `waiting`, `playing`, `ratechange`, `ended`, `visibilitychange`; gửi heartbeat mỗi 10 giây khi phát hợp lệ. Flush đoạn đã xem trước pause/seek/ẩn/rời trang/ended. `pagehide`/`sendBeacon` chỉ best effort. Không hiện Completed trước phản hồi backend.
- Heartbeat giữ `eventId`, `sessionId`, sequence, vị trí trước/sau và trạng thái player. Backend dùng clock server, duration metadata từ Storage và giới hạn gap/delta phù hợp 1x có dung sai, không tin rate/currentTime của client. Focus không là điều kiện video; hidden hoặc seeking/buffering/pause loại pulse. Progress là frontier tuần tự `maxWatchedMillis`, không hợp event intervals. Mỗi pulse chỉ mở rộng frontier nếu bắt đầu tại frontier hiện tại (dung sai nhỏ), không replay/seek vượt frontier; state update atomic MAX/CAS, session sequence và idempotency được giữ tương thích với reader/PDF. Completion dùng so sánh số nguyên `maxWatchedMillis * 5 >= durationMillis * 4` sau kiểm tra duration và tránh overflow. `ResourceStudyEvent` vẫn lưu hoạt động thống kê nhưng không được truy vấn để tính video progress/gate.

### 3. Document completion và D11

- `openedAt` đầu tiên ghi khi learner thật sự mở reader/preview nội bộ hoặc thao tác mở nguồn ngoài được xác thực, không ghi khi giáo viên xem trước hoặc chỉ nhìn thấy card. `completedAt` đầu tiên không đổi khi học lại. PDF/nội dung app dùng reader có session và vị trí; khi trang cuối hiển thị thực sự trong vùng đọc, client gửi sự kiện `reachedEnd` kèm session và vị trí, backend kiểm tra session/scope/event rồi ghi `reachedEndAt` lần đầu. Nút Đánh dấu hoàn thành chỉ bật sau phản hồi đó; API confirm cũng kiểm tra `reachedEndAt`. Trang ngắn không cuộn vẫn có thể đạt cuối khi nội dung cuối hiện trong viewport. Cuộn đến cuối không tự complete.
- Reader lưu `lastReadPosition` theo revision (PDF: trang và offset tương đối; nội dung app: anchor/offset ổn định), tải lại khôi phục vị trí nhưng không tự phát sinh `reachedEndAt` nếu chưa ghi. DOCX tải xuống/link ngoài không cho app biết đã đọc đến đâu: API confirm ghi `SELF_CONFIRMED`, không bịa `reachedEndAt`; reader ghi `READER_VERIFIED`. Video lấy `completedAt` do server ghi lần đầu đạt frontier 80%, không nhận confirm từ client.
- Mỗi lần mở tạo `StudySession` riêng; session hết hạn sau 12 giờ. `openedAt` trên state lấy từ session đầu. D11 cộng thời gian chủ động qua nhiều session trong scope/node. Tài liệu cần visible/focused và có tương tác trong 30 giây gần nhất; chỉ nối activity heartbeat cách nhau tối đa 15 giây. Video cần phát, visible, không seeking/buffering; focus không là điều kiện video. Pulse bị giới hạn bởi gap server và mức tăng position hợp lý ở 1x. Khoảng idle, trang ẩn, chuyển context, nhiều tab và retry không cộng đôi. Các giới hạn này là điều kiện kỹ thuật triển khai, không phải quy tắc dashboard “bỏ dở/không hoạt động”; D11 không suy ra inactive từ chúng. Tổng thời gian chỉ phục vụ thống kê, không điều khiển completion/gate. `lastActiveAt` chỉ từ learner events; C tiêu thụ qua API/hợp đồng trong `roadmap-service`.

### 4. API, quyền và lưu trữ

- Tạo endpoints đọc evidence, bắt đầu/kết thúc session, ghi vị trí/đã đến cuối, xác nhận tài liệu và heartbeat video/activity trong module hiện hữu của `roadmap-service`; DTO trả `openedAt`, `completedAt`, `reachedEndAt`, `lastReadPosition`, `completionEvidenceType`, `activeStudyMillis`, `lastActiveAt`, `maxWatchedMillis`, `durationMillis`, `contentRevision`, `trackingSupported` và resume position. `gateStatus` không thuộc evidence DTO; API start trả lỗi nghiệp vụ khi thiếu frontier/completion, gồm `resourceId`, title, `maxWatchedMillis` và `durationMillis`, không lộ dữ liệu học sinh khác.
- MongoDB giữ resource state và event/interval theo key scope; unique index cho state và event id, index cho truy vấn learner/allocation/resource/revision. Ghi mở/xác nhận/hoàn thành theo thao tác idempotent, interval và cursor cập nhật nguyên tử hoặc có retry kiểm soát; tránh hai writer làm mất khoảng. Không để `NodeProgressTracking` manual hoặc màn học lưu trạng thái hoàn thành thứ hai trái evidence này.
- Mỗi request kiểm tra token, Published/current membership hoặc quyền tự học, ownership của resource/file và scope Quiz. Quyền xem báo cáo của giáo viên qua hợp đồng C, không dùng token giáo viên để ghi learner evidence. API lấy identity snapshot server side; client chỉ gửi ID định tuyến cần thiết.

### 5. Tuần tự, resume và completion

- `ResourceStudyState.maxWatchedMillis` là nguồn progress duy nhất của video; không migrate interval cũ. Hai session/tab không được làm frontier giảm. Session giữ cursor/sequence để kiểm tra pulse cũ. Retry cùng event ID trả evidence đã áp dụng; event insert trước thất bại session update không được coi là false-success.
- Trước completion player cho seek trong `[0, maxWatchedMillis]`, cộng phần phát liên tục tạm thời kể từ frontier đã xác nhận. Seeking/currentTime assignment không mở rộng frontier. Seek vượt frontier quay về vị trí hợp lệ mà không tạo vòng lặp. Khi backend trả completion, cho phép seek tự do, giữ rate 1x và dừng heartbeat.
- Hidden tab flush best-effort rồi pause; blur không pause nếu tab visible. Retry pulse chưa ACK cùng ID/sequence và giữ nguyên đến ACK. Nếu video còn đang phát cần tracking mà không nhận ACK trong 30 giây, pause và hiện thông báo tiếng Anh; sau reconnect đọc evidence từ backend trước khi tiếp tục. Không ghi offline queue.
- Video ngoài Storage hoặc thiếu duration metadata hợp lệ không hỗ trợ tracking/gate. Player phát file Storage trực tiếp qua Range và đặt `crossOrigin="use-credentials"` khi frontend/API khác origin.

### 6. Prefetch evidence cho badge tài nguyên

- `ContentView` prefetch evidence PDF/video khi learner mở node Published trong scope hiện hành, song song với các request tải nội dung/hoạt động. Evidence được giữ trong state của workspace cha, không gắn với việc tab Resources đang mở hay đóng.
- Cache key gồm learner, allocation (hoặc self-study), roadmap, node, `resourceId`, kind và identity nội dung (`fileId`/URL). Backend vẫn là nguồn xác định `contentRevision`; evidence response lưu revision này. Khi identity nội dung hoặc scope đổi, request mới được dùng; kết quả trễ của node/scope cũ chỉ ghi vào key cũ và không thể cập nhật badge hiện hành.
- Badge PDF/video hiển thị skeleton đến khi evidence được tải; sau lỗi API hiển thị `Status unavailable`, không suy diễn trạng thái Required/Done. Reader/player cập nhật cùng cache qua evidence response đã có. Các loại resource khác và preview/readonly không bắt đầu prefetch.
- Cache chỉ tồn tại trong component workspace hiện hành, không thêm service, thư viện hoặc persistence. Request evidence GET vẫn read-only; tracking/completion contract không đổi.

## Risks / Trade-offs

- [Client giả sự kiện play] → Giới hạn độ phủ theo clock server, tốc độ và phiên; ghi rõ đây là chống gian lận thông thường, không chứng minh sự chú ý.
- [Duration hoặc nội dung file thay đổi] → Chỉ gate file có định danh/metadata ổn định; thiếu duration hoặc đổi snapshot thì fail closed và báo cấu hình cần sửa.
- [Heartbeat mất khi rời trang] → Flush best effort và định kỳ 10 giây; reload đọc tiến độ đã xác nhận, không cộng khoảng chưa gửi.
- [Số event tăng] → Index theo scope, lưu interval gọn và chính sách lưu trữ chỉ sau khi đối chiếu yêu cầu audit; không xóa evidence lịch sử theo tuổi ở change này.
- [C3 trên nhánh khác xung đột với model hiện hành] → Đối chiếu symbol/test rồi port chọn lọc, giữ nguyên code của đồng đội và kiểm tra hợp đồng B/C trước khi ghép.

## Migration Plan

Khi apply, cập nhật D04/D05/phần D11 đã chốt và đánh dấu phần D11 dashboard còn OPEN trong `DECISIONS.md`; reconcile `implement-c3-activity-tracking` bằng ghi chú/bằng chứng đúng nhánh, không tự coi checkbox cũ là nghiệm thu. Bổ sung collection/index mới mà không sửa evidence cũ; đọc legacy theo identity đã lưu, không gán lại. Thử trên database riêng hoặc bản sao đã xác định, kiểm tra hai lớp, self-study, hai snapshot, revoke, retry và các đường Quiz API; rollback API/UI mới không xóa evidence. Không chạy migration dữ liệu thật trong A5.
