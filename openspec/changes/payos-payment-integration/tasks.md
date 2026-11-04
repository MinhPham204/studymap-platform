# Tasks

Owner chính cho toàn change: payment full-stack (Phase 0/payment). Không yêu cầu B/C review. Không chạy UI test; dùng typecheck/build cho frontend. Mọi task giữ nguyên thay đổi có sẵn của người khác và chỉ đánh dấu hoàn tất sau khi đạt phần kiểm chứng ghi ngay trong task.

## 1. Nền tảng payOS và dữ liệu giao dịch

- [x] 1.1 [Phase 0/payment] Trong `payment-service`, thay Stripe dependency/config bằng payOS Java SDK và provider-neutral gateway port; đọc `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY`, return/cancel URL từ secret/config và xác minh service compile mà không log secret.
- [x] 1.2 [Phase 0/payment] Thêm typed catalog cấu hình cho FREE/PRO và credit packages bằng VND, period/quyền lợi/visibility; lọc ENTERPRISE và xác minh mapping/config validation bằng unit test backend.
- [x] 1.3 [Phase 0/payment] Thêm Mongo transaction manager, documents/repositories/index definitions cho payment order, payment record, callback audit và counter `orderCode`; cập nhật `database.js` ở chế độ tài liệu an toàn và xác minh unique indexes/mapping bằng persistence test.
- [x] 1.4 [Phase 0/payment] Thêm documents/repositories/index definitions cho credit grants, transaction allocations, outbox và renewal reminder; xác minh grant key/index hỗ trợ FREE period, PRO/PURCHASE order và event/reminder idempotency.

## 2. Order, payment link và webhook payOS

- [x] 2.1 [Phase 0/payment] Xây application service tạo `PRO_PERIOD`/`CREDIT_TOP_UP` order từ server catalog, snapshot giá/quyền lợi và sinh `orderCode` unique; kiểm chứng client không thể sửa amount/credit và retry không tạo order sai.
- [x] 2.2 [Phase 0/payment] Triển khai payOS adapter create/get/cancel payment link và API owner-scoped `POST/GET/cancel /api/v1/payment-orders`; kiểm chứng ownership, PENDING/CANCELLED và lỗi/rate-limit payOS bằng mock SDK test.
- [x] 2.3 [Phase 0/payment] Thay `/webhooks/stripe` bằng `/webhooks/payos`, verify signature và đối chiếu `orderCode`/amount trước khi ghi PAID; kiểm chứng invalid signature, unknown order, amount mismatch và callback lặp không cấp quyền lợi.
- [x] 2.4 [Phase 0/payment] Triển khai transaction fulfillment dùng chung cho webhook/reconciliation, unique payment/order effect và trạng thái `REVIEW_REQUIRED`; kiểm chứng cùng order chỉ tạo một payment/grant/subscription/outbox khi xử lý đồng thời hoặc đến muộn.
- [x] 2.5 [Phase 0/payment] Thêm reconciliation job cho order PENDING/PAID chưa fulfilled bằng payOS get-payment-link; kiểm chứng PAID khớp được fulfillment, PENDING/CANCELLED chỉ đồng bộ trạng thái và mismatch không cấp quyền lợi.
- [x] 2.6 [Phase 0/payment] Trả payment history qua DTO owner-only, loại raw webhook/key/signature/provider internals; kiểm chứng phân trang, privacy và mapping PRO/top-up/VND bằng controller/service test.

## 3. Credit ba nguồn và consume an toàn

- [x] 3.1 [Phase 0/payment] Chuyển credit sang grant FREE/PRO/PURCHASE và account balance projection; trả balance tổng + breakdown, lịch sử source/expiration/allocation và kiểm chứng grant hết hạn không còn trong available balance.
- [x] 3.2 [Phase 0/payment] Triển khai cấp 50 FREE credit theo tháng `Asia/Ho_Chi_Minh`, cấp PRO theo order/kỳ và PURCHASE không hết hạn; kiểm chứng unique grant ngăn cấp trùng khi refresh, concurrency hoặc webhook retry.
- [x] 3.3 [Phase 0/payment] Triển khai transition FREE→PRO và PRO→FREE đúng quy tắc hết hạn/cấp lại theo tháng, giữ PURCHASE; kiểm chứng các trường hợp đã/chưa nhận FREE trong tháng và PRO period mới không cộng dồn.
- [x] 3.4 [Phase 0/payment] Triển khai debit nguyên tử ưu tiên entitlement hiện tại rồi PURCHASE, hỗ trợ một usage phân bổ nhiều grant; kiểm chứng đủ một nguồn, dùng hai nguồn, insufficient balance rollback và optimistic conflict retry.
- [x] 3.5 [Phase 0/payment] Chuyển consume sang `/api/v1/internal/credits/consume`, bảo vệ bằng `INTERNAL_API_KEY` constant-time và global `referenceId` fingerprint; kiểm chứng JWT user bị từ chối, retry giống hệt trả kết quả cũ và reference mismatch trả conflict không lộ dữ liệu.
- [x] 3.6 [Phase 0/payment] Ghi grant mutation, ledger allocation và outbox trong cùng Mongo transaction; thay publisher catch-and-log bằng worker retry có eventId ổn định, kiểm chứng broker lỗi không mất event hoặc trừ credit lần hai.

## 4. Vòng đời gói, reminder và enforcement hạn mức

- [x] 4.1 [Phase 0/payment] Provider-neutral hóa subscription, kích hoạt PRO từ fulfillment và xử lý expiry idempotent bằng scheduler + ensure-on-read; kiểm chứng không có auto-renew, không có period active chồng lấn và expiry về FREE đúng mốc.
- [x] 4.2 [Phase 0/payment] Hoàn thiện API current subscription, effective plan limits và reminder state/snooze/decline; kiểm chứng snooze đúng 24 giờ, “Không gia hạn” chỉ tắt reminder của kỳ và các endpoint chỉ thao tác dữ liệu user hiện tại.
- [x] 4.3 [Phase 0/payment] Trong `notification-serice`, consume `subscription.expired` và tạo in-app notification idempotent theo eventId; kiểm chứng retry không tạo duplicate và metadata chứa đường dẫn billing an toàn.
- [x] 4.4 [Phase 0/payment] Trong `profile-service`, consume `subscription.expired`, tra email và dùng `EmailService` hiện có để gửi một email/kỳ với delivery idempotency; kiểm chứng retry, user thiếu email và lỗi SMTP không làm mất yêu cầu.
- [x] 4.5 [Phase 0/payment] Trong `roadmap-service`, dùng effective entitlement để chặn tạo thêm roadmap khi vượt limit nhưng cho đọc/edit/xóa không tăng usage; kiểm chứng user hạ cấp vẫn xem dữ liệu cũ và mutation tăng usage bị từ chối rõ ràng.
- [x] 4.6 [Phase 0/payment] Trong `storage-service`, dùng effective entitlement để chặn upload/tăng dung lượng khi vượt limit nhưng giữ download/delete; kiểm chứng timeout payment client fail-closed cho tăng usage và không xóa file cũ.
- [x] 4.7 [Phase 0/payment] Cập nhật `docs/SERVICE_COMMUNICATION.md` cho payment outbox/Rabbit consumers và entitlement calls; đối chiếu tên event, routing key, producer/consumer và ownership với code của nhóm này.

## 5. Gateway và giao diện billing

- [x] 5.1 [Phase 0/payment] Trong `api-gateway` và payment security, công khai đúng GET catalog + payOS webhook, deny external internal-consume path và giữ order/history/balance auth; kiểm chứng matcher cho anonymous/authenticated/internal cases.
- [x] 5.2 [Phase 0/payment] Đồng bộ `memap-frontend` payment DTO/service với `planType`, VND, order/status, balance breakdown, plan limits và reminder; loại `stripe*`, `planId` payload sai và route giả, rồi xác minh TypeScript typecheck/build.
- [x] 5.3 [Phase 0/payment] Hoàn thiện Billing/Subscribe UI cho FREE/PRO và credit top-up, ẩn ENTERPRISE, hiển thị tổng/breakdown/history và checkout states; dùng component/token/typography/spacing hiện có cùng hover/focus/active/loading/disabled/error/empty states, xác minh bằng frontend build (không UI test).
- [x] 5.4 [Phase 0/payment] Sửa PaymentSuccess/PaymentCancel để tra order backend và poll hữu hạn khi PENDING; kiểm chứng query payOS không tự cấp quyền lợi và build bao phủ PENDING/FULFILLED/CANCELLED/REVIEW_REQUIRED.
- [x] 5.5 [Phase 0/payment] Thêm panel hết hạn với “Thanh toán”, “Nhắc lại sau”, “Không gia hạn”, lấy state backend để đồng nhất refresh/tab/device; bảo đảm thiết kế đẹp và nhất quán StudyMap, xác minh bằng typecheck/build (không UI test).

## 6. Dọn Stripe, tài liệu, tích hợp và bàn giao

- [x] 6.1 [Phase 0/payment] Gỡ Stripe SDK, adapter, webhook handlers, config/env mẫu và trường `stripe*` khỏi code/API mới sau khi payOS path hoàn chỉnh; xác minh `rg` chỉ còn nhắc Stripe trong ghi chú migration/history có chủ ý và các backend module compile.
- [x] 6.2 [Phase 0/payment] Cập nhật `payment-service/README.md`, `docs/payment-service/{README,API,ARCHITECTURE}.md`, OpenAPI/Postman/config examples theo hành vi thực; ghi rõ live payOS, không sandbox, không pay-out/refund/ENTERPRISE/admin catalog và không đưa secret thật vào tài liệu.
- [x] 6.3 [Phase 0/payment] Chạy verification tích hợp phù hợp cho backend contracts, Mongo transaction/outbox, webhook idempotency, gateway security, notification/email consumers và frontend typecheck/build; ghi từng lệnh và PASS/FAIL/NOT RUN, không chạy UI test hoặc bỏ qua lỗi mới để làm xanh.
- [x] 6.4 [Phase 0/payment] Tạo `IMPLEMENTATION_REPORT.md` trong change, liệt kê task hoàn thành, repo/file sửa, cấu hình/index cần có, lệnh kiểm tra, kết quả, giới hạn giao dịch live và quyết định còn mở; đối chiếu report với toàn bộ checkbox trước khi đánh dấu task này hoàn tất.

## Workflow follow-up

- Không tự commit, push, deploy, chạy migration dữ liệu thật hoặc archive change.
- Khi toàn bộ task hoàn tất, người dùng có thể yêu cầu review hoặc `$openspec-archive-change payos-payment-integration`; B/C review không phải điều kiện của change này.
