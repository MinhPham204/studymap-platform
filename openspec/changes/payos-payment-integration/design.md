# Design

## Context

Xem [proposal.md](./proposal.md) về động cơ. `payment-service` hiện theo cấu trúc domain/application/infrastructure/presentation, lưu MongoDB và phát `payment.events`; Stripe adapter tồn tại nhưng subscribe/change/cancel và các webhook handler chưa hoàn thiện. Credit hiện là một số dư tổng trên một document, consume trừ account rồi mới ghi ledger/publish, còn frontend dùng DTO/route lệch backend.

Change chạy trên payOS live vì payOS không có sandbox riêng và chủ dự án đã có key thật. Database dev chưa có payment Stripe thật. Workspace đang có thay đổi khác trong nhiều submodule; apply phải chỉ sửa file thuộc change và giữ nguyên thay đổi của người khác.

## Goals / Non-Goals

**Goals:**

- Giữ `payment-service` hiện tại làm owner của order, payment, subscription và credit.
- Dùng provider-neutral domain với payOS là payment adapter duy nhất cho giao dịch mới.
- Đảm bảo mỗi payment/order chỉ fulfillment một lần và mỗi consume credit là nguyên tử, idempotent, truy vết được.
- Cung cấp hợp đồng REST rõ cho catalog công khai, order, balance/history, plan lifecycle và reminder.
- Thực thi giới hạn gói tại service sở hữu tài nguyên, đồng thời giữ khả năng xem dữ liệu cũ sau hạ cấp.
- Dùng lại notification/email hiện hữu qua event có idempotency; hoàn thiện giao diện billing theo design system StudyMap.

**Non-Goals:**

- Không làm UI quản trị catalog, pay-out, refund, ENTERPRISE hoặc tự động gia hạn.
- Không migrate payment/subscription Stripe production; không giữ compatibility cho trường `stripe*` trong DTO mới.
- Không tạo payment, credit, class hoặc notification microservice mới.
- Không kiểm thử giao diện và không yêu cầu B/C review theo quyết định chủ dự án.

## Decisions

### 1. Giữ service, thay adapter và dùng model trung lập provider

`payment-service` tiếp tục dùng port/adapter hiện có. Xóa Stripe SDK/code/config sau khi luồng payOS hoạt động; thay `PaymentGatewayPort` bằng contract provider-neutral cho create/get/cancel payment link và verify webhook, triển khai bằng payOS Java SDK. Domain/API dùng `provider`, `providerPaymentId`, `paymentLinkId`, `orderCode`; không đưa kiểu SDK payOS vào application/domain.

Lựa chọn này tránh tạo repo mới và giữ credit/subscription cùng transaction boundary. Phương án giữ Stripe và PayOS song song bị loại vì không có dữ liệu Stripe thật hoặc yêu cầu multi-provider.

### 2. Catalog cấu hình server và snapshot order

Trong change này, catalog vẫn đọc từ cấu hình typed properties:

- Plan: `code`, `displayName`, `amountVnd`, `periodUnit`, `periodCount`, `creditsPerPeriod`, resource limits, `active`, `visible`.
- Credit package: `code`, `displayName`, `amountVnd`, `creditAmount`, `active`, `visible`.

API chỉ trả FREE/PRO và package visible; ENTERPRISE bị lọc. Admin UI/database catalog được làm ở change khác. Order chỉ nhận `productCode`; backend snapshot toàn bộ giá/quyền lợi/period vào order, nên chỉnh catalog không làm đổi order đã tạo.

### 3. Order và payment có state machine rõ

Thêm các collection:

- `tbl_payment_orders`: `_id`, unique `order_code`, `user_id`, unique `(user_id, request_key)`, request fingerprint, `order_type` (`PRO_PERIOD`, `CREDIT_TOP_UP`), snapshot, status (`PENDING`, `PAID`, `FULFILLED`, `CANCELLED`, `EXPIRED`, `REVIEW_REQUIRED`), payOS link fields, timestamps và `@Version`.
- `tbl_payments`: unique `provider_transaction_id`, unique `order_id`, provider `PAYOS`, amount/currency/status/reference và timestamps.
- `tbl_processed_payment_callbacks`: unique callback identity/hash để audit và deduplicate payload hợp lệ.

`orderCode` là số nguyên dương duy nhất sinh từ counter MongoDB bằng `findAndModify`, không dùng timestamp đơn lẻ. Tạo link chỉ cho order PENDING. Webhook được verify trước, sau đó đối chiếu `orderCode`, amount VND và trạng thái. Mismatch chuyển order sang `REVIEW_REQUIRED` và không fulfillment.

Tạo order yêu cầu idempotency key do client gửi, unique theo `(user_id, request_key)`. Fingerprint chỉ gồm order type và product code; retry cùng key/fingerprint trả order đã tạo, còn dùng lại key với lựa chọn khác trả conflict. Giá/quyền lợi luôn được đọc lại từ server catalog và snapshot vào order.

`returnUrl`/`cancelUrl` chỉ điều hướng UI. Trang kết quả gọi GET order status. Reconciliation job định kỳ truy vấn các order PENDING/PAID đủ tuổi nhưng chưa fulfilled qua payOS, đối chiếu orderCode/paymentLinkId/amount, rồi gọi cùng application service như webhook; mismatch/underpayment chuyển `REVIEW_REQUIRED`, PENDING được thử lại ở chu kỳ sau và link CANCELLED/EXPIRED chỉ đồng bộ trạng thái order.

### 4. Fulfillment, ledger và event dùng Mongo transaction + outbox

Bật `MongoTransactionManager` trên replica set hiện có. Một transaction fulfillment ghi payment, chuyển order, subscription/credit grant và outbox. Unique indexes (`order_id`, `provider_transaction_id`, grant key) là lớp bảo vệ cuối khi callback đồng thời.

Một transaction consume ghi debit các grant, credit transaction + allocations và outbox. Publisher riêng đọc `tbl_payment_outbox`, publish `eventId` ổn định lên RabbitMQ rồi đánh dấu SENT; lỗi giữ PENDING với attempt/nextAttemptAt. Consumer phải deduplicate theo eventId vì delivery là at-least-once.

Không dùng pattern “catch rồi log” hiện tại vì làm mất event. Không cố đạt exactly-once qua Mongo/RabbitMQ; exactly-once business effect đạt bằng transaction + unique key + idempotent consumer.

### 5. Credit chuyển sang grant/bucket, account chỉ là projection

Thêm `tbl_credit_grants` với source (`FREE`, `PRO`, `PURCHASE`), original/remaining, starts/expires, `period_key`, `order_id`, status và `@Version`. Unique keys:

- FREE: `(user_id, source, period_key)` với period `YYYY-MM` theo `Asia/Ho_Chi_Minh`.
- PRO: `(user_id, source, order_id)`.
- PURCHASE: `(user_id, source, order_id)`.

`tbl_credit_transactions` bổ sung source, fingerprint, order/grant reference và allocations. `tbl_credit_accounts.balance` có thể giữ như projection/cache tổng để tương thích nội bộ nhưng nguồn sự thật là các grant; mọi mutation cập nhật projection trong cùng transaction. Balance/read luôn loại grant hết hạn theo thời gian hiện tại, nên scheduler chậm không làm credit hết hạn tiếp tục dùng.

Consume chọn grant quyền lợi hiện tại theo expiry sớm trước, rồi PURCHASE theo thời điểm tạo; lock/update optimistic trong transaction và retry conflict hữu hạn. Một transaction usage có nhiều allocation nhưng một `referenceId`.

### 6. Cấp FREE/PRO và chuyển gói idempotent

`EntitlementService` được gọi khi tạo account, đọc balance, consume, đọc current subscription và bởi scheduler:

- FREE: đảm bảo một grant 50 credit cho tháng Việt Nam hiện tại nếu user đang FREE và chưa nhận.
- FREE → PRO: fulfillment hết hiệu lực grant FREE, kích hoạt period PRO, tạo grant PRO cùng transaction.
- PRO expiry: hết hiệu lực grant PRO, chuyển FREE; chỉ cấp FREE tháng hiện tại nếu unique key chưa tồn tại.
- PURCHASE không bị đổi trạng thái khi chuyển gói.

Scheduler xử lý subscription đến hạn và credit expiration; đường đọc/consume vẫn gọi ensure để kết quả đúng nếu scheduler trễ hoặc instance từng dừng.

### 7. Consume dùng endpoint nội bộ và fingerprint chặt

Chuyển consume thành `POST /api/v1/internal/credits/consume`. Request mang `userId`, `featureType`, `amount`, `referenceId`, `description/context`. Endpoint yêu cầu `X-Internal-Api-Key` lấy từ `INTERNAL_API_KEY`, so sánh constant-time; gateway deny external path và service chỉ tin header sau khi secret hợp lệ. JWT người dùng không đủ quyền gọi.

`referenceId` unique toàn hệ thống. Fingerprint chuẩn hóa gồm userId, amount, featureType và context ổn định. Retry khớp fingerprint trả transaction cũ; mismatch trả conflict chung, không trả dữ liệu transaction của user khác.

Shared secret được chọn để dùng được với hạ tầng hiện tại và biến `INTERNAL_API_KEY` đã có ý định cấu hình. Keycloak client-credentials/scope là hướng nâng cấp sau; không mở rộng change sang realm/service-account provisioning.

### 8. REST contract mới

| Method | Path | Auth | Mục đích |
|---|---|---|---|
| GET | `/api/v1/subscriptions/plans` | Public | FREE/PRO catalog VND |
| GET | `/api/v1/credits/packages` | Public | Catalog nạp credit |
| POST | `/api/v1/payment-orders` | User JWT | Tạo order từ `productCode` và trả checkout URL |
| GET | `/api/v1/payment-orders/{id}` | Owner JWT | Trạng thái order/payment/fulfillment |
| POST | `/api/v1/payment-orders/{id}/cancel` | Owner JWT | Hủy link PENDING |
| POST | `/webhooks/payos` | payOS signature | Webhook live |
| GET | `/api/v1/payments/history` | User JWT | Payment history DTO |
| GET | `/api/v1/credits/balance` | User JWT | Tổng + breakdown FREE/PRO/PURCHASE |
| GET | `/api/v1/credits/history` | User JWT | Ledger/history phân trang |
| POST | `/api/v1/internal/credits/consume` | Internal key | Consume idempotent |
| GET | `/api/v1/subscriptions/current` | User JWT | Effective plan, period, reminder |
| GET | `/api/v1/subscriptions/current/plan-limits` | User JWT | Effective plan limits; service sở hữu usage tính trạng thái vượt hạn mức |
| GET | `/api/v1/subscriptions/reminder` | User JWT | Reminder state cho kỳ PRO gần nhất đã hết hạn |
| POST | `/api/v1/subscriptions/reminder/snooze` | User JWT | Snooze 24 giờ |
| POST | `/api/v1/subscriptions/reminder/decline` | User JWT | Không gia hạn kỳ đã hết |

Response tiếp tục dùng `ApiResponse.data`. DTO không trả key/signature/raw webhook hoặc internal database fields. Gateway và service chỉ public hai catalog, webhook và docs/actuator phù hợp.

### 9. Resource limit do service sở hữu dữ liệu thực thi

`payment-service` cung cấp effective entitlement; `roadmap-service` kiểm tra giới hạn số roadmap trước khi tạo và `storage-service` kiểm tra dung lượng trước khi upload/tăng usage. Chúng dùng client nội bộ có timeout/cache ngắn và fail-closed cho thao tác làm tăng mức dùng; read/edit/delete không tăng mức dùng vẫn dựa trên quyền hiện hữu và không bị chặn.

Frontend dùng cùng contract để giải thích lý do/chỉ dẫn nâng cấp, nhưng frontend không phải lớp enforcement. Không xóa hay ẩn tài nguyên cũ khi hạ cấp.

### 10. Reminder dùng event, state thuộc payment-service

`payment-service` lưu `tbl_renewal_reminders` unique theo `(user_id, expired_period_end)` với trạng thái ACTIVE/SNOOZED/DECLINED/PAID, `snoozed_until` và trạng thái từng kênh. Khi PRO hết hạn, transaction tạo reminder + outbox `subscription.expired`.

- `notification-serice` consume event và tạo notification trong app idempotent theo eventId.
- `profile-service` consume event, tra email user và dùng `EmailService` hiện có để gửi email idempotent; không truyền email trong payment event.
- Snooze/decline được ghi ở payment-service. Email và notification khởi tạo gửi một lần mỗi kỳ; mở panel lại sau snooze không gửi lại email/notification.

Event tránh payment-service phụ thuộc trực tiếp vào API email/notification và dùng đúng ownership hiện tại. Các consumer cần dead-letter/retry và delivery log theo eventId.

### 11. Frontend billing dùng server state và design system hiện có

Sửa `payment.dto.ts`/`payment.service.ts` theo contract mới, loại `stripe*`, `planId` sai và route giả. Billing gồm catalog FREE/PRO, credit packages, balance breakdown, payment history và trạng thái current plan. ENTERPRISE bị ẩn.

PaymentSuccess/Cancel đọc `orderId/orderCode` từ redirect chỉ để tra cứu, poll hữu hạn khi PENDING và hiển thị FULFILLED sau backend xác nhận. Reminder panel lấy state backend; snooze/decline không dựa localStorage để đồng nhất nhiều tab/thiết bị.

UI tái sử dụng token/component/typography/spacing hiện có, responsive, có hover/focus/active/loading/disabled/error/empty states. Không thêm UI test theo yêu cầu; task vẫn yêu cầu typecheck/build để phát hiện lỗi tích hợp tĩnh.

### 12. Tài liệu và báo cáo là deliverable bắt buộc

Cập nhật README/API/architecture/service communication/Postman hoặc OpenAPI liên quan để phân biệt hành vi thực với phần ngoài phạm vi. Sau apply tạo `IMPLEMENTATION_REPORT.md` trong change, ghi task, repo/file, cấu hình, lệnh kiểm tra và PASS/FAIL/NOT RUN, giới hạn live verification và quyết định còn mở.

## Risks / Trade-offs

- [PayOS chỉ có live] → Mặc định dùng mock/stub trong kiểm tra tự động; giao dịch live chỉ chạy khi có explicit test data/giá nhỏ và không ghi secret vào log/artifact.
- [Mongo transaction cần replica set] → Giữ replica-set requirement, health/config check rõ và fail startup/operation thay vì chạy non-transactional.
- [Concurrent consume nhiều grant] → Dùng transaction, optimistic version, thứ tự grant ổn định và retry hữu hạn; unique `referenceId` ngăn double debit.
- [Outbox at-least-once tạo event lặp] → EventId ổn định và consumer dedup; không coi publish thành công là fulfillment.
- [Service sở hữu tài nguyên phụ thuộc payment-service] → Timeout/cache ngắn, circuit metrics và chỉ fail-closed với mutation tăng usage; read/delete vẫn hoạt động.
- [Catalog config chưa có admin UI] → Snapshot order bảo vệ lịch sử; thay đổi cấu hình cần restart/deploy cho tới change quản trị catalog.
- [Workspace có nhiều thay đổi đồng thời] → Apply kiểm tra status từng submodule, sửa tối thiểu, không commit/revert file ngoài phạm vi.

## Migration Plan

1. Thêm collection/index mới, PayOS config/SDK và code provider-neutral; chưa expose luồng mua.
2. Triển khai credit grants/transactions/outbox và chuyển balance/consume sang transaction; dữ liệu dev có thể khởi tạo lại vì không có payment thật.
3. Bật API catalog/order/webhook và cấu hình payOS live qua secret của môi trường; đăng ký webhook URL.
4. Bật expiry/reminder consumer, effective limits và enforcement ở roadmap/storage.
5. Chuyển frontend sang DTO/API mới, sau đó gỡ Stripe SDK/code/config/route và tài liệu cũ.
6. Đối chiếu indexes, health, order/payment/credit ledger và event delivery trước khi mở thanh toán cho người dùng.

Rollback ứng dụng bằng phiên bản trước; collection mới được giữ để điều tra và không bị xóa tự động. Vì không có Stripe production data và Stripe flow cũ chưa hoàn thiện, rollback không cam kết xử lý order payOS đã trả tiền: các order PAID/FULFILLED phải được đối soát thủ công trước khi quay lại phiên bản cũ.

## Open Questions

- Giá VND, lượng credit và period cụ thể của từng product được cung cấp qua cấu hình triển khai; chúng không thay đổi contract hoặc task breakdown.
- UI quản trị catalog, refund thủ công và pay-out sẽ có change riêng.
