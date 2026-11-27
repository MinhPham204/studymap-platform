# Design

## Context

Lý do làm change xem `proposal.md`. Dưới đây là hiện trạng code (đã đối chiếu ngày 2026-11-24) quyết định cách làm.

- **payment-service:**
  - `ConsumeCreditsService` → `CreditGrantDebitWorker.debit` trừ theo thứ tự grant gói → PURCHASE, trong một `@Transactional`.
  - Mỗi lần trừ ghi `CreditTransaction` (USAGE, fingerprint SHA-256), `CreditTransactionAllocationDocument` theo từng grant, cộng `creditUsed` của entitlement period và ghi outbox `credit.consumed`.
  - Idempotent theo `referenceId`; cùng `referenceId` nhưng khác fingerprint thì báo conflict.
  - `TransactionType.REFUND` đã có nhưng chưa có API dùng nó.
  - `PaymentInternalApiKeyFilter` chặn mọi đường dẫn `/api/v1/internal/**`.
- **roadmap-ai-service:**
  - `AIController` (`POST /ai`) → `AIOrchestrator` → `NodeScopeHandler` (CHAT → `NodeChatService`, GENERATE → sinh nội dung node, đồng bộ) và `RoadmapScopeHandler` (GENERATE → tạo `RoadmapGenerationJob` rồi dispatch, trả 202; QUIZ → quiz cấp lộ trình, đồng bộ).
  - `NodeAIController` có `POST /node/summary` và `GET /node/summary/{roadmapId}/{nodeId}`. **Không có cache**, mỗi lần gọi đều chạy LLM. Frontend hiện không gọi hai endpoint này, cũng không gọi ROADMAP/QUIZ.
  - Job thất bại đều đi qua `RoadmapGenerationJobService.updateJobError` (queue đầy, `N8nCallbackService.markJobFailed`, `CallbackTimeoutWatchdog`). Retry đi qua `JobRetryController` (`atomicClaimForRetry`, `retryCount`) và `JobStepController` (retry một step).
  - `KnowledgeCheckInternalController` có `@PreAuthorize("hasRole('TEACHER')")` và nhận JWT giáo viên do roadmap-service chuyển tiếp, nên **lấy được userId mà không phải đổi DTO**.
  - Service đã có Redis và RabbitMQ. Chưa có client nào gọi payment-service.
- **roadmap-service:** `KnowledgeCheckRuntimeConfig` gọi AI và ánh xạ mã HTTP sang `DraftException.Reason`. Hiện chưa có lý do riêng cho trường hợp thiếu credit (402 sẽ rơi vào `AI_UNAVAILABLE`). `PaymentRestClient` (reserve/commit/release quota ROADMAP) là mẫu để gọi payment nội bộ.
- **memap-frontend:** sinh lộ trình ở `AIGenerateRoadmapModal`/`AIGenerations`, sinh nội dung node ở `ContentEdit`, chat node ở `AIChatPanel`, knowledge check ở `features/learning/knowledge-check`. Chỉ `CreateRoadmapForm` đang xử lý 402 (dành cho quota).

## Goals / Non-Goals

**Goals:**
- Một điểm chặn credit duy nhất trong ai-service, bao trọn mọi đường dẫn gọi LLM để tạo nội dung.
- Không trừ hai lần, không chạy miễn phí khi payment lỗi, hoàn credit đúng một lần khi tác vụ thất bại.
- Hạn mức chat theo ngày rẻ, không cần đổi schema DB.

**Non-Goals:**
- Không đổi cách payment-service ưu tiên grant khi trừ, không đổi luồng mua hay cấp credit.
- Không thêm consumer cho `roadmap.generation.completed`.
- Không đưa hạn mức chat vào plan limits hay subscription.

## Decisions

### D1. Trừ trước, hoàn khi lỗi (chọn thay cho reserve/commit hoặc trừ sau khi xong)
- **Trừ sau khi xong** (ví dụ consumer cho `roadmap.generation.completed`): người dùng nhận kết quả rồi mới biết thiếu credit; hai job chạy song song có thể vượt số dư. Loại.
- **Reserve/commit/release** giống quota ROADMAP: chặt chẽ nhất nhưng phải thêm trạng thái giữ chỗ trên grant, sửa sâu `CreditGrantDebitWorker` và cách tính số dư. Quá nặng cho phạm vi này.
- **Trừ trước + hoàn bù:** dùng lại nguyên API consume đã idempotent, chỉ thêm API refund. Đánh đổi là số dư giảm tạm trong lúc job chạy. Chấp nhận được.

### D2. API refund trong payment-service
- Endpoint `POST /api/v1/internal/credits/refund`, body `{ userId, originalReferenceId, refundReferenceId, reason }`. Filter internal key hiện có đã phủ đường dẫn này.
- Trong một `@Transactional`:
  1. Tìm giao dịch USAGE theo `originalReferenceId`; kiểm tra đúng user. Không khớp thì báo lỗi chung, không tiết lộ dữ liệu.
  2. Với mỗi allocation của giao dịch: nếu grant còn hiệu lực thì cộng lại `remainingAmount` (DEPLETED → ACTIVE) và trừ lại `creditUsed` của period ACTIVE; nếu grant đã hết hạn thì bỏ qua phần đó.
  3. Ghi `CreditTransaction` loại REFUND với `amount` dương bằng số thực sự hoàn, `referenceId = refundReferenceId`, liên kết giao dịch gốc qua `description` hoặc một field mới (theo model hiện có). Cập nhật projection số dư. Ghi outbox `credit.refunded`.
- Idempotency dùng chung cơ chế unique `referenceId` và fingerprint như consume. Một giao dịch gốc chỉ được hoàn một lần, nên lần hoàn thứ hai với `refundReferenceId` khác sẽ bị từ chối.

### D3. `AiCreditGate` trong ai-service
- `PaymentCreditClient` (RestTemplate hoặc RestClient, timeout ngắn) gọi consume và refund với `X-Internal-Api-Key`. Cấu hình qua `app.payment-service.url` và `app.payment-service.internal-api-key` (biến môi trường, không ghi giá trị).
- Bảng giá `ai.credit.cost.*` gồm các khóa: `roadmap-generate`, `node-generate`, `knowledge-check`, `knowledge-check-per-item` (mặc định 0; chi phí = `knowledge-check` + số mục × `knowledge-check-per-item`), `node-summary`, `roadmap-quiz`. Nhờ vậy chọn tính theo lượt hay theo số câu chỉ là việc đổi cấu hình. Bảng này là nguồn cho cả việc trừ lẫn endpoint đọc chi phí (`GET` trong ai-service, đi qua gateway `/ai/**`).
- `FeatureType`:
  - sinh knowledge check và quiz lộ trình dùng `QUIZ`;
  - các tác vụ còn lại dùng `AI_GENERATION`.
  - Không thêm enum mới, để không đổi hợp đồng consume.
- **`referenceId`:**
  - Tác vụ đồng bộ: `ai:<op>:<uuid>`, sinh mới cho mỗi HTTP request. Nếu client gửi header `Idempotency-Key` thì dùng `ai:<op>:<userId>:<key>` để gửi lại không bị trừ hai lần.
  - Sinh lộ trình: mỗi lần chạy (lần đầu, retry job, retry step) dùng một `referenceId` riêng `ai:roadmap-generate:<uuid>`. Job lưu `creditReference` của lần chạy hiện tại; lần đầu trừ trước khi tạo job, nên thiếu credit thì không có job nào được tạo.
- **Ghi nhận phí:** collection Mongo `ai_credit_charges`, trạng thái `CHARGED → SETTLED | REFUND_PENDING → REFUNDED`. Collection này giúp hoàn đúng `referenceId` và cho scheduler thử lại các lệnh refund còn `REFUND_PENDING` (backoff, cùng `refundReferenceId = refund:<referenceId>`).
- **Map lỗi:**
  - consume trả 402 → `AI_INSUFFICIENT_CREDITS` (HTTP 402);
  - timeout, 5xx hoặc thiếu cấu hình → `AI_CREDIT_UNAVAILABLE` (HTTP 503), không gọi LLM;
  - consume trả 409 (idempotency conflict) → 409.
- **Vị trí gọi:**
  - `NodeScopeHandler` GENERATE và `RoadmapScopeHandler` QUIZ: gọi gate trong handler, bọc LLM bằng try/catch để hoàn credit khi lỗi.
  - `RoadmapScopeHandler` GENERATE: trừ trước `createJob`/dispatch. Hook hoàn credit đặt trong `updateJobError`, là điểm chung của mọi đường FAILED.
  - `NodeSummaryService`: trừ trước LLM. Nhánh "node không có nội dung" không gọi LLM nên không trừ.
  - `KnowledgeCheckInternalController`: lấy userId từ JWT; hoàn credit khi `GenerationException` xảy ra.

### D4. Hạn mức chat bằng Redis
- **Khóa:** `ai:chat:quota:{userId}:{yyyyMMdd}` (ngày theo `Asia/Ho_Chi_Minh`), TTL 48 giờ.
- **Luồng trong `NodeChatService.chat`** (sau khi đã kiểm tra quyền và phiên chat, trước khi gọi LLM):
  1. `INCR`; nếu kết quả lớn hơn hạn mức thì `DECR` rồi trả 429 `AI_CHAT_DAILY_LIMIT`.
  2. Nhánh "Node chưa có nội dung" không gọi LLM nên không tính lượt.
  3. Mọi exception sau bước giữ lượt đều `DECR` trong `finally`/catch.
- **Hạn mức:** cấu hình `ai.chat.daily-limit.student` và `ai.chat.daily-limit.teacher`, chọn theo role trong JWT. Người có cả hai role dùng hạn mức lớn hơn.
- **Phản hồi:** trả `{limit, remaining, resetAt}` trong `AIResponse` (field bổ sung, frontend cũ bỏ qua được) và qua endpoint `GET` quota riêng.
- **Redis lỗi:** vẫn cho hỏi và log cảnh báo (theo spec). Không dùng Mongo để đếm thay, vì gây thêm ghi cho mỗi câu hỏi.

### D5. roadmap-service và frontend
- `KnowledgeCheckRuntimeConfig` ánh xạ 402 → `Reason.INSUFFICIENT_CREDITS`. `KnowledgeCheckController` trả 402 cùng mã lỗi riêng, draft cũ giữ nguyên.
- Frontend:
  - thêm helper đọc bảng giá và helper nhận diện 402/429;
  - hiển thị chi phí trong modal sinh lộ trình, `ContentEdit` và `CreationDialog`;
  - 402 → thông báo kèm link trang mua credit, giữ nguyên input;
  - `AIChatPanel` hiển thị lượt còn lại và khóa ô nhập khi nhận 429.

### D6. Bổ sung sau review (2026-11-27)
- **payment-service không bật tự tạo index**, nên index khai báo trên entity không tồn tại. `PaymentUniqueIndexInitializer` tạo unique index `reference_id` (partial: dòng `is_active` loại USAGE/REFUND, vì dòng EXPIRATION cũ có thể trùng reference) và unique sparse `refund_of_transaction_id`. Worker hoàn kiểm lại "đã hoàn chưa" **bên trong transaction**.
- Lệnh hoàn chỉ coi là xong khi payment trả 404 mã 7004 hoặc 409 mã 7002.
- `StaleCreditChargeSweeper` hoàn các bản ghi `CHARGING`/`CHARGED` quá `ai.credit.stale-after-minutes` (tối thiểu 5); với sinh lộ trình thì dựa vào trạng thái job.
- Retry job và retry step phải giành job bằng cập nhật nguyên tử `FAILED → PROCESSING` trước khi trừ credit.
- `docker-compose.yml` truyền `PAYMENT_REST_URL` và `INTERNAL_API_KEY` cho `roadmap-ai-service`.

## Risks / Trade-offs

- [Số dư giảm tạm trong lúc job chạy] → Hiển thị trạng thái job như hiện tại; credit được hoàn khi job FAILED.
- [Hoàn credit lỗi khi payment ngừng] → `REFUND_PENDING` cùng scheduler retry idempotent; log có `referenceId` để đối soát.
- [Grant hết hạn giữa lúc trừ và lúc hoàn] → Phần đó không hoàn. Spec và lịch sử credit ghi rõ số đã hoàn.
- [roadmap-service loại kết quả AI sau khi ai-service đã coi là thành công (`matchesCounts`, `SOURCE_CHANGED`)] → Không hoàn, vì ai-service đã giao kết quả. Giảm rủi ro bằng cách để ai-service kiểm tra số lượng mục trước khi trả (theo `limit-ai-generation-counts`). Ghi lại để reviewer A/B quyết định có cần hoàn trong trường hợp này không.
- [Hết quota ROADMAP sau khi đã sinh] → Không hoàn (theo spec). Frontend nên kiểm tra quota trước khi sinh nếu API sẵn có. Đây là cải thiện, không bắt buộc trong change này.
- [Đếm chat bằng INCR rồi DECR có thể lệch một lượt khi pod chết giữa chừng] → Chấp nhận được; TTL tự dọn.
- [Endpoint tóm tắt dạng `GET` nhưng có trừ phí] → Endpoint này chưa có màn hình gọi. Giữ nguyên đường dẫn và ghi chú trong tài liệu API. Cache tóm tắt nằm ngoài phạm vi.

## Migration Plan

1. Deploy payment-service có API refund trước. Endpoint mới không ảnh hưởng caller cũ.
2. Deploy ai-service với `ai.credit.enabled` (mặc định `true` ở môi trường thử) và các biến payment. Rollback: đặt `ai.credit.enabled=false` và `ai.chat.daily-limit.enabled=false` để quay về hành vi cũ mà không phải đổi code.
3. Deploy roadmap-service (thêm ánh xạ 402), rồi frontend.
4. Không migrate dữ liệu. Job tạo trước change không có `creditReference`: coi là chưa trừ và không hoàn khi FAILED.
5. Chỉ chạy trên stack local hoặc môi trường thử; không chạy seed vào DB thật.

## Open Questions

- Giá trị cụ thể của `ai.credit.cost.*` và `ai.chat.daily-limit.*`, và knowledge check có tính theo số câu hay không. Đây là quyết định của chủ dự án; chỉ đổi cấu hình, không đổi spec hay task.
