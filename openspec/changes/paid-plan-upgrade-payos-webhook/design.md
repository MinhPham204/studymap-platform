# Design

## Context

Xem `proposal.md`. `payment-service` hiện sở hữu order PayOS, subscription, Credit grant và webhook; `roadmap-service` kiểm tra tổng roadmap, `storage-service` kiểm tra dung lượng từng roadmap. Billing hiện chỉ hiển thị FREE/PRO. `api-gateway` chuyển `/payment/**` vào payment-service có context path `/payment`. Main specs chưa có capability payment; các delta trước ở `payos-payment-integration` là nền tảng nhưng một số giới hạn tài nguyên phải thay thế.

## Goals / Non-Goals

**Goals:** quota theo kỳ có lịch sử và snapshot; báo giá nâng cấp bảo toàn giá trị; checkout chỉ sau giữ chỗ; PayOS webhook vào Gateway qua ngrok; đổi kỳ và cấp quyền lợi có thể retry an toàn.

**Non-Goals:** không public frontend qua ngrok, không tự động xóa file/roadmap, không chọn ngưỡng tổng storage, không triển khai màn admin catalog hoặc hoàn tiền tự động.

## Decisions

### 1. Đơn vị quyền lợi và chủ sở hữu dữ liệu

`payment-service` sở hữu kỳ, catalog snapshot, value ledger và order; `roadmap-service` sở hữu bộ đếm lượt tạo roadmap thành công theo `periodId`; `storage-service` sở hữu `periodUploadedBytes`, `totalStoredBytes` và file. API nội bộ có định danh user, `periodId`, idempotency key và xác thực service-to-service như hợp đồng hiện có. Không truy cập DB chéo. Frontend lấy quota/usage tổng hợp qua API được công bố; cần cập nhật hợp đồng DTO đồng thời các service tiêu thụ. Các thao tác không tăng quota (xem/sửa roadmap cũ, tải/xóa file) vẫn theo quyền sở hữu hiện hành.

### 2. Snapshot và sổ giá trị

Mỗi kỳ lưu `planCode`, giá VND thực trả (`periodValueVnd`), quota ba loại, tỷ trọng 50/30/20, `cashPaidVnd`, `carryInVnd`, mốc bắt đầu/kết thúc và trạng thái. `periodValueVnd = cashPaidVnd + carryInVnd`; ba bucket giá trị cộng đúng `periodValueVnd`. Dùng phép tính nguyên VND, phân bổ phần dư làm tròn cố định vào bucket cuối để tổng không lệch. Grant khuyến mãi có quota riêng và `refundableValueVnd=0`; Credit PURCHASE không nằm trong sổ này. Snapshot bất biến khi catalog đổi.

Giá trị chưa dùng ở một bucket = giá trị bucket trừ giá trị tương ứng với usage thực đã cam kết, làm tròn có quy tắc cố định và chặn trong `[0, bucketValue]`. `discountVnd = min(newPlanPriceVnd, sum(unusedPaidValueVnd))`; chỉ nhận `newPlanPriceVnd > currentPlanPriceVnd`. `dueVnd = max(0, newPlanPriceVnd - discountVnd)`. Không xét thời gian còn lại. Khi nâng cấp, một ledger entry chuyển `discountVnd` từ kỳ cũ sang `carryInVnd` kỳ mới, đồng thời khóa kỳ cũ; kỳ mới phân bổ lại toàn bộ `newPlanPriceVnd` theo snapshot mới. Bất biến đối chiếu: tiền đã trả = giá trị đã sử dụng + giá trị còn trong kỳ hoạt động + giá trị đã hết hạn hợp lệ. Dùng transaction/idempotent ledger write ở payment-service, không coi phép cộng projection là nguồn sự thật.

### 3. Kỳ và quota

Kỳ nâng cấp bắt đầu lúc fulfillment PayOS hợp lệ, kết thúc một kỳ theo đơn vị/thời lượng snapshot gói mới (múi giờ kinh doanh Asia/Ho_Chi_Minh; xử lý ngày cuối tháng theo quy tắc calendar rõ ràng). Kỳ cũ được đánh dấu `REPLACED`; không cộng quota cũ. Credit subscription cũ hết hiệu lực, Credit kỳ mới được cấp đủ đúng một lần, Credit PURCHASE không đổi. Roadmap/file cũ vẫn tồn tại nhưng không tính vào bộ đếm kỳ mới.

Roadmap chỉ tăng counter sau create thành công; delete không hoàn. Storage chỉ tăng `periodUploadedBytes` sau commit upload mới; delete không hoàn, nhưng cập nhật `totalStoredBytes` theo file thực còn lưu. Upload thay thế/versioning tính theo byte vật lý mới cam kết; reference/dedup không nhân bản vật lý không tính lại quota. Giới hạn tổng storage là cấu hình optional, mặc định không áp giới hạn mới; khi có, upload cần đồng thời thỏa quota kỳ và tổng sau upload. Với tài khoản đã vượt tổng sau đổi cấu hình, chỉ chặn upload mới và giữ dữ liệu.

### 4. Giữ chỗ và order saga

Payment-service là nguồn giữ chỗ duy nhất vì snapshot và counter quota kỳ đều được quản lý tại đây. Khi tạo order upgrade, optimistic version của `EntitlementPeriodDocument` bảo đảm chỉ một checkout đồng thời có thể giữ `reservedUpgradeOrderId`; chỉ một order upgrade PENDING được nhận cho cùng tài khoản/kỳ. Quota reserve/commit/release của Roadmap và Storage cùng gọi Payment API; API từ chối phát sinh usage mới trong lúc kỳ có hold. Credit debit bỏ qua grant PRO đang được giữ và chỉ được dùng PURCHASE nếu còn đủ. Nếu lưu order hoặc tạo link PayOS lỗi, Payment giải phóng hold theo đúng reservation key. Reservation thao tác tạo tài nguyên vẫn có `operationId` riêng để retry idempotent; không tạo thêm hold song song trong Roadmap/Storage hoặc distributed DB transaction.

Order hết hạn/hủy không được giải phóng ngay theo đồng hồ local: đối chiếu PayOS trước, duy trì trạng thái chờ đối chiếu khi provider chưa phản hồi, rồi release idempotent khi xác nhận chưa trả. Thanh toán đến muộn sau release hoặc snapshot xung đột chuyển `REVIEW_REQUIRED`, không tự đổi giá/cấp quyền lợi. Có retry/reconciliation worker và trạng thái quan sát được cho order đã trả nhưng fulfillment chưa xong. Các bước đóng kỳ, chuyển ledger, kích hoạt kỳ, phát quyền lợi/outbox mang `orderId` unique; consumer các service xử lý idempotent.

### 5. Webhook PayOS live qua ngrok

PayOS không cung cấp sandbox riêng; checkout và channel API chạy trên production. Chỉ public API Gateway `http://localhost:8090` bằng ngrok, không public frontend. Đăng ký `https://<ngrok-domain>/payment/webhooks/payos` trên channel PayOS qua Dashboard hoặc `POST /confirm-webhook`; PayOS gửi dữ liệu mẫu có chữ ký để kiểm tra callback. Dùng orderCode mẫu không khớp order trong DB để endpoint chỉ ghi nhận audit `UNKNOWN_ORDER`, không kích hoạt fulfillment. Không tạo payment link/thanh toán thật cho smoke test này. Nếu tunnel đổi, cập nhật webhook URL; sau demo, đổi URL lại theo môi trường cần dùng. Xem [PayOS test environment](https://payos.vn/docs/moi-truong-test/) và [confirm webhook API](https://payos.vn/docs/api/).

Gateway route `/payment/**` tới context path payment-service; controller webhook xác minh chữ ký, orderCode, tiền VND và trạng thái trước khi thay đổi order. Frontend local dùng return/cancel URL riêng và chỉ hiển thị trạng thái từ backend, không xác nhận tiền qua query params.

### 6. Billing và API contract

Catalog public mô tả FREE, PRO và plan cao hơn cùng giá/chu kỳ/quota; giữ ENTERPRISE ẩn nếu chưa phải tier mới. API user JWT cho current plan, quota/usage, balance, báo giá upgrade và order; API internal key cho quota reservation/commit/release. UI ghi rõ Credit mua riêng không tăng lượt roadmap hoặc GB upload. Cần đổi nhãn `maxRoadmaps` và `storageGb` để tránh frontend hiểu chúng là tổng tài nguyên. Lỗi hết quota trả mã/lý do riêng. Trước checkout hiển thị ba khoản khấu trừ, giá cuối, ngày bắt đầu/kết thúc dự kiến và trạng thái quota bị giữ.

## Risks / Trade-offs

- [Quota hiện tại là tổng tài nguyên] → chuyển hợp đồng có version, kiểm kê tài khoản hiện có trên môi trường thử; không suy luận usage lịch sử từ tổng hiện còn hoặc ghi đè dữ liệu thật.
- [Giữ chỗ xuyên service không nguyên tử] → saga có compensation, TTL, retry và đối chiếu; lock một upgrade pending/kỳ.
- [Webhook đến muộn hoặc trùng] → đối chiếu provider, order/callback idempotency và trạng thái review khi không thể tự hoàn tất.
- [Lưu file lâu dài làm tăng chi phí] → giới hạn tổng optional và telemetry `totalStoredBytes`; không đặt ngưỡng hoặc retention chưa chốt.
- [Ngrok không ổn định như domain thật] → chỉ dùng demo, theo dõi tunnel và webhook delivery; không coi return URL là xác nhận thanh toán.

## Migration Plan

1. Ghi snapshot catalog và chuẩn bị schema/index mới ở từng service; chạy đối chiếu chỉ đọc trên môi trường thử. Giữ raw lịch sử và đường rollback trước khi đổi writer.
2. Chuyển từ giới hạn tổng sang quota kỳ bằng mốc cutover rõ: kỳ mới bắt đầu sau cutover dùng bộ đếm mới; dữ liệu cũ được giữ, không tính lại lượt/byte từ số hiện tồn. Kỳ đang hoạt động cần migration/reconciliation có báo cáo, không tự seed DB thật.
3. Bật API/quota writer nội bộ, sau đó Billing/catalog và cuối cùng checkout upgrade. Đối chiếu account, order, ledger, resource counters và webhook trên môi trường thử; rollback bằng tắt checkout upgrade, giữ dữ liệu kỳ mới để xử lý thay vì xóa.

## Open Questions

- Ngưỡng tổng storage và chính sách lưu trữ lạnh/retention sẽ được quyết định riêng; cấu hình để trống cho tới khi có quyết định.
- Tên, giá và quota cụ thể của plan cao hơn PRO thuộc catalog admin; implementation dùng cấu hình mẫu không coi là giá kinh doanh đã duyệt.
