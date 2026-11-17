# Evidence — Task 2.1 (spike nâng cấp trên Stripe sandbox)

- Ngày chạy: 2026-11-15. Môi trường: sandbox `environnement de test StudyMap` (acct_1Ub5pjGfMz0Wu98E), Stripe CLI đăng nhập qua `stripe login`, API version của sandbox `2026-10-28.endive`. Tiền tệ tài khoản SGD, giao dịch bằng VND.
- Chỉ dùng sandbox. Không có key hay secret trong file này. Đối tượng tạo ra (customer, subscription, invoice) vẫn còn trong sandbox.
- Thẻ test: `pm_card_visa` (thành công) và `pm_card_chargeCustomerFail` (gắn được, thu tiền thất bại, tương đương `4000 0000 0000 0341`).

## (a) Checkout Session và subscription VND bằng `price_data`

- `checkout sessions create` với `mode=subscription` và `line_items[0][price_data]` (currency `vnd`, unit_amount 99000, recurring month) trả về session `cs_test_a0Dzn9hV3lAMkFkwfpCRz3IJTOdEBVshh1Ta9NckDuFX0CHXnYjyX6mgum`: `mode=subscription`, `currency=vnd`, `amount_total=99000`, có `url`.
- `subscriptions create` với `items[0][price_data]` tương tự tạo subscription `active`, hóa đơn đầu `paid` đúng 99000 VND.
- Kết luận: **ĐÚNG**. Chưa thanh toán qua trang Checkout (cần trình duyệt); luồng thanh toán Checkout sẽ kiểm ở 9.1.

## (b) Nâng cấp PRO 99.000 → PREMIUM 180.000, khấu trừ 49.500 → thu 130.500

Thứ tự: balance transaction `amount=-49500`, rồi `subscriptions update` với `proration_behavior=none`, `payment_behavior=pending_if_incomplete`.

| Lần chạy | Tham số khác | Kết quả |
| --- | --- | --- |
| Lần 1 | `billing_cycle_anchor=now` | Bị từ chối: `Invalid object` ở param `billing_cycle_anchor` (ở API này đó là object). Cả `error_if_incomplete` cũng bị từ chối vì cùng lỗi |
| Lần 1 (A3) | không có anchor | Subscription **đổi giá ngay** lên 180000 nhưng **không có hóa đơn mới**, balance vẫn -49500, không thu tiền |
| Lần 2 (A0) | `billing_cycle_anchor[type]=now`, `items[0][price_data]` | Hóa đơn `in_1Uc0XjGfMz0Wu98EqaOJLaBB`, `billing_reason=subscription_update`: total 180000, starting_balance -49500, **amount_due 130500, amount_paid 130500**, 1 dòng duy nhất (không có dòng proration), balance sau đó 0 |
| Lần 2 (A) | `billing_cycle_anchor[type]=now`, `items[0][price]` (Price id) | Hóa đơn `in_1Uc0XyGfMz0Wu98ELcMHw6GV`: kết quả y hệt, amount_paid 130500, balance 0 |

Kết luận: **ĐÚNG sau hai điều chỉnh**: (1) phải dùng `billing_cycle_anchor[type]=now`, thiếu thì không có hóa đơn; (2) cập nhật dùng Price id (xem mục (c)).

## (c) Thanh toán thất bại giữ nguyên gói cũ

Khách hàng đổi default payment method sang `pm_card_chargeCustomerFail`, sau đó nâng cấp như trên (dùng Price id).

- Sau lệnh nâng cấp: subscription `active`, `unit_amount=99000` (vẫn gói cũ), `pending_update` có mặt (giá mới 180000, `expires_at` cách thời điểm tạo đúng 23 giờ), hóa đơn `in_1Uc0YFGfMz0Wu98EStcLQp6h` `status=open`, `amount_due=130500`, `amount_paid=0`. Balance bằng 0: credit đã bị trừ vào hóa đơn đang mở.
- Sau khi void hóa đơn đó (mô phỏng pending update hết hạn): `pending_update` biến mất, subscription vẫn 99000, hóa đơn `void`, balance trở lại **-49500**. Tức Stripe tự trả lại credit khi void.
- Hệ quả thiết kế: credit -49500 vẫn còn trên customer sau khi nâng cấp thất bại, nên phải xóa bằng một balance transaction `+49500` đúng một lần sau khi void. Nếu không, khoản này sẽ giảm giá nhầm cho kỳ gia hạn kế tiếp.
- Kết luận: **ĐÚNG**: gói cũ được giữ. Chưa chạy bước `+49500` để xác nhận balance về 0; phép tính đã rõ (-49500 + 49500) và sẽ được kiểm ở task 6.2/9.1.

## Phát hiện cần ghi lại

1. Ở API `2026-10-28.endive`, `billing_cycle_anchor` khi cập nhật subscription là object (`billing_cycle_anchor[type]=now`). Adapter phải ghim phiên bản API và dùng đúng dạng.
2. Đã chạy được `price_data` inline cùng `pending_if_incomplete` ở nhánh thành công, nhưng tài liệu pending updates chỉ liệt kê `items.price`, và nhánh thất bại chỉ kiểm chứng với Price id. Thiết kế dùng Price id.
3. Pending update tự hết hạn sau 23 giờ, khi đó Stripe tự void hóa đơn và hoàn credit; cần xử lý event `customer.subscription.pending_update_expired` như một đường thất bại.

Log thô nằm ở thư mục scratchpad của phiên (`spike-2-1.log`, `spike-2-1b.log`); không commit.

---

# Evidence — Task 9.1 (E2E trên Stripe sandbox)

- Ngày chạy: 2026-11-15. Sandbox `environnement de test StudyMap` (acct_1Ub5pjGfMz0Wu98E), API `2026-10-28.endive`.
- **Môi trường cách ly:** container `payment-service` tạm (cổng 18087, build từ code hiện tại) với database tạm `payment_stripe_e2e`, `PAYMENT_OUTBOX_ENABLED=false` (không phát event ra RabbitMQ thật), JWT tự cấp và JWKS cục bộ (không dùng mật khẩu thật), `STRIPE_ENABLED=true`, `STRIPE_ATTACH_TEST_CLOCK=true`, key sandbox từ `.env.local-runtime` (không đọc, không in). Webhook thật của Stripe được `stripe listen --events <6 event> --forward-to localhost:18087/payment/webhooks/stripe` chuyển vào container. Container và database thật của stack không bị đụng tới; container tạm, database tạm, file secret và JWKS đã xóa sau khi chạy.
- Giá để chạy: PRO 99.000đ (qua `PAYMENT_PRO_AMOUNT_VND`), PREMIUM 180.000đ/1.200 credit (`PAYMENT_PREMIUM_*`).
- **Không tự động hóa được:** nhập thẻ trên trang `checkout.stripe.com`. Bước hoàn tất Checkout được mô phỏng bằng subscription tạo qua CLI với đúng `metadata[orderId]`, `metadata[userId]` và `metadata[planCode]` mà Checkout sẽ gắn. Phiên Checkout được tạo thật (URL `checkout.stripe.com`), nhưng chưa có ai trả tiền qua trang đó.

## Kết quả lần chạy cuối: 67 PASS, 0 FAIL

| Kịch bản | Đã kiểm chứng |
| --- | --- |
| Kênh thẻ bật | `/plans`: PRO và PREMIUM có `["PAYOS","STRIPE"]` |
| S1 Đăng ký | `/subscribe` 200, URL Stripe hosted, cùng `Idempotency-Key` trả lại cùng order và URL, order PENDING và vẫn FREE trước webhook; customer có Test Clock; sau `invoice.paid`: order FULFILLED, PRO, ACTIVE, kênh STRIPE, 500 credit PRO, đúng 1 payment record, event lưu một lần PROCESSED |
| S2 Nâng cấp thẻ lỗi (`pm_card_chargeCustomerFail`) | HTTP 402 mã 7021; vẫn PRO; Stripe vẫn giá 99.000; số dư customer trở về 0 (không treo credit); order EXPIRED lý do `STRIPE_UPGRADE_PAYMENT_FAILED`; hóa đơn nâng cấp bị void; không có payment record mới |
| S3 Nâng cấp thành công | Báo giá list 180.000, khấu trừ 99.000, payable 81.000; Stripe thu đúng 81.000; số dư 0; subscription giá 180.000; PREMIUM với 1.200 credit; thêm đúng 1 payment record; có 1 dòng sổ giá trị (carried 99.000, cash 81.000, destination 180.000) |
| S4 Hủy và bật lại | `/cancel` 200 (lặp lại cũng 200), `cancelAtPeriodEnd` và phía Stripe cùng true, vẫn ACTIVE; nâng cấp lúc đang đặt hủy bị 409; `/resume` trả cả hai về false |
| S5 Trang quản lý thẻ | `/billing-portal` 200, URL `billing.stripe.com` |
| S6 Gia hạn (Test Clock) | Tua qua cuối kỳ: kỳ mới bắt đầu đúng mốc cuối kỳ cũ, ACTIVE, đúng 1 order gia hạn FULFILLED theo giá PREMIUM, 1.200 credit, thêm đúng 1 payment record |
| S7 Gia hạn thất bại | Đổi sang thẻ lỗi rồi tua: PAST_DUE, giữ kỳ cũ, không có payment mới. Đổi lại thẻ tốt và trả hóa đơn mở: ACTIVE, thêm đúng 1 payment record, hóa đơn đó chỉ có 1 payment |
| S8 Hủy ở Stripe | `customer.subscription.deleted` đồng bộ trạng thái CANCELLED |

Nhật ký webhook cuối cùng: `invoice.paid` ×4, `invoice.payment_failed` ×2, `customer.subscription.updated` ×8, `customer.subscription.deleted` ×1, `customer.subscription.pending_update_expired` ×1 — **tất cả PROCESSED**, không có FAILED hay UNMATCHED.

## Lỗi tìm được khi chạy E2E (đã sửa, có test hồi quy)

1. **Gia hạn sau nâng cấp bị tính theo giá gói cũ** → order `REVIEW_REQUIRED`, không cấp kỳ. Nguyên nhân: chọn kỳ gốc theo `periodStart` lớn nhất, mà sau nâng cấp hai kỳ có thể cùng giây bắt đầu (Test Clock đóng băng thời gian). Sửa: ưu tiên kỳ `ACTIVE` của subscription, chỉ khi không còn mới lấy kỳ gần nhất (`StripeRenewalBaseOrderTest`).
2. **Webhook `invoice.payment_failed` và `pending_update_expired` bị FAILED với `OptimisticLockingFailureException`** khi trùng thời điểm với yêu cầu nâng cấp thất bại (hai luồng cùng đóng một order). Sửa: luồng đến sau nhận biết order đã được đóng và trả `false`, không giải phóng giữ chỗ hai lần (`StripeUpgradeSettlementConcurrencyTest`).
3. **`stripe listen` không có `--events` thoát với lỗi** ở bản CLI hiện tại. README và LOCAL_DOCKER.md đã sửa.

Phát hiện về cấu hình, chưa có thay đổi code: **giá PRO đang cấu hình 2.000đ thấp hơn mức thu tối thiểu của Stripe.** Hóa đơn 2.000đ có `amount_due=0`, `amount_paid=0` và Stripe ghi 2.000 vào số dư khách. Hệ thống đã từ chối cấp quyền lợi (order `REVIEW_REQUIRED`), đúng như thiết kế. Đã ghi vào README. Cần chủ dự án quyết định ngưỡng tối thiểu nếu muốn backend chặn đăng ký thẻ khi giá quá thấp.

## Không chạy trong E2E

- Nhập thẻ trên trang Checkout của Stripe và giao diện Billing với đăng nhập Keycloak thật (cần người dùng làm tay).
- Hết lần thử lại của Stripe tự hủy subscription và lùi về FREE sau `currentPeriodEnd`: job hết hạn dùng giờ thật, còn Test Clock đẩy thời gian lên tương lai. Phần này chỉ có test đơn vị (`SubscriptionExpiryStatusesTest`).
- Trùng kênh với PayOS (cần một kỳ PayOS thật): chỉ có test đơn vị (`SubscriptionChannelGuardTest`, `CreatePaymentOrderChannelTest`).
- Webhook gửi lặp cùng event id và event sai thứ tự: chỉ có test đơn vị (`StripeWebhookServiceTest`).
- Pending update hết hạn thật sau 23 giờ: chỉ gặp một event `pending_update_expired` trong lần chạy (xử lý đúng).
