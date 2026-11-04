# Design

## Context

> **Current product contract (2026-10-28):** The checkpoint/persistence design remains applicable, but every `RoadmapPublishedVersion` statement and allocation pin/switch/result-version statement in this design is legacy implementation context only. New Publish atomically replaces the one current Published graph and emits a compact event/diff; new allocations reference `roadmapId`; new learning evidence preserves its own content/result snapshot. Do not expand version history or pin/switch APIs for new flows.

Xem `proposal.md` về lý do/phạm vi và `specs/roadmap-versioned-publishing/spec.md` về hợp đồng hành vi. Hiện Hocuspocus đọc graph legacy, phát full snapshot vào Redis Stream; consumer trong `roadmap-service` ghi graph top-level vào Mongo rồi XACK. Luồng chưa có checkpoint identity, application-level acknowledgement về trạng thái Mongo, hay kho Published version riêng. Hocuspocus hiện dùng debounce mặc định của thư viện; server chưa cấu hình rõ chính sách coalesce.

## Goals / Non-Goals

**Goals:**

- Có ranh giới giữa Draft mutable và Published hiện hành; mỗi lần Publish chỉ thay current Published sau khi checkpoint bền vững.
- Cho phép Publish chờ chính xác snapshot đã lưu mà không khóa editor.
- Bảo đảm retry, xử lý Redis pending event và dữ liệu Publish có thể đối chiếu.
- Tích hợp allocation identity và immutable learning evidence theo hợp đồng hiện hành; không mở rộng version pin/switch cũ.

**Non-Goals:**

- Chuyển đổi dữ liệu production, cutover hoặc xóa Hocuspocus/Yjs.
- Toàn bộ tính năng C2 như groups, schedules/deadlines, announcements, flashcard/class content authoring, hoặc F06 dashboard/completion formulas.
- Migrate hoặc gán version giả cho progress, quiz attempt hay assignment result lịch sử.
- Publish theo lịch, so sánh/khôi phục version, chính sách thông báo D17.
- Tạo microservice mới hoặc mở truy cập DB chéo service.

## Decisions

### 1. `roadmap-service` là chủ sở hữu bền vững của Draft và Published hiện hành

Hocuspocus giữ phiên realtime Yjs và phát các snapshot/event cần lưu qua Redis. `roadmap-service` tiêu thụ event và là nơi xác nhận dữ liệu đã ghi vào Mongo. Draft lưu riêng khỏi learner-facing content; Published hiện hành được thay bằng checkpoint đã xác nhận và có publish-event identity/diff gọn. Không lưu full Published graph history để chọn/khôi phục. `roadmapVersionId` chỉ còn trên record legacy. Hocuspocus không ghi trực tiếp Mongo của roadmap-service.

**Lựa chọn khác:** tiếp tục ghi graph legacy rồi copy khi Publish. Loại bỏ vì Draft và Published sẽ dùng chung nơi lưu, không thể chứng minh Publish lấy đúng trạng thái Draft và dễ lộ bản nháp cho learner.

### 2. Autosave coalesce một Draft; Redis là hàng đợi vận chuyển, không phải version store

Mỗi snapshot event có `roadmapId`, `checkpointId`/sequence tăng đơn điệu theo document, payload và metadata cần deduplicate. Consumer xử lý idempotent theo identity, ghi snapshot mới nhất vào Draft hiện hành, sau đó mới ACK Redis event. Việc ACK Redis xác nhận consumer đã xử lý stream item; application-level checkpoint acknowledgement chỉ được phát sau khi Mongo write thành công. Pending/failed event không bị trim. Event đã xác nhận được dọn theo retention và consumer-group safety.

Autosave debounce/coalesce theo cấu hình rõ ràng; nhiều thao tác dồn trong cửa sổ lưu chỉ cập nhật cùng Draft, không tạo version. Thời lượng debounce và retention là cấu hình vận hành cần chọn theo độ trễ/khối lượng khi triển khai, nhưng không đổi semantics của checkpoint. Không lưu mọi thao tác Yjs thành Mongo document riêng.

**Lựa chọn khác:** tạo Mongo revision cho mỗi autosave. Loại bỏ vì tăng trưởng không giới hạn và autosave không phải lịch sử Published. Checkpoint metadata cần thiết để Publish không đồng nghĩa với tạo Published version.

### 3. Publish dùng checkpoint staging bền vững và idempotent

Khi nhận Publish, service yêu cầu/chốt checkpoint hiện tại từ Hocuspocus và chờ application acknowledgement từ `roadmap-service`. Snapshot checkpoint được staging riêng, bất biến và giữ qua lúc Draft tiếp tục thay đổi. Sau khi checkpoint đã xác nhận, service atomically thay Published hiện hành và ghi publish event/diff gọn; `publishRequestId` có idempotency record để retry trả lại cùng kết quả. Khi Publish hoàn tất, staging được dọn an toàn; nếu thất bại, giữ đủ trạng thái để retry hoặc thu hồi có kiểm soát.

Không được suy ra đã lưu từ việc event đã XADD hoặc Redis XACK; cũng không được Publish snapshot gần nhất trong Mongo nếu sequence thấp hơn checkpoint yêu cầu. Timeout/lỗi trả lỗi có thể retry và không thay Published. Publish không khóa editor: event sau checkpoint cập nhật Draft tiếp theo, không sửa staging.

**Lựa chọn khác:** dừng editor trong lúc flush. Loại bỏ vì làm gián đoạn cộng tác và vẫn cần xác định durable acknowledgement. **Lựa chọn khác:** chỉ lấy Draft Mongo mới nhất. Loại bỏ vì có thể tụt checkpoint.

### 4. Allocation đọc Published hiện hành

Roadmap API cung cấp đọc Draft cho editor có quyền, lệnh Publish và đọc Published hiện hành. Allocation mới lưu `roadmapId`; mọi lớp đang dùng roadmap resolve Published hiện hành khi đọc, nên Publish cập nhật nội dung các lớp cùng dùng. Không cung cấp version picker hoặc API pin/switch trong luồng mới. Legacy allocation `roadmapVersionId` chỉ được giữ nguyên cho dữ liệu lịch sử tương thích. Allocation lưu trong class module hiện hữu của roadmap-service, không tạo service mới.

### 5. Progress và assessment evidence giữ snapshot bất biến

Khi learner học trong allocation, node progress, quiz attempt và assignment submission/result được xác thực và scope theo `allocationId`/`roadmapId` phía server, đồng thời giữ snapshot nội dung/result cần để xem lại. Client không được tự chọn allocation hoặc Published identity. Truy vấn/đếm attempts và progress phải scope theo allocation để hai lớp dùng cùng roadmap không trộn evidence. Publish không migrate, xóa hoặc sửa evidence cũ. Luồng học cũ không có allocation tiếp tục tương thích; dữ liệu lịch sử thiếu identity giữ null/legacy và không bị backfill giả.

Các routes được mở rộng theo convention hiện hữu bằng `allocationId` ở luồng class-assigned; non-class routes tiếp tục backward-compatible. Khi cung cấp allocationId, service kiểm tra learner là thành viên hiện tại của class và allocation thuộc roadmap/node/quiz/assignment yêu cầu. `roadmapVersionId` không được resolve cho evidence mới.

**Lựa chọn khác:** ghi versionId do browser gửi hoặc chỉ lưu roadmapId. Loại bỏ vì client có thể gán nhầm version và cùng roadmap có thể được giao nhiều version khác nhau ở các lớp.

### 6. Published API và ownership boundaries

API mở rộng đúng module đang sở hữu: class allocation do C, learning evidence do B, Draft/Published do A. Người học đọc Published hiện hành qua allocation đã xác thực; quyền sở hữu class và membership được kiểm tra tại service. Version-specific API cũ chỉ tồn tại khi cần để đọc record legacy có version identity thật. Không đọc Mongo cross-service và không mở rộng sang phần C2/F06 ngoài identity/scope cần thiết.

Tên route, DTO cụ thể và cách lưu schema phải theo cấu trúc hiện hữu của `roadmap-service` và `memap-frontend` khi apply. Không áp đặt `/api/v1/` hay mapper/framework mới.

### 5. Tách legacy writer khỏi Draft writer trong migration riêng

Change này xây nền Draft/version và giữ realtime Hocuspocus. Việc ngừng đường ghi graph legacy, đối chiếu dữ liệu, cutover và rollback thuộc Phase 5; không chạy thao tác trên database production trong change này. Trước cutover cần xác định dữ liệu legacy, đo backlog, xác nhận checkpoint cuối và có đường rollback theo kế hoạch migration.

## Risks / Trade-offs

- **Redis event đã nhận nhưng Mongo chưa ghi** → chỉ ACK sau write; pending event retry idempotent theo checkpoint identity.
- **Publish trùng khi client retry** → unique `publishRequestId`/idempotency record trả lại cùng publish event/current-Published result.
- **Draft bị sửa sau checkpoint** → staging checkpoint bất biến tách khỏi Draft hiện hành.
- **Checkpoint staging tồn đọng sau lỗi/đứt mạng** → trạng thái có expiry/cleanup an toàn; không xóa khi Publish còn pending; có quan sát được tuổi và trạng thái staging.
- **Redis retention xóa event cần retry** → chỉ trim acknowledged event theo consumer-group state; kiểm chứng policy trong integration test với Redis thử nghiệm.
- **Payload snapshot lớn hoặc autosave dồn** → coalesce, giới hạn/đo kích thước payload và theo dõi queue lag; không tăng số bản Draft theo số lần gõ.
- **Allocation/attempt scope thiếu hoặc bị giả mạo** → server xác thực allocation/roadmap và membership ở từng request; không tin client gửi `roadmapVersionId` hoặc allocation trái quyền.
- **Lịch sử cũ chưa có version identity** → giữ nguyên null/legacy, không migration/backfill trong change này.

## Migration Plan

1. Xây Draft/version persistence và checkpoint protocol trong môi trường phát triển/test, không ghi production.
2. Kiểm thử consumer retry, Redis pending recovery, checkpoint chính xác, Publish idempotency và đọc version.
3. Tích hợp UI editor/Publish; allocation mới tham chiếu `roadmapId` và đọc Published hiện hành; lưu learning evidence theo allocation và content/result snapshot.
4. Để legacy writer/cutover ở Phase 5. Khi được giao riêng, dừng writer theo kế hoạch, đối chiếu dữ liệu thử, kiểm tra backlog/checkpoint và chuẩn bị rollback trước khi tác động môi trường thật.

## Open Questions

Không có quyết định sản phẩm chặn change này. D17 thông báo Publish vẫn OPEN và ngoài phạm vi. Giá trị debounce/retention cụ thể được cấu hình, đo và chốt khi triển khai vận hành; chúng không thay đổi semantics đã chốt: một Draft mutable, checkpoint chỉ xác nhận sau Mongo write, Publish đúng checkpoint và thay current Published. Quy tắc D08 cũ về pin/switch version đã được supersede; chi tiết C2 khác vẫn ngoài phạm vi.
