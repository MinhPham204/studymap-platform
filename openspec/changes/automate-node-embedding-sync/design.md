# Design

## Context

Xem `proposal.md` về mục tiêu và phạm vi. Đây là kế hoạch, chưa phải hành vi đã triển khai.

- `RoadMapRevisionWriterImpl.save/saveAll` thực hiện CAS theo `sourceRevision`; insert bắt đầu 0, legacy null tăng thành 1. `saveAll` hiện có ngữ nghĩa từng document, không phải transaction toàn batch.
- Hocuspocus `onStoreDocument` phát full snapshot `DOCUMENT_UPDATED` vào Redis. `RoadmapDocumentSyncService.applySnapshot` lọc Redis numeric stream ID trước khi cập nhật Mongo và tăng revision. Không thay quyền sở hữu nguồn hoặc tháo writer realtime trong change này.
- Chat-source của roadmap trả `current-r<sourceRevision>:<SHA256 raw HTML>` và plain text đã loại active HTML/decode entity. Revision là theo cả roadmap; di chuyển node hoặc đổi metadata cũng có thể tăng revision.
- `NodeChatRagFactory` lọc roadmapId/nodeId/sourceRevision, kiểm tra chunk là đoạn trong plain text nguồn và fallback API. Ingestion hiện chunk raw HTML, thiếu revision, xóa vector trước provider. Queue ingest hiện khai báo không có DLX arguments; không sửa trực tiếp declaration khiến RabbitMQ báo PRECONDITION_FAILED.
- `NodeScopeHandler` hiện phát ingest ngay khi GENERATE trả nội dung, trước khi editor lưu. Trigger này phải được thay bằng tác vụ sau lưu để không đưa nội dung chưa lưu vào nguồn CURRENT.
- Main specs đang rỗng. Change chat nguồn là dependency tích hợp, không tự sửa tasks/spec của change khác. Owner B; A/A1 cung cấp writer/projection, A review B và C review quyền. Xem `docs/codex/CONTRACTS.md` CT-01 và `docs/codex/NODE_CHAT_RAG.md`.

## Goals / Non-Goals

**Goals:** eventual consistency có thể phục hồi, không mất tác vụ sau commit nguồn; vector chỉ đủ điều kiện phục vụ đúng nguồn CURRENT, không cần embedding lại khi văn bản không đổi.

**Non-Goals:** đồng bộ tức thời/transaction phân tán Mongo-Postgres-OpenAI; huấn luyện model; tự bổ sung kiến thức web; thay prompt; schema Published/class/allocation; UI trạng thái mới. Không bảo đảm exactly-once provider billing khi provider đã nhận request nhưng kết nối bị ngắt trước response.

## Decisions

### 1. Phát thay đổi từ điểm commit nguồn, bằng Mongo outbox

Thêm collection outbox do roadmap-service sở hữu. Mỗi mutation CURRENT hợp lệ ghi post-image roadmap/tombstone và outbox trong cùng Mongo transaction; rollback không tạo tác vụ. Bọc cả repository save/insert/saveAll từng phần tử, soft-delete roadmap và cập nhật trực tiếp của realtime consumer. Các transaction B1 đang tồn tại được join, không mở transaction độc lập làm mất tính nguyên tử. Kiểm tra mọi `MongoTemplate` write nguồn; Redis event cũ bị loại không tạo outbox.

Outbox là pointer nhỏ: `eventId`, `schemaVersion=2`, `sourceKind=CURRENT`, `roadmapId`, `roadmapRevision` dạng số server cấp, `operation=RECONCILE`, timestamp server, trạng thái gửi. Không nhận revision/body/timestamp tin cậy từ browser. Ghi mọi revision nguồn để cả node không đổi cũng được cập nhật metadata đúng chuẩn chat; gộp các pointer theo roadmap ở dispatcher/worker.

Dispatcher có lease, publisher confirm và mandatory return; chỉ đánh dấu sent khi broker xác nhận đã route. Crash sau publish trước mark-sent gây duplicate được chấp nhận. Broker lỗi không làm mất lần lưu đã commit. Nguồn không commit được nếu không ghi được outbox. Replica set/transaction là prerequisite, không fallback sang dual-write thiếu nguyên tử.

Chọn outbox thay việc gọi RabbitMQ trong request hoặc chỉ `afterCommit`: hai cách sau có khoảng trống mất sự kiện khi tiến trình chết. Không đọc Mongo roadmap trực tiếp từ AI và không đặt trigger nghiệp vụ trong frontend/Hocuspocus.

### 2. Tái sử dụng RabbitMQ với hợp đồng v2 an toàn

Giữ exchange `ai.events.exchange`; dùng routing key `ingest.node.v2`, queue durable `ai.ingest.node.v2.queue` và retry/DLQ riêng v2 để không đổi arguments queue cũ. Đây là thêm topology trên broker hiện có, không service/broker mới. JSON versioned, type mapping allowlist; không chấp nhận tùy ý Java type header hay nội dung node legacy làm nguồn authoritative.

Worker reconcile theo roadmap, coalescing có cửa sổ cấu hình và giới hạn chờ tối đa để không starvation khi liên tục chỉnh sửa. Khóa/lease theo roadmap cùng fencing token ngăn nhiều worker chuyển head đè nhau. Event cũ/trùng được ACK khi revision đã xử lý hoặc đã có tác vụ durable cho nguồn mới hơn; không chỉ ACK trước khi ghi nhận công việc. Thay đổi đến trong lúc worker chạy phải có lượt reconcile kế tiếp.

Lỗi mạng/provider 429/5xx retry hữu hạn, tôn trọng Retry-After; lỗi auth/schema/unsupported event không lặp vô hạn, đưa DLQ với mã lỗi an toàn. Retry, backoff, debounce, concurrency và giới hạn chi phí là cấu hình kỹ thuật có default được test, không phải quyết định nghiệp vụ Dxx. DLQ replay dùng eventId/revision và cơ chế chống trùng hiện hữu. Không log text, key hoặc token.

### 3. Snapshot nội bộ tin cậy, đồng nhất nguồn chat

Bổ sung API đề xuất `GET /road-map/internal/embedding-sources/{roadmapId}` chỉ dành service identity với quyền `embedding-source:read`; credential riêng trong env/secret config, không dùng teacher JWT hết hạn trong queue. Caller bị giới hạn service và nguồn CURRENT; không cho browser gọi API này, không dựa solely vào mạng nội bộ.

Response ACTIVE chứa `roadmapId`, numeric `roadmapRevision`, danh sách node đầy đủ và cho từng node: nodeId, canonical sourceRevision, plainText, rawContentHash. Response DELETED là tombstone server có revision tăng đơn điệu; giữ tombstone đến khi xử lý/retention an toàn. 401/403, timeout, schema sai hoặc 404 không rõ nguyên nhân là lỗi, không phải lệnh xóa. Node thiếu trong snapshot ACTIVE đầy đủ được coi là đã xóa ở revision đó.

Tách projection pure dùng chung trong roadmap-service để API chat-source và API nội bộ dùng đúng cùng sanitizer/hash/revision; không sao chép regex hay tự đoán hash ở AI. Snapshot phải nhất quán trong một lần đọc roadmap. Worker có thể đọc revision mới hơn event và reconcile bản mới nhất; nếu snapshot thấp hơn watermark đã biết thì retry, không hạ state. Không tăng sourceRevision chỉ vì ingest, không thay public API chat-source.

### 4. Phân biệt revision nguồn với dấu vân tay embedding

`sourceRevision` trong metadata vector giữ nguyên chính xác chuỗi mà chat-source trả. Numeric roadmapRevision dùng ordering; SHA-256 plainText cộng embedding model/dimensions/splitterVersion làm `embeddingFingerprint`, không dùng thay canonical revision.

- Plain text mới và không rỗng: chia đoạn từ chính plainText, tạo embedding ngoài DB transaction.
- Plain text/model/splitter không đổi nhưng canonical revision đổi: tái sử dụng embedding và cập nhật metadata của các chunk trong generation mới/head, không gọi OpenAI. Áp dụng cho mọi node không đổi trên roadmap, kể cả khi node khác đổi hoặc chỉ kéo thả/style.
- HTML đổi nhưng plain text giữ nguyên: vẫn cập nhật canonical revision/hash, không embedding lại.
- Node mới rỗng hoặc non-learning node rỗng: ghi trạng thái EMPTY, không gọi provider. Node có text ở bất kỳ nodeType hiện hành vẫn theo cùng quy tắc; không tự sửa loại node.

Không chọn cách bỏ sourceRevision khỏi bộ lọc RAG. Không đổi revision hiện hành sang hash-only vì sẽ phá hợp đồng chat/memory/B1 trong change khác.

### 5. Staging, chuyển head và xóa theo phạm vi CURRENT

Trong DB AI, thêm manifest/state theo `(sourceKind,roadmapId,nodeId)` với generationId, revision, fingerprint, state, retry info an toàn và watermark roadmap/tombstone. Các bảng/metadata mới do roadmap-ai-service sở hữu; giữ bảng chat/memory nguyên vẹn.

Chuẩn bị generation bằng `EmbeddingModel` hiện cấu hình; chỉ insert/update vector bằng adapter local pgvector khi embeddings đã đủ. Không dùng `vectorStore.add` như thao tác staging mù có thể insert nửa bộ, và không delete-before-embed. Stage/head có fencing token, generationId và điều kiện trạng thái; một PostgreSQL transaction chuyển bộ hoàn chỉnh thành active, cập nhật manifest, loại generation cũ khỏi index live. Snapshot generation cũ có thể giữ riêng theo retention, không để retriever mặc định đọc chúng.

Trước chuyển head, đọc lại revision nguồn và CAS theo watermark/lease; nếu nguồn đổi thì bỏ candidate khỏi live, lên lịch bản mới. Đây không phải atomic commit xuyên hai DB: nguồn vẫn có thể đổi ngay sau lần recheck. CHAT phải tiếp tục lấy nguồn hiện hành, lọc canonical revision và kiểm tra lại quyền/revision trước trả lời như hiện tại; khoảng trễ dùng fallback, không phục vụ bản cũ chỉ vì manifest ghi READY.

Xóa nội dung/node/soft-delete roadmap tạo tombstone thế hệ mới không cần provider, loại vector CURRENT tương ứng khỏi live trong SQL transaction và lưu watermark. Tác vụ cũ không được tái kích hoạt thế hệ trước tombstone. Nếu node được tạo lại hợp lệ ở revision mới hơn, worker ingest lại. Không xóa chat history, note, quiz, Published embeddings hoặc dữ liệu nguồn; không suy đoán Published từ scope PUBLIC. Legacy rows chỉ được phân loại CURRENT sau khi đối chiếu nguồn, không bulk-delete row chưa rõ nguồn.

### 6. Vận hành, tương thích và kiểm chứng

Không thêm UI/status API công khai trong change này. Manifest, queue/DLQ metrics và log mã lỗi/ID phục vụ vận hành; chat vẫn trả lỗi/fallback hiện hành. Không tự crawl URL được gắn trong node.

Giữ capability disabled bằng feature flag trong rollout; không phát embedding cho dữ liệu đang dùng thật chỉ vì bật code. Existing legacy publisher/listener phải được ngừng có kiểm soát trước khi bật v2 live; chúng có SQL delete theo roadmap/node và không được chạy song song phá generation mới. Payload legacy không có revision phải resolve lại nguồn hoặc quarantine, không ghi raw body vào index v2.

## Risks / Trade-offs

- Revision chung gây cập nhật metadata nhiều node -> gộp snapshot và tái sử dụng embedding; không tăng phí provider theo số lần kéo thả.
- Transaction nguồn thay đổi latency/lỗi baseline -> test insert/CAS/saveAll từng phần tử, transaction lồng của B1 và realtime redelivery; không mở rộng thành transaction toàn batch.
- Provider nhận request nhưng response mất -> có thể tốn phí retry; fingerprint/ledger giảm duplicate, không hứa exactly-once billing.
- Staging tăng dung lượng -> retention generation lỗi/cũ có kiểm soát, không cleanup Published hoặc memory.
- Không có transaction phân tán -> giữ RAG source validation/fallback; state READY luôn kèm revision cụ thể, không đại diện mọi revision tương lai.
- Service source credential lộ -> quyền đọc tối thiểu, không public route qua gateway, không trả quiz/đáp án/note, rotate bằng cấu hình.

## Migration Plan

1. Tạo schema AI state/staging và index outbox theo migration/cấu hình hiện có của từng service; chạy trên DB thử xác định rõ, snapshot/backup trước thay đổi môi trường có dữ liệu. Chưa chạy trong proposal.
2. Deploy projection/API nội bộ và consumer v2 disabled. Contract tests chứng minh plainText/revision giống chat-source. Tạo topology v2, không recreate queue cũ.
3. Deploy transactional outbox cho mọi writer với dispatcher disabled để bắt thay đổi trong rollout. Tạm dừng/drain legacy producer/consumer và kiểm kê backlog, không tự purge message.
4. Bật worker/dispatcher v2 trên local/test; chạy mẫu có sửa liên tục, nguồn rỗng, xóa, provider lỗi, restart. Backfill/reconcile dữ liệu sẵn có là thao tác riêng có phạm vi và xác nhận provider/chi phí; không tự gửi toàn bộ DB.
5. Legacy vector thiếu revision/HTML không được gắn nhãn READY bằng cách điền metadata giả; reproject/re-embed cần thiết qua nguồn chuẩn. Giữ fallback cho node chưa reconcile.
6. Rollback: tắt publisher/consumer v2, giữ outbox để resume, không hạ revision, không re-enable consumer legacy có delete-before-embed; CHAT dùng fallback. Giữ DB nguồn/history và generation phục hồi. Mở lại v2 phải kiểm tra tombstone/watermark trước replay.
