# Báo cáo triển khai — payos-payment-integration

Ngày báo cáo: 2026-11-04

## Kết quả

Đã hoàn thành 32/32 task của change. Luồng thanh toán hiện tại là tạo order nội bộ từ catalog server → tạo PayOS payment link → xác minh webhook hoặc đối soát backend → kiểm tra `orderCode`/amount → fulfillment idempotent → cấp quyền lợi và phát sự kiện qua transactional outbox.

PayOS được tích hợp cho **môi trường live**. Credential chỉ được nạp qua runtime environment/secret manager; không có credential thật trong source, Postman collection hoặc tài liệu. Không thực hiện giao dịch live, deploy hay thay đổi database đang chạy trong phiên triển khai này.

## Thay đổi theo repo

### `payment-service`

- Thay luồng Stripe bằng PayOS Java SDK và gateway adapter; thêm payment order, payment record, webhook audit, orderCode generator, checkout, reconciliation và fulfillment service.
- Fulfillment xử lý webhook và reconciliation theo cùng transaction/idempotency boundary. Ghi payment, order state, subscription/credit grant, ledger/account projection và outbox trong Mongo transaction.
- Credit được theo dõi theo grant `FREE`, `PRO`, `PURCHASE`; balance trả tổng và breakdown. FREE cấp 50 credit/tháng theo `Asia/Ho_Chi_Minh`; PRO cấp theo kỳ đã trả; FREE/PRO hết hạn cuối kỳ, không cộng dồn; PURCHASE không hết hạn. Debit ưu tiên quyền lợi gói hiện hành rồi PURCHASE.
- Bảo vệ `consume` và entitlement lookup bằng internal API key; xác thực fingerprint của `referenceId` global. Payment history trả DTO owner-scoped.
- Thêm entitlement limits, subscription expiry, server-side reminder state và public plan/package catalogs. ENTERPRISE không xuất hiện; refund thủ công, pay-out và auto-renew không có.
- Xóa Stripe SDK/config/adapters/domain/webhook/persistence cũ. Cập nhật cấu hình, OpenAPI metadata, `.env.example`, README và database index definitions.

### `api-gateway`

- Công khai GET catalog và PayOS webhook; yêu cầu JWT cho route thanh toán người dùng; chặn toàn bộ internal Payment API từ client ngoài.

### `notification-serice` và `profile-service`

- Nhận `subscription.expired` qua RabbitMQ; in-app notification và email delivery được bảo vệ idempotent theo event/kỳ, có thể retry khi gửi lỗi.

### `roadmap-service` và `storage-service`

- Gọi entitlement hiện hành từ Payment. Hạ cấp không xóa dữ liệu: resource vượt hạn mức vẫn đọc/xóa được; tạo roadmap hoặc upload/tăng usage vượt mức bị chặn.

### `memap-frontend`

- Đồng bộ DTO/API VND, PayOS order, status polling, balance breakdown, payment/credit history, plan limits và renewal reminder.
- Billing chỉ hiện FREE/PRO và credit package có trong catalog. Return/cancel page không lấy query parameter làm bằng chứng payment. Hoàn thiện hover, focus, loading, disabled, empty và error states theo token hiện có.
- Không chạy UI test theo yêu cầu của người dùng.

### Tài liệu và OpenSpec

- Cập nhật `payment-service/README.md`; `docs/payment-service/{README,API,ARCHITECTURE,IMPLEMENTATION}.md`; Postman collection; hướng dẫn gói cước; API/error-code overview; class/sequence diagrams; service communication; OpenAPI metadata và `.env.example`.
- Giữ `docs/payment-service/STRIPE_DATABASE_DESIGN.md` và `docs/AUDIT_REPORT.md` làm artifact lịch sử, gắn cảnh báo không dùng làm runtime/API/schema hiện hành.
- Thay đổi OpenSpec nằm trong change này; không archive change.

## Cấu hình go-live

Các giá trị bí mật phải được cấp từ secret manager/runtime environment:

- `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY`
- `PAYOS_RETURN_URL`, `PAYOS_CANCEL_URL`
- `INTERNAL_API_KEY`
- `PAYMENT_PRO_AMOUNT_VND`, `PAYMENT_PRO_ACTIVE`

PRO mặc định chưa active; `payment.plans.credit-packages` mặc định rỗng. Cần nhập giá và các credit package được duyệt vào cấu hình backend trước khi checkout tương ứng xuất hiện. Change này không thêm admin UI/API cho catalog.

MongoDB cần replica set để dùng transaction. `payment-service/src/main/resources/db/mongo/database.js` mô tả collections/indexes và mặc định `INITIALIZE_DATABASE = false`. Index cần đối chiếu/tạo theo quy trình triển khai phù hợp; script không được chạy lên database live trong phiên này. Index quan trọng gồm unique orderCode, owner/idempotency key, payment/order và provider transaction, callback identity, credit grant key, transaction/grant allocation, consume reference, outbox event ID và user/period reminder.

## Kiểm tra

| Lệnh / kiểm tra | Kết quả |
| --- | --- |
| `payment-service`: `./mvnw.cmd -q -DskipTests package` | **PASS** |
| `payment-service`: chọn 12 test class cho create order, checkout, PayOS adapter/webhook, fulfillment/reconciliation, persistence mapping, outbox, internal API key, catalog/entitlement và payment history | **PASS** |
| `payment-service`: `./mvnw.cmd -q test` | **FAIL do môi trường**: 55 test chạy, 54 pass; `PaymentServiceApplicationTests` không khởi chạy được Testcontainers vì Docker daemon không có môi trường hợp lệ. Không có test assertion failure. |
| `api-gateway`: `./mvnw.cmd -q -Dtest=PaymentRouteSecurityTest test` | **PASS** |
| `notification-serice`: `./mvnw.cmd -q '-Dtest=PaymentSubscriptionExpiredListenerTest,PaymentSubscriptionExpiredNotificationTest' test` | **PASS** |
| `profile-service`: `./mvnw.cmd -q -Dtest=SubscriptionExpiredEmailDeliveryServiceTest test` | **PASS** khi chạy lại độc lập. Lượt chạy song song đầu tiên gặp `NoSuchFileException` đọc file trong `target/classes`; lỗi không lặp lại ở lần chạy độc lập. |
| `roadmap-service`: `./mvnw.cmd -q '-Dtest=PaymentRestClientTest,RoadmapDuplicationServiceTest,RoadmapServiceTest' test` | **PASS** |
| `storage-service`: `./mvnw.cmd -q '-Dtest=RoadmapStorageServicePlanLimitTest,FileServiceImplRoadmapUploadTest' test` | **PASS** |
| `memap-frontend`: `npm run type-check` | **PASS** |
| `memap-frontend`: `npm run build` | **PASS**; có cảnh báo asset `/img/keycloak-logo-text.png` để runtime resolve và các bundle lớn hơn 500 kB. |
| `docs/MeMaP-All-Services.postman_collection.json`: PowerShell `ConvertFrom-Json` | **PASS** |
| `rg -i stripe` trên code/config/API hiện hành | **PASS**: không còn kết quả trong `payment-service/src`, `pom.xml`, `.env.example`, API contract hoặc Postman requests. Các kết quả còn lại là quyết định migration/OpenSpec và artifact lịch sử được đánh dấu. |
| UI/browser test | **NOT RUN** theo yêu cầu người dùng. |
| Mongo replica-set integration/live PayOS payment | **NOT RUN**: không có Docker environment hợp lệ và không tạo giao dịch live trong lượt này. |

## Giới hạn và bàn giao

- Chưa kiểm chứng end-to-end với Mongo replica set/RabbitMQ/PayOS live credentials hoặc webhook thật; các test mô phỏng không thay thế xác minh go-live.
- Cần cấu hình catalog giá/package, callback URL, secrets và indexes cho đúng môi trường trước khi bật thanh toán.
- Không tự chạy migration/index script, seed, không thử charge, refund, pay-out, deploy, commit hoặc archive change.
- Refund chỉ xử lý thủ công; không có Enterprise, admin catalog, auto-renew hoặc pay-out.
