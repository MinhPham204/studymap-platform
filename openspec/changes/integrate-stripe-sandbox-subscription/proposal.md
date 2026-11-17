# Proposal

## Why

Gói trả phí (PRO/PREMIUM) hiện chỉ mua được bằng link PayOS một lần (VietQR). Người dùng phải tự quay lại thanh toán mỗi kỳ, và hệ thống không có luồng "thêm thẻ, tự gia hạn". `POST /subscriptions/subscribe`, `PUT /change` và `POST /cancel` vẫn trả `FEATURE_PENDING`. Stripe chưa nhận doanh nghiệp đặt tại Việt Nam, nhưng sandbox của Stripe miễn phí, không cần xác minh doanh nghiệp, và có thẻ test, Stripe CLI, Test Clocks. Vì vậy có thể dựng và demo trọn luồng subscription bằng thẻ mà không đụng tiền thật.

## What Changes

- Thêm kênh thanh toán **thẻ qua Stripe sandbox** cho gói trả phí, chạy **song song** với PayOS và bật/tắt bằng cấu hình. Khi tắt, mọi luồng PayOS hiện có giữ nguyên. Mua Credit một lần (`CREDIT_TOP_UP`) vẫn chỉ qua PayOS.
- Đăng ký gói bằng thẻ: backend tạo order từ catalog tin cậy, rồi mở trang Stripe Checkout (thẻ không đi qua server MeMap). Kỳ gói chỉ kích hoạt sau webhook Stripe đã xác minh chữ ký, dùng lại cơ chế fulfillment đúng một lần, snapshot quyền lợi và Credit grant hiện có.
- **Tự gia hạn**: mỗi hóa đơn gia hạn đã thanh toán sinh đúng một kỳ mới với quyền lợi theo snapshot. Nếu gia hạn thất bại, subscription chuyển `PAST_DUE` và không cấp kỳ mới. Khi hết retry, gói trở về FREE theo quy tắc hết hạn hiện có.
- **Hủy cuối kỳ**: thực hiện `POST /cancel`, đặt cờ hủy cuối kỳ và giữ quyền lợi tới hết kỳ, cho phép bật lại trước khi kỳ kết thúc. Thêm Stripe Customer Portal chỉ để cập nhật thẻ và xem hóa đơn.
- **Nâng cấp gói** cho subscription thẻ: dùng nguyên báo giá "giá trị chưa dùng" và cơ chế giữ chỗ của `paid-plan-upgrade-payos-webhook`. Phần khấu trừ được trừ khi Stripe thu tiền. Kỳ mới bắt đầu ngay khi thanh toán thành công.
- Chặn hai kênh cùng quản lý quyền lợi gói của một tài khoản: người đang có kỳ PayOS trả phí không mở subscription thẻ, người đang có subscription thẻ không mua kỳ hoặc nâng cấp qua PayOS.
- Chặn dùng key live: service từ chối khởi động kênh thẻ nếu key không phải key test/sandbox.
- Billing UI: chọn "Thẻ (Stripe)" hoặc "VietQR (PayOS)" cho gói; thêm nút quản lý thẻ, hủy/bật lại gia hạn và banner `PAST_DUE`. Trang kết quả lấy trạng thái từ backend.
- Thêm tài liệu chạy local: biến môi trường, `stripe listen`, bảng thẻ test, kịch bản Test Clock.

## Capabilities

### New Capabilities

- `card-subscription-billing`: Đăng ký, tự gia hạn, gia hạn thất bại, hủy cuối kỳ, cập nhật thẻ và nâng cấp gói qua nhà cung cấp thanh toán thẻ (Stripe sandbox), gồm xác minh webhook và quy tắc không trùng kênh với PayOS.

### Modified Capabilities

Không có. `openspec/specs/` chưa có main spec payment. Các delta `paid-plan-lifecycle`, `payos-order-payment`, `paid-plan-upgrade`, `subscription-period-entitlements` nằm trong các change `payos-payment-integration` và `paid-plan-upgrade-payos-webhook`, chưa sync. Change này kế thừa các quy tắc đó và chỉ thêm hành vi cho kênh thẻ. Không đổi quy tắc PayOS.

## Impact

- **Task nhóm / owner**: ngoài A1–A7/B1–B6/C1–C6 (billing/payment). Owner chính là người dùng hiện tại (B) theo giao việc rõ. Reviewer: chủ dự án hoặc người được chỉ định cho payment, cộng thêm A cho phần UI Billing nếu chủ dự án yêu cầu. Không có Fxx/Dxx học tập nào bị chạm.
- **Repo**:
  - `payment-service`: SDK `stripe-java`, adapter `infrastructure/stripe`, port billing mới, tách fulfillment khỏi giả định PayOS, webhook `/webhooks/stripe`, dữ liệu kênh trên subscription, nhật ký event đã xử lý.
  - `memap-frontend`: `pages/Billing.tsx`, `service/payment.service.ts`.
  - Repo tổng: biến môi trường trong Compose (chỉ tên biến), tài liệu local.
  - `api-gateway`: **phải sửa**. Route `/payment/**` đã chuyển được `/payment/webhooks/stripe`, nhưng `SecurityConfig` và `ActiveUserStatusFilter` chỉ cho phép công khai `/payment/webhooks/payos`, nên webhook Stripe qua Gateway bị 401. Đã thêm đường dẫn Stripe vào hai chỗ này (phát hiện sau E2E, vì E2E gọi thẳng vào payment-service).
- **API**:
  - Thực hiện `POST /api/v1/subscriptions/subscribe` (nhận kênh thanh toán), `POST /cancel`, `PUT /change` cho kênh thẻ.
  - Thêm endpoint bật lại gia hạn, mở portal và webhook Stripe.
  - `GET /plans` và `GET /current` thêm trường kênh. Các trường cũ giữ tương thích.
- **Phụ thuộc**: `payos-payment-integration`, `paid-plan-upgrade-payos-webhook` (báo giá, giữ chỗ, kỳ, snapshot), `admin-plan-catalog-three-tiers` (catalog FREE/PRO/PREMIUM), `fix-subscription-plan-limits` (đọc giới hạn gói). Không có Dxx OPEN liên quan.
- **Ngoài phạm vi**: thu tiền thật hoặc Stripe live; hoàn tiền tự động; hạ cấp gói giữa kỳ; mua Credit bằng thẻ; tax/hóa đơn VAT; chuyển subscription đang chạy giữa hai kênh; Merchant of Record (Polar/Paddle) hoặc token VNPay.
