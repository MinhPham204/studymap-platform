# Báo cáo triển khai: paid-plan-upgrade-payos-webhook

Ngày: 2026-11-07

## Kết quả

Đã triển khai luồng quota theo kỳ, snapshot giá/quyền lợi, báo giá và checkout nâng cấp qua PayOS, hold quyền lợi trước checkout, webhook/reconciliation idempotent, UI Billing và cập nhật contract/tài liệu. Không thêm microservice mới. Payment-service giữ hold duy nhất trên entitlement period có optimistic version; Roadmap/Storage dùng internal Payment API cho mutation quota và không tiêu quyền lợi đang bị hold.

Các thay đổi nằm trong `payment-service`, `roadmap-service`, `storage-service`, `memap-frontend`, `docker-compose.yml`, `docker-compose.dev.yml` và `docs/payment-service/API.md`; OpenSpec artifacts trong change này được đồng bộ với cơ chế hold thực tế.

> Các submodule đã có nhiều thay đổi chưa commit trước và ngoài phạm vi change này. Báo cáo chỉ mô tả hạng mục của change, không quy toàn bộ diff hiện có trong từng submodule cho task này.

## Hành vi đã triển khai

- Snapshot giá VND, quota, tỷ trọng 50/30/20, số tiền thật trả, giá trị chuyển tiếp và kỳ entitlement; ledger chuyển tiếp duy nhất theo order.
- Plan PREMIUM cấu hình được và ẩn nếu không active/visible; ENTERPRISE không tự xuất hiện trong catalog.
- Roadmap đếm lượt tạo theo `periodId`, gắn kỳ lúc tạo, giữ lượt đã tiêu khi xóa; sửa roadmap cũ không gọi API tiêu lượt tạo.
- Storage theo dõi upload theo kỳ và dung lượng đang lưu riêng; upload vào Roadmap cũ dùng quota kỳ hiện tại; xóa file giảm bytes đang lưu nhưng không hoàn quota upload. Trần tổng storage là tùy chọn, mặc định tắt.
- FREE có chu kỳ Credit 50/tháng theo `Asia/Ho_Chi_Minh`; Credit PRO có periodId và hết hạn theo kỳ; PURCHASE không hết hạn và không bị đổi khi đổi gói.
- Upgrade tính lại báo giá trên server, chỉ nhận plan giá cao hơn, giữ quota kỳ trước trước khi tạo link, giải phóng hold khi tạo order/link lỗi hoặc PayOS xác nhận hủy/hết hạn.
- Webhook đối chiếu chữ ký qua adapter PayOS, orderCode, số tiền, tiền tệ, trạng thái và hold; webhook lặp không cấp trùng; thanh toán muộn sau khi hold hết hiệu lực chuyển `REVIEW_REQUIRED`.
- Gateway giữ public webhook `/payment/webhooks/payos`, chặn internal payment routes; Compose cấp cùng `INTERNAL_API_KEY` cho các service gọi nội bộ.
- Billing hiển thị quota/usage theo kỳ, báo giá nâng cấp ba bucket và gợi ý theo nhu cầu: hết Credit đưa ra lựa chọn top-up/nâng tier; chạm quota Roadmap/upload chỉ gợi ý tier cao hơn. UI dùng pattern màu, card, focus và hover của frontend hiện có; không chạy test giao diện theo yêu cầu.
- File upload giải phóng quota/local counters khi lỗi đọc file hoặc lỗi lưu metadata/blob được bắt trong request.

## Xác minh

| Lệnh | Kết quả |
|---|---|
| `payment-service: .\mvnw.cmd '-Dtest=CreatePaymentOrderServiceTest,PaymentFulfillmentServiceTest,PayOSWebhookServiceTest,PaymentOrderCheckoutServiceTest,PaymentOrderReconciliationJobTest,CreditGrantDebitWorkerTest,EntitlementUsageServiceTest,GetEffectivePlanLimitsServiceTest,PeriodValueSnapshotTest,GetPlanUpgradeQuoteServiceTest,MonthlyFreeCreditServiceTest' clean test` | **PASS** — 42 tests |
| `roadmap-service: .\mvnw.cmd '-Dtest=RoadmapServiceTest,RoadmapDuplicationServiceTest,PaymentRestClientTest' test` | **PASS** — 23 tests |
| `storage-service: .\mvnw.cmd '-Dtest=RoadmapStorageServicePlanLimitTest,FileServiceImplRoadmapUploadTest' test` | **PASS** — 10 tests |
| `api-gateway: .\mvnw.cmd '-Dtest=PaymentRouteSecurityTest' test` | **PASS** — 2 tests |
| `memap-frontend: npm.cmd run build` | **PASS** — build thành công sau cập nhật Billing; có cảnh báo ảnh Keycloak chưa resolve lúc build và một số bundle >500 KB |
| `memap-frontend: npm.cmd run type-check` | **FAIL** — app type-check trả 82 lỗi TypeScript ở nhiều khu vực; không có chẩn đoán thuộc `Billing`, `payment.service.ts` hoặc DTO payment. Không sửa các lỗi frontend ngoài phạm vi. |
| `memap-frontend: npm.cmd run type-check:node` | **PASS** |
| `docker compose -f docker-compose.yml -f docker-compose.dev.yml config --quiet` | **PASS** — Compose hợp lệ; không in cấu hình đã nội suy |
| `openspec validate paid-plan-upgrade-payos-webhook --strict` | **PASS** |
| Ngrok `8090` → Gateway, GET public catalog | **PASS (at test time)** — HTTP 200, 2 gói; request cần header bỏ qua browser interstitial của ngrok. Tunnel hiện không còn truy cập được. |
| Ngrok POST `/payment/webhooks/payos` với body rỗng | **PASS (route smoke only)** — Gateway chuyển request tới validation và trả HTTP 400; callback count không đổi. Không dùng bằng chứng này thay cho webhook có chữ ký hợp lệ. |
| PayOS `POST /confirm-webhook` | **PASS** — PayOS trả `code=00` và xác nhận URL `https://palm-giggling-lumping.ngrok-free.dev/payment/webhooks/payos`. |
| PayOS signed sample callback qua Gateway | **PASS** — Ngrok inspector ghi nhận POST HTTP 200. Mongo ghi đúng một callback `PAYOS/UNKNOWN_ORDER` cho orderCode 123; orderCode này không tồn tại, payment/history không tăng, Credit grants vẫn là 1. Không tạo giao dịch tiền thật hay fulfillment. |
| Test giao diện | **NOT RUN** — theo yêu cầu |
| Đối chiếu DB local | **PASS** — trước callback mẫu: payment DB có 2 order `PENDING`, 1 credit grant, chưa có entitlement period/upgrade ledger/payment/history; Roadmap có 1 document legacy chưa có `creationPeriodId`; Storage có 3 roadmap storage và 14 metadata, chưa có period usage. Sau callback: 1 audit `UNKNOWN_ORDER`; không đọc payload/định danh cá nhân, không tạo payment hoặc credit grant mới. |

## Tình trạng task

- `4.3`, `5.1`, `5.2`, `5.3`: Đã hoàn thành theo phạm vi và đánh dấu trong `tasks.md`. Webhook sample có chữ ký đã tới Gateway và được audit an toàn; không cấp quyền lợi do orderCode mẫu không tồn tại.
- Toàn bộ task đã đánh dấu hoàn thành. Frontend type-check toàn app vẫn FAIL do 82 lỗi ngoài Billing/payment; kết quả này được giữ nguyên trong evidence, không coi là PASS. Build và backend tests đã chọn PASS.

Không chạy migration, seed, deploy hay test giao diện. PayOS hiện được cấu hình callback tới `https://palm-giggling-lumping.ngrok-free.dev/payment/webhooks/payos`, nhưng tunnel không còn truy cập được ở thời điểm báo cáo; theo chỉ đạo, không khởi động lại hoặc sửa cấu hình, để người dùng xử lý sau. Không có secret, payload webhook hoặc định danh cá nhân được đưa vào báo cáo.

## Giới hạn ngữ cảnh repository

Các file được root `AGENTS.md` tham chiếu là `docs/TEAM_PLANS.md`, `docs/codex/README.md` và `docs/codex/VERIFICATION.md` không tồn tại trong checkout hiện tại. Tôi dùng task/change OpenSpec, `AGENTS.md` tại Roadmap/Storage/frontend, Billing DESIGN và API docs liên quan để tiếp tục; không gán reviewer B/C.
