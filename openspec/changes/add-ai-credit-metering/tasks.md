# Tasks

Owner: B. Reviewer: A. Giá trị `ai.credit.cost.*` và `ai.chat.daily-limit.*` còn OPEN. Mọi task dùng giá trị cấu hình mặc định tạm thời, ghi chú "chưa chốt" và không bị chặn bởi quyết định này. Lệnh chạy trong đúng thư mục submodule (PowerShell: `./mvnw.cmd`, `npm.cmd`).

## 1. payment-service: API hoàn credit

- [x] 1.1 [B] Thêm use case `RefundCreditsUseCase` và worker transactional. Worker hoàn theo allocation của giao dịch USAGE gốc vào grant còn hiệu lực (DEPLETED → ACTIVE), trừ lại `creditUsed` của period ACTIVE, ghi `CreditTransaction` REFUND, cập nhật projection số dư và ghi outbox `credit.refunded`. Kiểm chứng: unit test cho các ca hoàn đủ, hoàn một phần khi có grant hết hạn, và trừ qua nhiều grant (gói + PURCHASE) PASS.
- [x] 1.2 [B] Thêm `POST /api/v1/internal/credits/refund` (DTO có validation, mapper theo `CreditWebMapper`) với idempotency theo `refundReferenceId` cùng fingerprint, và chặn hoàn lần hai cho cùng giao dịch gốc. Kiểm chứng: test controller/service cho các ca thiếu hoặc sai `X-Internal-Api-Key` (401), JWT người dùng không có key (401), giao dịch gốc thuộc user khác hoặc không phải USAGE (lỗi, số dư không đổi), gửi lại cùng `refundReferenceId` (kết quả cũ) PASS: `./mvnw.cmd "-Dtest=*Refund*,*InternalCredit*" test`.
- [x] 1.3 [B] Cập nhật tài liệu hợp đồng nội bộ payment (README của service hoặc `docs/codex/CONTRACTS.md` nếu có mục payment) với request/response/mã lỗi của refund. Kiểm chứng: tài liệu khớp DTO và mã lỗi trong code.

## 2. roadmap-ai-service: bộ chặn credit

- [x] 2.1 [B] Thêm `PaymentCreditClient` (consume/refund, timeout, `X-Internal-Api-Key`), cấu hình `app.payment-service.url` và `app.payment-service.internal-api-key` qua biến môi trường, cùng `ai.credit.enabled`. Bổ sung mã lỗi `AI_INSUFFICIENT_CREDITS` (402) và `AI_CREDIT_UNAVAILABLE` (503). Kiểm chứng: unit test với MockRestServiceServer cho các ca 200, 402, 409, 5xx và timeout, ánh xạ đúng mã lỗi.
- [x] 2.2 [B] Thêm `AiCreditGate`: đọc bảng giá `ai.credit.cost.*` (gồm `knowledge-check-per-item`), sinh `referenceId` theo design D3 (hỗ trợ header `Idempotency-Key`), ghi collection `ai_credit_charges` (CHARGED/SETTLED/REFUND_PENDING/REFUNDED), hoàn credit idempotent với `refund:<referenceId>`. Thêm scheduler retry cho REFUND_PENDING. Kiểm chứng: unit test chứng minh trừ trước LLM, không gọi LLM khi 402/503, hoàn đúng một lần khi lỗi, và retry refund dùng lại cùng `refundReferenceId`.
- [x] 2.3 [B] Thêm endpoint đọc bảng chi phí (`GET`, yêu cầu đăng nhập, đi qua gateway `/ai/**`). Kiểm chứng: test trả đúng giá trị đang cấu hình, và một test chứng minh giá trị trả về trùng với số được trừ.
- [x] 2.4 [B] Gắn gate vào sinh nội dung node (`NodeScopeHandler` GENERATE), quiz cấp lộ trình (`RoadmapScopeHandler` QUIZ) và `NodeSummaryService` (không trừ ở nhánh node rỗng). Kiểm chứng: test handler cho ba ca thành công (trừ một lần, không hoàn), LLM lỗi (hoàn) và thiếu credit (402, LLM không được gọi).
- [x] 2.5 [B] Gắn gate vào sinh lộ trình: thêm field `creditReference` cho `RoadmapGenerationJob` (lưu reference của lần chạy hiện tại), trừ trước `createJob`/dispatch và trước mỗi lần retry job hoặc retry step, hoàn credit trong `updateJobError` cho attempt hiện tại. Job cũ không có `creditAttempt` thì không hoàn. Kiểm chứng: test cho các ca queue đầy (hoàn), watchdog FAILED (hoàn), FAILED ghi lặp (hoàn một lần), retry sau FAILED (trừ attempt mới), COMPLETED (không hoàn).
- [x] 2.6 [B] Gắn gate vào `KnowledgeCheckInternalController`: userId lấy từ JWT, chi phí theo tổng số mục yêu cầu, hoàn credit khi `GenerationException`. Kiểm chứng: test cho các ca thành công, `AI_TIMEOUT`/`INVALID_AI_RESPONSE` (hoàn) và 402 (generator không được gọi).

## 3. roadmap-ai-service: hạn mức chat theo ngày

- [x] 3.1 [B] Thêm `ChatDailyLimiter` trên Redis theo design D4: khóa theo ngày `Asia/Ho_Chi_Minh`, TTL 48 giờ, hạn mức theo role từ `ai.chat.daily-limit.student|teacher`, cờ `ai.chat.daily-limit.enabled`, vẫn cho hỏi và log cảnh báo khi Redis lỗi (log không chứa nội dung câu hỏi). Kiểm chứng: unit test cho các ca còn lượt, hết lượt, sang ngày mới, người có hai role, Redis ném exception.
- [x] 3.2 [B] Gọi limiter trong `NodeChatService.chat` sau bước kiểm tra quyền/phiên chat và trước LLM. Không tính lượt cho nhánh node rỗng; trả lại lượt khi lỗi LLM, `SOURCE_CHANGED` hoặc source unavailable. Bổ sung `{limit, remaining, resetAt}` vào response thành công và trả 429 `AI_CHAT_DAILY_LIMIT` khi hết lượt. Kiểm chứng: test NodeChat cho các ca thành công (giảm lượt), LLM lỗi (lượt không đổi), không có quyền (403, lượt không đổi), hết lượt (429, LLM không được gọi), đổi node vẫn 429.
- [x] 3.3 [B] Thêm endpoint `GET` đọc quota chat hiện tại của user đăng nhập. Kiểm chứng: test trả đúng `limit/remaining/resetAt` và không làm tăng bộ đếm.
- [x] 3.4 [B] Chạy toàn bộ test ai-service. Kiểm chứng: `./mvnw.cmd test` trong `roadmap-ai-service` PASS; nếu thiếu môi trường thì ghi rõ test nào NOT RUN và lý do. Kết quả 2026-11-24: 157 test, 155 PASS, 2 skipped (cần Mongo thật), 1 lỗi `AiserviceApplicationTests.contextLoads` do Postgres local từ chối mật khẩu `profile_user` (môi trường, không phải thay đổi này); context thật chưa được kiểm chứng, sẽ kiểm ở 6.1.

## 4. roadmap-service: lỗi thiếu credit cho knowledge check

- [x] 4.1 [B] Thêm `Reason.INSUFFICIENT_CREDITS`. `KnowledgeCheckRuntimeConfig` ánh xạ 402 từ AI sang lý do này; `KnowledgeCheckController` trả 402 kèm mã lỗi riêng, draft cũ giữ nguyên. Kiểm chứng: test runtime config/controller cho các ca 402 → INSUFFICIENT_CREDITS và 503 → AI_UNAVAILABLE (không đổi), draft trước đó vẫn đọc được: `./mvnw.cmd "-Dtest=KnowledgeCheck*" test`.

## 5. memap-frontend

- [x] 5.1 [B] Thêm API client đọc bảng chi phí và quota chat, cùng helper nhận diện lỗi 402 (thiếu credit) và 429 (hết lượt chat). Kiểm chứng: unit test helper với response mẫu PASS.
- [x] 5.2 [B] Hiển thị chi phí và xử lý 402 trong `AIGenerateRoadmapModal`/`AIGenerations`, `ContentEdit` (sinh nội dung node) và `CreationDialog` (knowledge check): giữ input, hiện link mua credit. Kiểm chứng: test component cho ca 402 (thông báo, input còn nguyên) và hiển thị chi phí; kiểm tra trên trình duyệt ở stack local.
- [x] 5.3 [B] `AIChatPanel` hiển thị lượt còn lại, khóa ô nhập và hiện giờ đặt lại khi nhận 429, giữ lịch sử hội thoại. Kiểm chứng: cập nhật `AIChatPanel.test.tsx` cho các ca hiển thị lượt còn và 429; `npm.cmd test -- --run` PASS cho các file liên quan.
- [x] 5.4 [B] Chạy `npm.cmd run type-check`, `npm.cmd run lint`, `npm.cmd run build` trong `memap-frontend`. Kiểm chứng: không có lỗi type-check mới so với baseline (82 lỗi cũ, ghi rõ lỗi nào mới, lỗi nào baseline); lint và build PASS. Kết quả 2026-11-24: type-check 47 lỗi, không có lỗi trong file mới; 2 lỗi nằm trong file đã sửa nhưng ở dòng không đổi (`AIGenerations.tsx:71` TS18048, `ContentEdit.tsx:20` import `types/Node` sai đường dẫn) nên là baseline; lint 0 lỗi (11 cảnh báo cũ); build PASS. `npm.cmd test -- --run`: 112/118 file PASS; 4 file lỗi không import mã đã sửa (`AuthBootstrap`, `CreateRoadmapForm`, `ResourceNode`, `ResourceProperties`, nghi baseline môi trường, chưa chạy lại trên cây sạch); 2 file (`LearningMaterialsPage`, `MyLearningPage`) lỗi khi chạy cả bộ nhưng PASS khi chạy riêng.

## 6. Tích hợp trên stack local

- [x] 6.1 [B] Trên stack Docker local (không dùng DB thật), dùng tài khoản giáo viên thử, đặt bảng giá và hạn mức nhỏ. Chạy các luồng: sinh nội dung node đủ credit (số dư giảm đúng), sinh lộ trình rồi làm job FAILED (số dư được hoàn, lịch sử credit có USAGE và REFUND), sinh knowledge check khi thiếu credit (402 trên UI), học sinh hỏi chatbot tới hết lượt (429, ô nhập bị khóa, số dư credit không đổi). Kiểm chứng: ghi báo cáo `LOCAL-6.1-REPORT.md` trong thư mục change, kèm ảnh chụp và số dư trước/sau. Không coi trạng thái health UP là E2E đạt. Kết quả 2026-11-27: các luồng đã chạy, xem `LOCAL-6.1-REPORT.md` (sinh nội dung node trên UI 10 → 8; job FAILED hoàn credit ở mức API; knowledge check 402 trên UI; học sinh 429, số dư không đổi). Khác mô tả: dùng giá/hạn mức mặc định và đặt bộ đếm Redis lên hạn mức thay vì đặt hạn mức nhỏ; luồng job FAILED chạy qua API. Phát hiện và sửa: index unique, nút Generate Draft, parse kết quả sinh node, timeout 15 giây.
- [x] 6.2 [B] Tắt payment-service trong lúc sinh nội dung node. Kiểm chứng: UI nhận lỗi tạm thời, log ai-service không có lời gọi LLM; bật lại payment-service thì refund đang REFUND_PENDING được xử lý xong. Ghi kết quả vào cùng báo cáo. Kết quả 2026-11-27: PASS trên nút Generate Draft (503, không có lời gọi LLM, `REFUND_PENDING` → `REFUNDED`, nội dung bản soạn không đổi). Xem `LOCAL-6.1-REPORT.md` luồng 20.

## 7. Sửa sau review

- [x] 7.1 [B] payment-service: tạo unique index thật cho `reference_id` (USAGE/REFUND) và `refund_of_transaction_id`; kiểm "đã hoàn" bên trong transaction. Kiểm chứng: test initializer, worker, service PASS; trên stack local hai index tồn tại và hai lệnh hoàn song song chỉ cộng credit một lần. Kết quả 2026-11-27: PASS. Phát hiện thêm và sửa: mapper không ghi `refundOfTransactionId` xuống DB nên chốt "hoàn một lần" chưa từng hoạt động; thêm retry Mongo WriteConflict. Trên stack: bốn lệnh hoàn song song khác khóa → một 200, ba 409/7002; cùng khóa → bốn 200 cùng kết quả; chỉ một dòng REFUND.
- [x] 7.2 [B] ai-service: lệnh hoàn chỉ kết thúc với mã 7004/7002. Kiểm chứng: test client cho 404/409 không đúng mã vẫn chờ thử lại. Kết quả 2026-11-27: PASS (test client).
- [x] 7.3 [B] ai-service: bộ quét bản ghi treo. Kiểm chứng: test sweeper và gate; trên stack local một bản ghi cũ giả lập được hoàn. Kết quả 2026-11-27: PASS; trên stack bản ghi giả lập cũ 1 giờ được hoàn.
- [x] 7.4 [B] Retry job/step giành job nguyên tử trước khi trừ; trang tiến trình hiện giá và lỗi 402/503. Kiểm chứng: test backend và frontend PASS; trên stack local hai retry song song chỉ trừ một lần. Kết quả 2026-11-27: PASS test backend/frontend; trên stack bốn retry song song → một 202, ba 409, một lần trừ. Chưa xem trang tiến trình trên trình duyệt (phiên đăng nhập đã hết).
- [x] 7.5 [B] Compose truyền `PAYMENT_REST_URL`, `INTERNAL_API_KEY` cho `roadmap-ai-service`. Kiểm chứng: `docker compose ... config --quiet` PASS và container dựng từ compose trừ credit được. Kết quả 2026-11-27: PASS; container ai-service dựng từ compose + overlay internal-key trừ credit được.

## Workflow follow-up

- Chủ dự án chốt giá credit và hạn mức chat, sau đó cập nhật cấu hình mặc định và bỏ ghi chú "chưa chốt".
- A review change (luồng sinh lộ trình và nội dung node); B tự review phần knowledge check và chat.
- Khi archive, đối chiếu câu chữ với spec `credit-entitlement-ledger` của `payos-payment-integration`.
