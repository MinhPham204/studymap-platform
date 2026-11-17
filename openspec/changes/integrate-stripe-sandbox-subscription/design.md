# Design

## Context

Lý do làm change: xem `proposal.md`. Phần dưới chỉ ghi trạng thái code liên quan tới cách làm.

- `payment-service` (Spring Boot 3.5, Mongo, kiến trúc port/adapter) đã có `PaymentGatewayPort`, nhưng port này chỉ xoay quanh **link trả tiền một lần**. Kiểu `PaymentWebhookData` mang trường chuyển khoản riêng của PayOS. Adapter duy nhất là `infrastructure/payos/PayOSPaymentGatewayAdapter`.
- `PaymentFulfillmentService.fulfill(...)` là điểm cấp quyền lợi đúng một lần: payment record, Credit grant, `activatePro`, chuyển kỳ khi nâng cấp, outbox. Hàm này đang giả định PayOS: kiểm tra `status "00"` và ghi cứng `provider("PAYOS")`. Kỳ tính bằng `addPlanPeriod`.
- `Subscription`/`SubscriptionDocument` đã có `providerCustomerId`, `providerSubscriptionId`, `cancelAtPeriodEnd` và `SubscriptionStatus.PAST_DUE`/`INCOMPLETE`, nhưng chưa có writer nào dùng. `CreateSubscriptionService`, `ChangeSubscriptionService`, `CancelSubscriptionService` đều ném `FEATURE_PENDING`.
- Báo giá, giữ chỗ và sổ giá trị nâng cấp (`GetPlanUpgradeQuoteService`, `EntitlementPeriodDocument.reservedUpgradeOrderId`, `PlanUpgradeValueLedgerDocument`) đến từ `paid-plan-upgrade-payos-webhook`. `SubscriptionExpiryService` đưa tài khoản về FREE khi qua `currentPeriodEnd`. `SubscriptionReminderService` tạo nhắc thanh toán lại cho kỳ PayOS.
- `SecurityConfig` đã `permitAll` cho `/webhooks/**`. Gateway route `/payment/**` tới context path `/payment`.
- Frontend: `src/pages/Billing.tsx` và `src/service/payment.service.ts`.

## Goals / Non-Goals

**Goals**
- Thêm kênh thẻ theo đúng kiến trúc port/adapter hiện có.
- Mọi quyền lợi vẫn đi qua một đường fulfillment duy nhất, nên PayOS và Stripe có cùng bất biến.
- Webhook Stripe là nguồn sự thật cho tiền đã thu.
- Demo được đăng ký, gia hạn, gia hạn thất bại, hủy và nâng cấp hoàn toàn trên sandbox.

**Non-Goals**
- Không trừu tượng hóa tới mức có thể cắm "bất kỳ nhà cung cấp nào". Chỉ tách vừa đủ để PayOS và Stripe cùng chạy.
- Không đồng bộ catalog sang Stripe Price theo lịch.
- Không dùng Stripe Tax, Stripe Billing usage-based hay trial.

## Decisions

### 1. Port mới `SubscriptionBillingPort`, giữ `PaymentGatewayPort` cho PayOS

`application/subscription/port/out/SubscriptionBillingPort` gồm các thao tác:
- `ensureCustomer(userId)`
- `createSubscriptionCheckout(order, customer, returnUrls)`
- `setCancelAtPeriodEnd(subscriptionId, flag)`
- `createPortalSession(customer, returnUrl)`
- `applyUpgrade(subscriptionId, order)` và `revertUpgradeCredit(order)`
- `retrieveSubscription(id)` và `retrieveInvoice(id)`, dùng để đọc lại trạng thái mới nhất

Adapter `infrastructure/stripe/StripeSubscriptionBillingAdapter` dùng `stripe-java`. Verify webhook nằm ở `infrastructure/stripe/StripeWebhookVerifier`.

*Phương án loại:* mở rộng `PaymentGatewayPort`. Port này mô hình hóa link một lần với `orderCode` kiểu long, nên ghép subscription vào sẽ làm bẩn hợp đồng PayOS đang chạy.

### 2. Mỗi hóa đơn Stripe đã trả là một `PaymentOrder`, fulfillment trung lập theo provider

- `PaymentGatewayPort.PaymentNotification` (hoặc một record trung lập mới) được dùng cho cả hai provider. Notification mang thêm `provider`, `periodStart`/`periodEnd` (có thể null) và `providerSubscriptionId`.
- Phần kiểm tra riêng của PayOS (`"00"`, `PAYOS_*`) chuyển vào bước dựng notification của từng adapter. `fulfill` chỉ kiểm tra `success`, số tiền, `VND` và mã giao dịch. Payment record ghi `provider` từ notification.
- Đăng ký lần đầu:
  1. Tạo order `PRO_PERIOD` PENDING với `provider=STRIPE` và snapshot catalog như PayOS.
  2. Tạo Checkout Session `mode=subscription`, có `client_reference_id=orderId` và `subscription_data.metadata={orderId,userId,planCode}`.
  3. Hóa đơn `billing_reason=subscription_create` được nối về order qua metadata của subscription.
- Gia hạn: hóa đơn `subscription_cycle` đã trả sinh một order `PRO_PERIOD` mới với `requestKey=invoiceId` (unique). Snapshot sao từ kỳ đang hoạt động (giá đã ký kết), rồi fulfill ngay. Có unique `requestKey` và `providerTransactionId` (invoice id) nên retry webhook không tạo order thứ hai.
- Mốc kỳ cho order STRIPE lấy từ `period.start`/`period.end` của line subscription trên hóa đơn, không lấy từ `addPlanPeriod`. Nhờ vậy kỳ MeMap trùng kỳ Stripe và `SubscriptionExpiryService` dùng được nguyên.
- `activatePro` không còn "giữ `currentPeriodStart` cũ" cho order STRIPE. Kỳ luôn bằng kỳ hóa đơn.

*Phương án loại:* xử lý gia hạn bằng một đường riêng, không qua order. Cách này sẽ nhân đôi logic Credit grant, outbox và đối soát.

### 3. Giá Stripe: Product theo plan, `price_data` cho Checkout, Price tạo idempotent cho nâng cấp

- Mỗi `planCode` có một Stripe Product. Adapter tìm hoặc tạo Product idempotent (idempotency key `product:<planCode>`, metadata `planCode`), rồi cache id trong collection `stripe_catalog_refs`.
- Checkout và cập nhật subscription truyền `price_data { currency: vnd, unit_amount: snapshot.amountVnd, recurring.interval: month|year, interval_count, product }`. VND là zero-decimal trong Stripe, nên `unit_amount` bằng đúng số đồng. Đã xác nhận trên sandbox: Checkout Session `mode=subscription` nhận `price_data` VND.
- Với nâng cấp (`pending_if_incomplete`), tài liệu Stripe chỉ liệt kê `items.price` là thuộc tính được hỗ trợ, và nhánh thanh toán thất bại mới được kiểm chứng với Price id. Vì vậy cập nhật subscription dùng **Price id**, tạo idempotent theo khóa `PRICE:<planCode>:<amountVnd>:<interval>:<count>` và cache trong `stripe_catalog_refs`. Khóa unique của collection này đổi từ `plan_code` sang `ref_key` ở task 4.1 (Product dùng `PRODUCT:<planCode>`).
- Admin đổi giá thì chỉ subscription mới nhận giá mới. Subscription đang chạy giữ Price cũ, khớp yêu cầu "Catalog đổi giá giữa chừng".

*Phương án loại:* đồng bộ Price theo lookup_key mỗi khi catalog publish. Cách này cần job và xử lý phiên bản, không cần thiết cho sandbox.

### 4. Webhook `/webhooks/stripe`

- Controller nhận raw body và verify `Stripe-Signature` bằng `Webhook.constructEvent` với secret và tolerance mặc định 300 giây. Sai thì trả 400.
- Collection `stripe_webhook_events` có unique `eventId`. Event đã `PROCESSED` thì trả 2xx ngay. Lỗi xử lý ghi `FAILED` và trả 5xx để Stripe gửi lại.
- Event xử lý:
  - `checkout.session.completed`: lưu `providerCustomerId`/`providerSubscriptionId` vào order. Event này **không** cấp quyền lợi.
  - `invoice.paid`: điểm cấp quyền lợi duy nhất.
  - `invoice.payment_failed`: `PAST_DUE`, hoặc giải phóng nâng cấp nếu là hóa đơn nâng cấp.
  - `customer.subscription.updated` và `customer.subscription.deleted`: đồng bộ `status`, `cancelAtPeriodEnd`, `currentPeriodEnd`.
- Sai thứ tự: handler subscription luôn `retrieveSubscription` để lấy trạng thái mới nhất, không tin payload, và chỉ ghi khi bản Stripe mới hơn bản đã lưu (so `updatedAt`/`created`). Event không nối được với user ghi audit `UNMATCHED` và trả 2xx.
- Mapping trạng thái Stripe sang MeMap: `active`/`trialing` → `ACTIVE`, `past_due`/`unpaid` → `PAST_DUE`, `incomplete` → `INCOMPLETE`, `canceled`/`incomplete_expired` → `CANCELLED`. Quyền lợi vẫn do kỳ đã fulfill và `currentPeriodEnd` quyết định. Không cắt quyền lợi giữa kỳ chỉ vì trạng thái đổi.

### 5. Gia hạn thất bại

- Không có thời gian ân hạn. `invoice.payment_failed` với `billing_reason=subscription_cycle` đặt `PAST_DUE`, ghi outbox `subscription.payment_failed` để notification-service xử lý nếu đã có consumer (không bắt buộc), và Billing hiển thị banner.
- Kỳ cũ đã qua `currentPeriodEnd` nên `SubscriptionExpiryService` đưa về FREE như hiện tại. Nếu sau đó Smart Retries thu được tiền, `invoice.paid` sinh kỳ theo `period` của hóa đơn.
- Cấu hình sandbox (ghi trong tài liệu, không code): Subscriptions and emails → khi hết retry thì "cancel the subscription".
- Kỳ hóa đơn có thể bắt đầu trước thời điểm thanh toán lại, tức user mất vài ngày trong lúc PAST_DUE. Chấp nhận cho sandbox và hiển thị rõ ngày kết thúc kỳ.

### 6. Hủy, bật lại, Customer Portal

- `POST /cancel` gọi `subscriptions.update(cancel_at_period_end=true)`. Endpoint mới `POST /api/v1/subscriptions/resume` gọi với `false`. Ghi DB tạm cờ và trạng thái `PENDING_SYNC`, rồi để webhook `customer.subscription.updated` xác nhận.
- `POST /api/v1/subscriptions/billing-portal` trả URL portal. Portal configuration được tạo hoặc tìm idempotent khi khởi động kênh, với `subscription_update.enabled=false` và `subscription_cancel.enabled=false`. Như vậy đổi gói và hủy chỉ đi qua API MeMap, quy tắc báo giá và giữ chỗ luôn được áp. Portal chỉ có cập nhật thẻ và lịch sử hóa đơn.
- `SubscriptionReminderService` bỏ qua subscription kênh STRIPE.

### 7. Nâng cấp kênh thẻ

`PUT /change` với subscription STRIPE chạy các bước sau:

1. Dùng nguyên báo giá và giữ chỗ hiện có để tạo order `PLAN_UPGRADE` với `provider=STRIPE`, có `discountVnd`/`dueVnd`.
2. Nếu `discountVnd > 0`, tạo customer balance transaction `amount=-discountVnd`, currency `vnd`, metadata `orderId`, idempotency key `upgrade-credit:<orderId>`.
3. `subscriptions.update`: item sang **Price id** của gói mới, `proration_behavior=none`, `billing_cycle_anchor[type]=now` (ở API 2026-10-28.endive tham số này là object; truyền chuỗi `now` bị từ chối "Invalid object"), `payment_behavior=pending_if_incomplete`. Thiếu anchor reset thì Stripe đổi giá ngay nhưng **không** xuất hóa đơn và không thu tiền. Stripe xuất hóa đơn `newPrice` ngay và trừ credit balance trước, nên số tiền thu bằng `dueVnd`. Nếu `dueVnd=0` thì hóa đơn tự trả bằng balance.
4. `pending_if_incomplete` không cho cập nhật metadata, nên hóa đơn nâng cấp được nối về order theo bộ ba `subscription id` + `billing_reason=subscription_update` + order `PLAN_UPGRADE` đang giữ chỗ của subscription. Hệ thống đối chiếu `amount_paid == dueVnd` và price của line. Không khớp thì `REVIEW_REQUIRED`.
5. `invoice.paid` → `fulfill` theo đường `PLAN_UPGRADE` hiện có (đóng kỳ cũ, chuyển giá trị đúng một lần). Kỳ mới lấy theo kỳ hóa đơn.
6. Thanh toán thất bại hoặc pending update hết hạn (`invoice.payment_failed`, hoặc `customer.subscription.pending_update_expired`): giải phóng giữ chỗ theo reservation key và **void hóa đơn nâng cấp** (hủy pending update). Quan sát trên sandbox: khi hóa đơn còn mở, credit đã bị trừ vào hóa đơn (balance 0); khi void, Stripe **tự trả lại** credit (balance trở lại `-discountVnd`). Credit đó phải bị xóa để không giảm giá nhầm cho kỳ sau, nên `revertUpgradeCredit` tạo balance transaction `+discountVnd` đúng một lần (idempotency `upgrade-credit-revert:<orderId>`) **sau khi void**, để tổng về 0. Subscription tự giữ giá và kỳ cũ nhờ `pending_if_incomplete`. Pending update tự hết hạn sau 23 giờ.

Bước 2–3 chạy ngay trong request. Nếu bước 3 lỗi thì revert credit, rồi release hold. `PaymentOrderReconciliationJob` mở rộng cho order STRIPE PENDING: đọc lại invoice/subscription từ Stripe trước khi release, giống quy tắc "đối chiếu trước khi giải phóng" của PayOS.

**Triển khai nhóm 6 (đã làm khác hoặc chi tiết hơn so với mô tả trên):**
- Thất bại đồng bộ: nếu `upgradeSubscription` trả `pendingUpdate=true` (thẻ bị từ chối hoặc cần xác thực 3DS) thì yêu cầu trả `CARD_PAYMENT_FAILED` (402) ngay, sau khi void hóa đơn, xóa credit và giải phóng giữ chỗ. 3DS chưa được hỗ trợ cho nâng cấp (không có trang xác thực), nên thẻ cần 3DS coi như thất bại.
- Hoàn credit không dùng cờ `creditApplied` mà tính **tổng các giao dịch số dư do chính order gắn metadata** (`orderId`, `kind`) rồi chỉ bù phần còn thiếu, idempotency key `upgrade-credit-revert:<orderId>`. Nhờ vậy gọi lặp, hai luồng chạy song song, hay lỗi mất phản hồi sau khi Stripe đã ghi credit đều cho tổng bằng 0. Giao dịch Stripe tự thêm (áp dụng/hoàn credit vào hóa đơn) không có metadata của ta nên không bị tính.
- `StripeUpgradeSettlementService.failUpgrade` là điểm đóng duy nhất (yêu cầu, webhook `invoice.payment_failed`, `customer.subscription.pending_update_expired`, đối soát). Thứ tự: void hóa đơn, hoàn credit, đóng order (EXPIRED), giải phóng giữ chỗ. Order đã kết thúc thì trả `false` và không làm gì. Nếu void thất bại vì hóa đơn đã được trả thì order giữ PENDING để `invoice.paid` cấp quyền lợi.
- Hóa đơn `subscription_update` nối với order qua order `PLAN_UPGRADE` đang PENDING của chính user (không dựa metadata). Số tiền được so với `dueVnd` trong `fulfill`; `dueVnd=0` vẫn hợp lệ.
- `PaymentOrderReconciliationJob` chuyển order STRIPE sang `StripeOrderReconciler` (trước đây job đối soát PayOS cho mọi order PENDING): nâng cấp kẹt quá 10 phút thì đọc lại subscription và hóa đơn mới nhất, đã trả thì cấp quyền lợi, chưa trả thì đóng bằng `failUpgrade`; order đăng ký chỉ đóng khi Stripe xác nhận phiên đã hết hạn hoặc chưa từng tạo phiên sau 1 giờ; order gia hạn không bị đụng tới.

*Phương án loại:*
- Coupon `amount_off` một lần: có thể xung đột với `pending_if_incomplete`, và phải tạo một coupon cho mỗi order.
- Proration của Stripe: Stripe tính theo thời gian còn lại, trái với quy tắc đã chốt là "không có trần thời gian, tính theo quyền lợi chưa dùng".

Task 2.1 đã chạy trên sandbox, xem `evidence.md`: bước 2–3 thu đúng `dueVnd` và thanh toán thất bại giữ nguyên gói cũ, với hai điều chỉnh đã ghi ở bước 3 và 6.

### 8. Không trùng kênh

`SubscriptionDocument` thêm `billingChannel` (`PAYOS` | `STRIPE`, null cho FREE hoặc dữ liệu cũ, coi như `PAYOS` khi có kỳ trả phí).

- `CreateSubscriptionService` với kênh STRIPE từ chối khi đang có kỳ trả phí PayOS chưa hết hạn.
- `PaymentOrderCheckoutService` từ chối `PRO_PERIOD`/`PLAN_UPGRADE` khi có subscription STRIPE chưa `CANCELLED` hoặc chưa qua `currentPeriodEnd`. `CREDIT_TOP_UP` không bị ảnh hưởng.
- Mã lỗi mới: `BILLING_CHANNEL_CONFLICT`, `NO_RECURRING_SUBSCRIPTION`, `SUBSCRIPTION_NOT_UPGRADABLE`.

### 9. Cấu hình và chặn live

`payment.stripe.enabled` (mặc định `false`), `secret-key`, `webhook-secret`, `success-url`, `cancel-url`, `portal-return-url`, `attach-test-clock` (mặc định `false`). Env tương ứng: `STRIPE_ENABLED`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, ...

- `StripeProperties` kiểm tra lúc khởi động: thiếu key hoặc secret, hoặc key bắt đầu bằng `sk_live_`/`rk_live_`, thì kênh **disabled** và log lỗi không chứa giá trị. Service vẫn khởi động bình thường.
- `GET /plans` trả `paymentChannels: ["PAYOS","STRIPE"]` cho gói trả phí. `GET /current` trả `billingChannel`, `status`, `cancelAtPeriodEnd`.
- `attach-test-clock=true` chỉ cho demo: `ensureCustomer` tạo Test Clock riêng rồi gắn vào customer mới. Người demo tua thời gian trong Dashboard để thấy gia hạn và gia hạn thất bại.

### 10. Frontend

- `Billing.tsx`:
  - Gói trả phí có lựa chọn kênh khi backend trả cả hai. Nút "Đăng ký bằng thẻ" gọi `subscribe`, rồi `window.location` sang `checkoutUrl`.
  - Thẻ trạng thái hiển thị "Tự gia hạn ngày …", hoặc "Sẽ kết thúc ngày …" kèm nút Bật lại.
  - Các nút "Quản lý thẻ" và "Hủy gia hạn".
  - Banner PAST_DUE.
  - Lỗi `BILLING_CHANNEL_CONFLICT` hiện thông điệp rõ ràng.
- Trang kết quả dùng lại cơ chế đọc trạng thái order từ backend hiện có, poll theo `orderId` từ return URL.

## Risks / Trade-offs

- [Customer balance còn treo khi nâng cấp thất bại] → revert idempotent theo `orderId`, cộng job đối soát so balance transaction với order. Test bằng thẻ `4000 0000 0000 0341` (gắn được nhưng trừ tiền thất bại).
- [Event Stripe đến lặp hoặc sai thứ tự] → bảng `eventId` unique, retrieve trạng thái mới nhất, order unique theo `invoiceId`.
- [Kỳ hóa đơn và kỳ MeMap lệch múi giờ hoặc cuối tháng] → lấy mốc từ Stripe cho order STRIPE. Ghi rõ trong tài liệu rằng kỳ STRIPE theo UTC của Stripe.
- [Refactor fulfillment có thể làm hỏng PayOS] → giữ nguyên test PayOS hiện có, thêm test hồi quy cho từng nhánh trước khi thêm nhánh STRIPE.
- [Mất vài ngày trong lúc PAST_DUE] → chấp nhận cho sandbox. Cần chính sách ân hạn thì làm change riêng.
- [Phụ thuộc dịch vụ ngoài khi demo] → Stripe sandbox cần internet. Có kịch bản dự phòng bằng `stripe trigger` và ghi lại bằng chứng trước buổi demo.
- [Ownership payment chưa chỉ định] → proposal ghi reviewer do chủ dự án chỉ định. Không merge khi chưa có review.

## Migration Plan

1. Triển khai với `STRIPE_ENABLED=false`: code và refactor fulfillment chạy, hành vi PayOS giữ nguyên, chạy toàn bộ test hiện có.
2. Thêm field `billingChannel` (nullable) và hai collection mới. Không migration dữ liệu thật: subscription cũ có kỳ trả phí được hiểu là `PAYOS` ở tầng đọc.
3. Bật kênh trên môi trường local/thử với key sandbox và `stripe listen --forward-to localhost:8090/payment/webhooks/stripe`. Chạy kịch bản E2E ở tasks.
4. Rollback: đặt `STRIPE_ENABLED=false`. Subscription Stripe sandbox vẫn tồn tại ở Stripe nhưng không cấp thêm quyền lợi, vì webhook trả "disabled" và Stripe sẽ retry. Muốn dọn thì hủy subscription trong Dashboard sandbox.

## Open Questions

- Chọn email/notification-service consumer cho `subscription.payment_failed` hay chỉ hiện banner. Câu này không đổi spec vì spec chỉ yêu cầu Billing cảnh báo.
