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
- Hook React/TypeScript/Vite tái sử dụng trên reader theo dõi `play`, `pause`, `timeupdate`, `seeking`, `seeked`, `ended`, `visibilitychange`; gửi heartbeat khoảng 5 giây khi phát hợp lệ, flush khi pause/ẩn/rời trang bằng đường có thể xác nhận kết quả. `pagehide`/`sendBeacon` chỉ là best effort; UI lấy lại evidence từ backend sau reload. Không hiển thị trạng thái thành công trước phản hồi backend.
- Heartbeat mang `eventId`, `sessionId`, sequence, vị trí trước/sau và trạng thái player/visibility/focus/seeking. Backend lấy thời gian nhận bằng clock server, kiểm tra gap tối đa 15 giây, phần video được phát so với wall-clock gap, vị trí liên tục trong 1000 ms và duration lấy từ storage. API hiện không nhận playback rate riêng; pulse bị bỏ nếu client reported range vượt quá giới hạn theo elapsed time cộng dung sai 500 ms. Seek không sinh đoạn xem. Khoảng được chấp nhận lưu dạng event; độ phủ dùng hợp interval duy nhất và so `coveredMillis * 3 >= durationMillis * 2`, không làm tròn tỷ lệ. Idempotency dựa trên unique `studentId + eventId`; sequence/cursor theo phiên bỏ request cũ và heartbeat retry.

### 3. Document completion và D11

- `openedAt` đầu tiên ghi khi learner thật sự mở reader/preview nội bộ hoặc thao tác mở nguồn ngoài được xác thực, không ghi khi giáo viên xem trước hoặc chỉ nhìn thấy card. `completedAt` đầu tiên không đổi khi học lại. PDF/nội dung app dùng reader có session và vị trí; khi trang cuối hiển thị thực sự trong vùng đọc, client gửi sự kiện `reachedEnd` kèm session và vị trí, backend kiểm tra session/scope/event rồi ghi `reachedEndAt` lần đầu. Nút Đánh dấu hoàn thành chỉ bật sau phản hồi đó; API confirm cũng kiểm tra `reachedEndAt`. Trang ngắn không cuộn vẫn có thể đạt cuối khi nội dung cuối hiện trong viewport. Cuộn đến cuối không tự complete.
- Reader lưu `lastReadPosition` theo revision (PDF: trang và offset tương đối; nội dung app: anchor/offset ổn định), tải lại khôi phục vị trí nhưng không tự phát sinh `reachedEndAt` nếu chưa ghi. DOCX tải xuống/link ngoài không cho app biết đã đọc đến đâu: API confirm ghi `SELF_CONFIRMED`, không bịa `reachedEndAt`; reader ghi `READER_VERIFIED`. Video có gate lấy `completedAt` do server ghi lần đầu đạt 2/3, không nhận confirm từ client.
- Mỗi lần mở tạo `StudySession` riêng; session hết hạn sau 12 giờ. `openedAt` trên state lấy từ session đầu. D11 cộng thời gian chủ động qua nhiều session trong scope/node. Tài liệu cần visible/focused và có tương tác trong 30 giây gần nhất; chỉ nối activity heartbeat cách nhau tối đa 15 giây. Video cần phát, visible/focused, không seeking; pulse cũng bị giới hạn bởi gap server và vị trí liên tục. Khoảng idle, trang ẩn, chuyển context, nhiều tab và retry không cộng đôi. Các giới hạn này là điều kiện kỹ thuật triển khai, không phải quy tắc dashboard “bỏ dở/không hoạt động”; D11 không suy ra inactive từ chúng. Tổng thời gian chỉ phục vụ thống kê, không điều khiển completion/gate. `lastActiveAt` chỉ từ learner events; C tiêu thụ qua API/hợp đồng trong `roadmap-service`.

### 4. API, quyền và lưu trữ

- Tạo endpoints đọc evidence, bắt đầu/kết thúc session, ghi vị trí/đã đến cuối, xác nhận tài liệu và heartbeat video/activity trong module hiện hữu của `roadmap-service`; DTO trả `openedAt`, `completedAt`, `reachedEndAt`, `lastReadPosition`, `completionEvidenceType`, `activeStudyMillis`, `lastActiveAt`, `coveredMillis`, `durationMillis`, `contentRevision`, `trackingSupported` và resume position. `gateStatus` không thuộc evidence DTO; API start trả lỗi nghiệp vụ khi thiếu coverage, gồm `resourceId`, title, `coveredMillis` và `durationMillis`, không lộ dữ liệu học sinh khác.
- MongoDB giữ resource state và event/interval theo key scope; unique index cho state và event id, index cho truy vấn learner/allocation/resource/revision. Ghi mở/xác nhận/hoàn thành theo thao tác idempotent, interval và cursor cập nhật nguyên tử hoặc có retry kiểm soát; tránh hai writer làm mất khoảng. Không để `NodeProgressTracking` manual hoặc màn học lưu trạng thái hoàn thành thứ hai trái evidence này.
- Mỗi request kiểm tra token, Published/current membership hoặc quyền tự học, ownership của resource/file và scope Quiz. Quyền xem báo cáo của giáo viên qua hợp đồng C, không dùng token giáo viên để ghi learner evidence. API lấy identity snapshot server side; client chỉ gửi ID định tuyến cần thiết.

## Risks / Trade-offs

- [Client giả sự kiện play] → Giới hạn độ phủ theo clock server, tốc độ và phiên; ghi rõ đây là chống gian lận thông thường, không chứng minh sự chú ý.
- [Duration hoặc nội dung file thay đổi] → Chỉ gate file có định danh/metadata ổn định; thiếu duration hoặc đổi snapshot thì fail closed và báo cấu hình cần sửa.
- [Heartbeat mất khi rời trang] → Flush best effort và định kỳ 5 giây; reload đọc tiến độ đã xác nhận, không cộng khoảng chưa gửi.
- [Số event tăng] → Index theo scope, lưu interval gọn và chính sách lưu trữ chỉ sau khi đối chiếu yêu cầu audit; không xóa evidence lịch sử theo tuổi ở change này.
- [C3 trên nhánh khác xung đột với model hiện hành] → Đối chiếu symbol/test rồi port chọn lọc, giữ nguyên code của đồng đội và kiểm tra hợp đồng B/C trước khi ghép.

## Migration Plan

Khi apply, cập nhật D04/D05/phần D11 đã chốt và đánh dấu phần D11 dashboard còn OPEN trong `DECISIONS.md`; reconcile `implement-c3-activity-tracking` bằng ghi chú/bằng chứng đúng nhánh, không tự coi checkbox cũ là nghiệm thu. Bổ sung collection/index mới mà không sửa evidence cũ; đọc legacy theo identity đã lưu, không gán lại. Thử trên database riêng hoặc bản sao đã xác định, kiểm tra hai lớp, self-study, hai snapshot, revoke, retry và các đường Quiz API; rollback API/UI mới không xóa evidence. Không chạy migration dữ liệu thật trong A5.
