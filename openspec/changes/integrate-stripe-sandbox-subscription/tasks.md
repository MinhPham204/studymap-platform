# Tasks

Quy ước: `[B/PAY]` là owner B làm task billing/payment ngoài A1–C6. Repo ghi trong từng task. Lệnh Java chạy trong `payment-service` (`./mvnw.cmd`), lệnh frontend chạy trong `memap-frontend` (`npm.cmd`). Chỉ dùng key sandbox, không dùng DB thật.

## 1. Cấu hình và nền tảng (payment-service)

- [x] 1.1 [B/PAY] Thêm dependency `com.stripe:stripe-java` (bản ổn định mới nhất tương thích Java của service) vào `pom.xml`. Kiểm chứng bằng `./mvnw.cmd -q -DskipTests package` PASS.
- [x] 1.2 [B/PAY] Thêm `StripeProperties` (`payment.stripe.*`) và khóa trong `application.yml` qua env `STRIPE_*`, mặc định `enabled=false`. Kênh tự disabled khi thiếu key/secret hoặc key live, và log không chứa giá trị. Kiểm chứng bằng unit test cho 4 trường hợp: tắt, thiếu secret, key `sk_live_`, key `sk_test_` hợp lệ.
- [x] 1.3 [B/PAY] Thêm `billingChannel` (nullable) vào `SubscriptionDocument`/`Subscription`/mapper. Tầng đọc hiểu null có kỳ trả phí là `PAYOS`. Thêm mã lỗi `BILLING_CHANNEL_CONFLICT`, `NO_RECURRING_SUBSCRIPTION`, `SUBSCRIPTION_NOT_UPGRADABLE`. Kiểm chứng bằng test mapper và test `GetCurrentSubscriptionService` với dữ liệu cũ không có field.
- [x] 1.4 [B/PAY] Tạo collection `stripe_webhook_events` (unique `eventId`) và `stripe_catalog_refs` (unique `planCode`), có index qua cơ chế khởi tạo collection hiện có. Kiểm chứng bằng test repository/initializer.

## 2. Spike sandbox nâng cấp (chặn nhóm 6)

- [x] 2.1 [B/PAY] Dùng Stripe CLI và sandbox (`stripe sandbox create` hoặc sandbox trong Dashboard) để chứng minh ba điều. (a) Subscription VND tạo qua Checkout `price_data`. (b) Balance `-discount` cộng `subscriptions.update(proration_behavior=none, billing_cycle_anchor=now, payment_behavior=pending_if_incomplete)` thu đúng `dueVnd`. (c) Dùng thẻ `4000 0000 0000 0341` thì gói cũ được giữ. Ghi lệnh, id object và kết quả vào `evidence.md` của change. Nếu (b) hoặc (c) sai, dừng và cập nhật design trước khi làm nhóm 6.

## 3. Tách fulfillment khỏi giả định PayOS (payment-service)

- [x] 3.1 [B/PAY] Viết test hồi quy cho các nhánh `PaymentFulfillmentService.fulfill` hiện có (PRO_PERIOD, PLAN_UPGRADE, CREDIT_TOP_UP, lặp, sai tiền) trước khi refactor. Kiểm chứng bằng `./mvnw.cmd -Dtest=PaymentFulfillmentService*Test test` PASS trên code cũ.
- [x] 3.2 [B/PAY] Đưa notification về dạng trung lập provider (`provider`, `periodStart/End`, `providerSubscriptionId`) và chuyển kiểm tra `"00"`/`PAYOS_*` vào `PayOSWebhookService`/adapter. Payment record ghi provider từ notification. Order STRIPE lấy mốc kỳ theo hóa đơn. Kiểm chứng bằng việc test 3.1 và toàn bộ test PayOS hiện có PASS, cộng test mới cho mốc kỳ STRIPE.

## 4. Adapter Stripe và đăng ký bằng thẻ (payment-service)

- [x] 4.1 [B/PAY] Thêm `SubscriptionBillingPort` và `StripeSubscriptionBillingAdapter`: `ensureCustomer` (có test clock khi `attach-test-clock`), Product idempotent theo `planCode`, Price idempotent theo `PRICE:<planCode>:<amountVnd>:<interval>:<count>` (đổi khóa unique của `stripe_catalog_refs` sang `ref_key`), `createSubscriptionCheckout` với `price_data` VND. Ghim phiên bản API Stripe của adapter và kiểm tra `billing_cycle_anchor` đúng dạng của phiên bản đó. Kiểm chứng bằng unit test adapter dùng mock HTTP/`StripeClient` cho tham số và idempotency key.
- [x] 4.2 [B/PAY] Thực hiện `CreateSubscriptionService` cho kênh STRIPE: kiểm tra kênh bật, gói trả phí hiển thị, quy tắc không trùng kênh và request key. Tạo order PENDING `provider=STRIPE` rồi trả `checkoutUrl`. Nhà cung cấp lỗi thì order không treo PENDING. Cập nhật DTO `POST /subscribe` (thêm `paymentChannel`) và OpenAPI. Kiểm chứng bằng test service cho các scenario "Đăng ký gói bằng thẻ", "Không trùng kênh", "Kênh thẻ tắt", và test controller trả 401 khi không có JWT.
- [x] 4.3 [B/PAY] Chặn `PRO_PERIOD`/`PLAN_UPGRADE` PayOS khi có subscription STRIPE chưa kết thúc, vẫn cho `CREDIT_TOP_UP`. `GET /plans` trả `paymentChannels`, `GET /current` trả `billingChannel`/`status`/`cancelAtPeriodEnd`. Kiểm chứng bằng test `PaymentOrderCheckoutService` và `GetPlansService`.

## 5. Webhook, gia hạn, thất bại, hủy (payment-service)

- [x] 5.1 [B/PAY] Thêm `POST /webhooks/stripe` nhận raw body và verify chữ ký. Ghi `stripe_webhook_events` idempotent. Event không nối được trả 2xx kèm audit `UNMATCHED`. Kênh tắt thì trả 503. Kiểm chứng bằng test controller với chữ ký đúng, sai, thiếu và event lặp (dùng `Webhook.Signature` tự ký bằng secret test).
- [x] 5.2 [B/PAY] Xử lý `checkout.session.completed` (lưu customer/subscription id) và `invoice.paid` cho `subscription_create` và `subscription_cycle`: tạo hoặc tìm order theo `invoiceId` rồi fulfill. Retrieve trạng thái mới nhất khi xử lý. Kiểm chứng bằng test service cho các trường hợp: lần đầu, gia hạn, lặp, sai tiền dẫn tới `REVIEW_REQUIRED`, catalog đổi giá giữa chừng.
- [x] 5.3 [B/PAY] Xử lý `invoice.payment_failed` (PAST_DUE, outbox `subscription.payment_failed`), `customer.subscription.updated/deleted` (đồng bộ trạng thái và cờ hủy, bỏ qua bản cũ hơn). `SubscriptionReminderService` bỏ qua kênh STRIPE. Kiểm chứng bằng test cho các scenario "Gia hạn thất bại" và "Event đến sai thứ tự".
- [x] 5.4 [B/PAY] Thực hiện `POST /cancel`, `POST /resume`, `POST /billing-portal` (portal config tắt đổi gói và hủy, tạo idempotent). User không có subscription thẻ nhận `NO_RECURRING_SUBSCRIPTION`. Kiểm chứng bằng test service/controller, có kiểm tra không nhận customer id từ client.

## 6. Nâng cấp kênh thẻ (payment-service, sau 2.1)

- [x] 6.1 [B/PAY] `ChangeSubscriptionService` cho STRIPE: dùng báo giá và giữ chỗ hiện có, balance credit, `subscriptions.update` theo design. Lỗi giữa chừng thì revert credit rồi release hold. Từ chối khi gói không cao hơn, PAST_DUE hoặc đặt hủy. Kiểm chứng bằng test service cho từng scenario "Nâng cấp gói cho subscription thẻ" và hai request đồng thời.
- [x] 6.2 [B/PAY] Nối hóa đơn `subscription_update` với order `PLAN_UPGRADE` đang giữ chỗ và fulfill. Thất bại hoặc pending update hết hạn thì release đúng một lần và revert credit idempotent. Mở rộng `PaymentOrderReconciliationJob` cho order STRIPE PENDING. Kiểm chứng bằng test service và job, có trường hợp webhook lặp và revert lặp.

## 7. Billing UI (memap-frontend)

- [x] 7.1 [B/PAY] `payment.service.ts`: thêm `subscribe(planCode, paymentChannel, requestKey)`, `cancelSubscription`, `resumeSubscription`, `openBillingPortal`, `changePlan`, và type cho `paymentChannels`/`billingChannel`/`status`/`cancelAtPeriodEnd`. Kiểm chứng bằng unit test service (Vitest), và `npm.cmd run type-check` không phát sinh lỗi mới so với baseline.
- [x] 7.2 [B/PAY] `Billing.tsx`: chọn kênh, chuyển sang Checkout, thẻ trạng thái tự gia hạn/sẽ kết thúc, nút quản lý thẻ, hủy và bật lại, banner PAST_DUE, thông điệp `BILLING_CHANNEL_CONFLICT`. Ẩn kênh thẻ khi backend không trả. Trang kết quả lấy trạng thái từ backend. Kiểm chứng bằng test component cho các trạng thái chính, `npm.cmd run lint` và `npm.cmd test -- --run` PASS, cộng ảnh chụp 1440/375 trong preview.

## 8. Tài liệu và môi trường (repo tổng)

- [x] 8.1 [B/PAY] Thêm biến `STRIPE_*` (chỉ tên, giá trị trống) vào Compose/`.env.example` hoặc file mẫu tương ứng, không đụng `.env` thật. Thêm mục "Stripe sandbox" vào tài liệu local (`LOCAL_DOCKER.md` hoặc `payment-service/README`): tạo sandbox, `stripe listen --forward-to localhost:8090/payment/webhooks/stripe`, bảng thẻ test, cấu hình hết retry thì cancel, kịch bản Test Clock. Kiểm chứng bằng cách làm theo tài liệu từ đầu trên máy local thành công.

- [x] 8.2 [B/PAY] (api-gateway, phát hiện sau 9.1) Cho phép công khai `/payment/webhooks/stripe` trong `SecurityConfig` và `ActiveUserStatusFilter` (chữ ký Stripe thay cho JWT), kèm test trong `PaymentRouteSecurityTest`. Kiểm chứng bằng test mới PASS và FAIL khi bỏ thay đổi ở `src/main`.

## 9. Kiểm thử tích hợp sandbox

- [x] 9.1 [B/PAY] Chạy E2E trên stack local với sandbox, ghi id và ảnh vào `evidence.md`. Các kịch bản:
  - (a) Đăng ký PRO bằng `4242…`: quyền lợi chỉ có sau webhook.
  - (b) Tua Test Clock 1 kỳ: gia hạn đúng một kỳ.
  - (c) Đổi sang thẻ `…0341` rồi tua: PAST_DUE, sau đó về FREE khi hết retry.
  - (d) Hủy và bật lại.
  - (e) Nâng cấp PRO lên PREMIUM: thu đúng `dueVnd`.
  - (f) Nâng cấp thất bại: gói cũ giữ nguyên, không còn balance treo.
  - (g) `STRIPE_ENABLED=false`: luồng PayOS không đổi.
- [x] 9.2 [B/PAY] Chạy `./mvnw.cmd test` (payment-service) và các lệnh frontend ở 7.x. Báo PASS/FAIL/NOT RUN, tách lỗi baseline với lỗi mới, rồi chuẩn bị bàn giao cho reviewer do chủ dự án chỉ định.

## Workflow follow-up

- Review bởi người phụ trách payment do chủ dự án chỉ định, cộng A nếu chủ dự án yêu cầu review UI Billing.
- Archive sau khi người dùng yêu cầu và đã có bằng chứng 9.1–9.2.

## 10. Sửa lỗi phát hiện khi test tay trên stack thật

- [x] 10.1 [B/PAY] `CreateSubscriptionService`: nếu user đã có order STRIPE `PRO_PERIOD` PENDING còn hạn checkout thì không mở checkout mới (cùng gói trả lại checkout cũ, khác gói trả `PAYMENT_ORDER_CONFLICT`), tránh thu tiền hai lần khi webhook chậm hoặc lỗi. Kiểm chứng bằng 3 test mới trong `CreateSubscriptionServiceTest`. Giới hạn: hai request đồng thời trước khi order đầu có `checkoutUrl` vẫn có thể tạo hai checkout.
- [x] 10.2 [B/PAY] Tạo unique index khi khởi động (`PaymentUniqueIndexInitializer`: `period_id` của `tbl_entitlement_periods`, `user_id` có `is_active=true` của `tbl_credit_accounts` và `tbl_subscriptions`; vì `auto-index-creation` đang tắt nên `@Indexed` không có tác dụng) và để `MonthlyFreeCreditService` xử lý `DuplicateKeyException`. Nguyên nhân gốc: hai request cùng tạo kỳ FREE khiến `findByPeriodId` ném `IncorrectResultSizeDataAccessException` và webhook `invoice.paid` trả 500. Kiểm chứng bằng `EntitlementPeriodIndexInitializerTest` và test mới trong `MonthlyFreeCreditServiceTest`; index `uq_entitlement_period_id` đã có trên DB local sau khi rebuild.
- Phát hiện thêm khi test tay với `teacher-plan-demo-02`: hai request đồng thời tạo hai `tbl_credit_accounts` active cho cùng user nên `invoice.paid` lỗi 500 và đơn kẹt PENDING. Đã xóa các bản trùng rỗng trên DB local, thêm index (nhóm 10.2), gửi lại event và đơn chuyển FULFILLED. Gần như mọi `@Indexed(unique = true)` khác (grant_key, order_code, ...) vẫn chưa tồn tại trên DB vì `auto-index-creation` tắt — cần chủ dự án quyết định có bật hoặc tạo bằng `database.js`.
