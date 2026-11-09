# Proposal

> **TRẠNG THÁI: TẠM DỪNG từ 05/11/2026 — 8/20 task xong (1.1–1.3, 2.1–2.3, 3.1, 3.2). Không archive; không bật cờ hay backfill.**
>
> **Lý do:** mục tiêu "hỏi chatbot ngay sau khi tạo/sửa node" đã đạt theo cách khác: chat từng node lấy nội dung mới nhất qua API `chat-source` của roadmap-service và đưa toàn văn node (≤12000 ký tự, cấu hình được) vào prompt, nên **không cần vector**. Đã kiểm với `ai.vector_store` = 0 dòng: 24 câu hỏi đáp trên node demo và một roadmap thử chưa từng nạp đều trả lời được (xem change `improve-node-chat-answer-quality`, `evaluation.md`).
>
> **Đang tồn tại trong mã, mặc định tắt/đóng:**
> - Ghi outbox cùng transaction nguồn: `app.embedding-sync.enabled` (mặc định `false`, writer gọi thẳng thao tác như cũ).
> - Dispatcher và cấu hình RabbitMQ: `app.embedding-sync.dispatcher-enabled`.
> - Phục hồi Redis pending, topology v2 và worker phía AI: `app.embedding-sync.enabled`.
> - Endpoint snapshot nội bộ `/internal/embedding-sources/**` luôn được đăng ký nhưng **đóng khi chưa cấu hình** (decoder ném lỗi, cần scope `embedding-source:read`).
>
> **Không rollback:** task 1.1 (`NodeSourceProjection`) đang được `chat-source` dùng thật; các task 2.x thuộc `[A/A1]` và sửa writer của A, phần lớn đã nằm trong commit. Task 3.2 (coordinator, listener, config phía AI) **chưa commit** và chưa kiểm đầu-cuối; nên tách commit riêng thuộc change này, không gộp vào change chat.
>
> **Chưa làm:** 3.3, 4.1–4.5, 5.1–5.3, 6.1–6.3. Task 5.1 (bỏ nạp vector thừa mỗi khi AI sinh nội dung node, hiện vẫn tốn embedding vô ích và ghi vector không được dùng) nên tách thành việc dọn dẹp riêng vì giảm chi phí ngay.
>
> **Làm tiếp khi:** node thường dài hơn 12000 ký tự, cần chat toàn roadmap hoặc tài liệu đính kèm, hoặc cần truy xuất theo ngữ nghĩa; và owner B quyết định. Khi làm tiếp phải xem lại phạm vi theo nhu cầu thật, chạy test cô lập với provider stub, và xin phép riêng trước khi gọi provider/ghi dữ liệu thật.

## Why

Node tạo/sửa qua editor hoặc API chưa có luồng cập nhật embedding đáng tin cậy; backfill phải chạy tay. Ingestion legacy ghi HTML, thiếu `sourceRevision` và xóa vector cũ trước khi gọi provider, nên không đáp ứng bộ lọc nguồn hiện hành của Node CHAT và có thể mất index khi provider lỗi.

## What Changes

- Tự động ghi nhận nhu cầu đồng bộ sau khi roadmap/node được lưu thành công; bao phủ tạo node có nội dung, sửa/xóa nội dung, xóa node và soft-delete roadmap, qua API và consumer realtime hiện hữu.
- Outbox trong roadmap-service và publisher confirm tới RabbitMQ hiện có; AI consumer reconcile nguồn CURRENT mới nhất qua API nội bộ được xác thực, không đọc chéo DB.
- Gộp tác vụ, chống trùng và sự kiện sai thứ tự; chỉ embedding khi plain text thay đổi. Đồng bộ metadata revision khi chỉ revision chung thay đổi, không gọi provider cho di chuyển/style.
- Dùng cùng plain text và canonical `sourceRevision` với chat-source; chuyển bộ vector mới nguyên tử sau khi embedding thành công, giữ bộ cũ để khôi phục nhưng không cho CHAT dùng sai revision.
- Xử lý node rỗng/xóa bằng tombstone; retry có giới hạn, DLQ và khả năng replay/reconcile có kiểm soát. Giữ API fallback và quyền đọc hiện tại của CHAT trong lúc chờ/lỗi.
- Chuyển trigger AI GENERATE sang sau khi nội dung thực sự được lưu; không index nội dung mới chỉ tồn tại trong kết quả generate chưa được người dùng lưu.

## Capabilities

### New Capabilities

- `node-embedding-synchronization`: vòng đời tự động của embedding cho node CURRENT, gồm sự kiện lưu nguồn, nguồn tin cậy/revision, cập nhật/xóa nguyên tử và phục hồi lỗi.

### Modified Capabilities

Không có main spec hiện hữu (`openspec list --specs` đang rỗng). Kế thừa hành vi chat-source/revision/fallback của change `fix-node-chat-source-and-conversational-rag`, không thay chính sách trả lời của nó.

## Impact

- Owner chính B, hỗ trợ B1/F02; A/A1 chịu trách nhiệm tích hợp writer và projection nguồn; A review B, C review tác động quyền. Chưa ghi nhận review thực tế. Cấu hình môi trường thuộc P0-C2; không suy đoán người dùng đang giữ vai trò nào.
- Repo tác động dự kiến: `roadmap-service`, `roadmap-ai-service`, repo tổng (Compose/runbook), `docs` (CONTRACTS/NODE_CHAT_RAG/verification). Không tạo microservice mới. Hocuspocus tiếp tục phát Redis stream như hiện tại; frontend không bắt buộc thay đổi, màn trạng thái đồng bộ ngoài phạm vi đợt này.
- Hợp đồng mới: sự kiện versioned về thay đổi nguồn CURRENT và API snapshot nội bộ chỉ dành cho ingest; cần ghép với CT-01 và chuẩn revision hiện hành. Tái sử dụng RabbitMQ, pgvector và consumer ingest; không tự thay queue arguments trên queue đang tồn tại.
- Phụ thuộc: writer `sourceRevision`/Redis stream ordering, Mongo transaction/replica set, change chat source nêu trên, OpenAI embedding hiện cấu hình. Artifact `done` không phải bằng chứng các phụ thuộc đã deploy hoặc E2E đạt.
- Ngoài phạm vi: crawl web/tự thêm kiến thức ngoài node, file/PDF/video ingestion, đổi prompt CHAT, sinh/chấm quiz, Published/class/allocation/result/completion, migration dữ liệu thật hoặc backfill/provider thật trong bước proposal. Không tự giải quyết D01/D04/D08/D15 còn OPEN; D09 Published vẫn bất biến, không bị CURRENT reindex xóa dữ liệu.
- Chỉ tạo planning artifacts trong phiên này. Không sửa code, DB, RabbitMQ hay gọi provider; triển khai cần người dùng yêu cầu apply riêng.
