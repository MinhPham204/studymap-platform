# Proposal

## Why

`payment-service` hiện có credit ledger và khung Stripe nhưng các luồng subscribe/change/cancel, webhook provisioning, quyền lợi gói và hợp đồng frontend chưa hoàn chỉnh. Change này chuyển toàn bộ luồng thu tiền mới sang payOS, đồng thời hoàn thiện order, credit, vòng đời gói, nhắc gia hạn và các ranh giới an toàn để StudyMap có một luồng thanh toán VND nhất quán, có thể truy vết và không cấp quyền lợi trùng.

## What Changes

- Thay Stripe SDK, cấu hình, webhook và các trường Stripe đang dùng cho giao dịch mới bằng payOS Java SDK và payment link trên môi trường live; giữ bí mật payOS trong biến môi trường.
- Bổ sung order nội bộ cho hai loại mua: kỳ PRO và nạp thêm credit; snapshot giá VND/quyền lợi tại lúc tạo order, xác minh webhook, đối chiếu `orderCode`/số tiền và fulfillment đúng một lần.
- Công khai danh mục FREE/PRO và các gói nạp credit cho khách chưa đăng nhập; tạm ẩn ENTERPRISE. Giá, thời hạn và quyền lợi đọc từ catalog cấu hình cho tới khi task quản trị catalog được triển khai riêng.
- Thay số dư credit đơn bằng ledger/bucket theo ba nguồn FREE, PRO và PURCHASE; áp dụng hạn dùng, chống cấp trùng, thứ tự tiêu credit và tổng số dư khả dụng đã chốt.
- Siết API consume credit thành hợp đồng nội bộ được ủy quyền; kiểm tra idempotency đầy đủ theo `referenceId`, user, amount và feature; ghi balance/ledger/outbox nhất quán và retry phát sự kiện.
- Hoàn thiện vòng đời FREE/PRO: kích hoạt khi payOS xác nhận thanh toán, hết hạn về FREE, giữ credit mua thêm, cho xem tài nguyên vượt hạn mức nhưng chặn tạo thêm.
- Bổ sung nhắc gia hạn bằng email, notification trong app và panel web; “Nhắc lại sau” 24 giờ, “Không gia hạn” ngừng nhắc cho kỳ đã hết hạn.
- Đồng bộ API/DTO/frontend/tài liệu: `planType`, VND, payment history DTO, balance breakdown, plan limits, payment result và màn hình billing/credit theo design system StudyMap với hover/focus/active states.
- **BREAKING**: loại bỏ hợp đồng Stripe và `stripe*` khỏi API/DTO/config giao dịch mới; bỏ giới hạn `aiGenerationsPerMonth` vì AI chỉ bị giới hạn bởi credit khả dụng.
- Tạo báo cáo triển khai trong thư mục change sau khi toàn bộ tasks hoàn tất. Không yêu cầu B/C review hoặc kiểm thử giao diện theo quyết định của chủ dự án.

Ngoài phạm vi: UI quản trị giá/gói, pay-out, hoàn tiền tự động, migration dữ liệu Stripe production, ENTERPRISE và tự động gia hạn/thu tiền định kỳ.

## Capabilities

### New Capabilities

- `payos-order-payment`: Catalog công khai, order nội bộ, payment link payOS, webhook xác minh, fulfillment idempotent và lịch sử thanh toán an toàn.
- `credit-entitlement-ledger`: Cấp, hết hạn, hiển thị và tiêu credit từ FREE/PRO/PURCHASE cùng bảo vệ API consume, idempotency và tính nhất quán sự kiện.
- `paid-plan-lifecycle`: Kích hoạt/hết hạn PRO, giới hạn tài nguyên sau hạ cấp và trải nghiệm nhắc thanh toán lại qua email, notification và panel web.

### Modified Capabilities

Không có capability payment hiện hữu trong `openspec/specs`; change này tạo các capability mới.

## Impact

- Owner chính: nhóm payment full-stack; không suy đoán owner A/B/C. Reviewer: không yêu cầu B/C review theo quyết định chủ dự án.
- Phạm vi kế hoạch: Phase 0/payment, không gắn F01–F08 vì đây là hạ tầng monetization chung.
- Repo bị tác động: `payment-service`, `memap-frontend`, `api-gateway`, `notification-serice`, phần gửi email/tra cứu email phù hợp trong `profile-service`, enforcement hạn mức trong `roadmap-service`/`storage-service`, tài liệu tại `docs` và OpenSpec root.
- Dữ liệu MongoDB mới/chỉnh sửa: payment orders, payment records, credit buckets/grants, ledger allocations, outbox và trạng thái reminder; database dev không có giao dịch Stripe thật nên không cần migration giao dịch cũ.
- Hợp đồng bị tác động: payment/credit REST API, public gateway allowlist, payOS webhook, notification/email integration và RabbitMQ `payment.events`.
- Phụ thuộc ngoài: payOS Java SDK, `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY`, return/cancel URL và webhook live.
- Quyết định OPEN không chặn proposal: giá VND, lượng credit và thời hạn cụ thể lấy từ catalog cấu hình; UI admin quản trị catalog được làm ở task riêng.
