# Tasks

Owner chính: payment/billing integration; roadmap/storage là phần phối hợp A, frontend do owner tích hợp thực hiện. Không gán reviewer B/C; owner và người dùng đối chiếu kết quả. Đầu vào còn thiếu để mở bán tier mới: tên, giá và quota catalog do admin đặt ở task riêng; cơ chế này phải hoạt động theo cấu hình và tier chưa có giá được duyệt không được tự mở bán.

## 1. Hợp đồng và dữ liệu kỳ

- [x] 1.1 [Payment/integration] Đối chiếu `payos-payment-integration`, API hiện có và dữ liệu thật trên môi trường thử; chốt contract version mới cho quota theo kỳ, snapshot và trạng thái order trong docs/payment; xác minh các service dùng cùng `periodId` và ý nghĩa trường.
- [x] 1.2 [Payment/integration] Thêm snapshot giá VND/quota/tỷ trọng 50-30-20 và lịch sử kỳ/ledger chuyển tiếp vào `payment-service`, có index/idempotency; xác minh bằng kiểm tra snapshot không đổi khi catalog cập nhật và tổng ba bucket bằng giá trị kỳ.
- [x] 1.3 [Payment/integration] Mở rộng catalog plan cao hơn PRO theo cấu hình, ẩn khi chưa có giá/quota được duyệt; xác minh API public chỉ liệt kê tier active/visible và không tự đưa ENTERPRISE cũ ra bán.

## 2. Quota theo kỳ tại service sở hữu

- [x] 2.1 [A/roadmap] Chuyển điều kiện tạo roadmap sang bộ đếm tạo thành công theo `periodId`, giữ roadmap cũ và không hoàn lượt khi xóa; xác minh create/retry/delete/chỉnh sửa cũ và trả lý do hết quota.
- [x] 2.2 [A/storage] Chuyển upload sang `periodUploadedBytes` và `totalStoredBytes`, tính chỉ file commit thành công, xử lý reference/version/replace/delete theo contract; xác minh upload vào roadmap cũ, lỗi giữa chừng, delete không hoàn quota.
- [x] 2.3 [A/storage] Thêm giới hạn tổng storage optional, chặn upload khi cả quota kỳ hoặc tổng đã cấu hình không đủ; xác minh chưa cấu hình không áp trần mới, file cũ vẫn xem/tải/xóa khi đang vượt trần.
- [x] 2.4 [Payment/integration] Cấp và hết hạn Credit subscription theo `periodId`, giữ PURCHASE và tách grant khuyến mãi giá trị 0; xác minh chuyển kỳ một lần, consume không dùng grant cũ và Credit mua riêng không đổi.

## 3. Định giá và giữ chỗ

- [x] 3.1 [Payment/integration] Tính giá trị đã dùng/chưa dùng cho ba bucket từ snapshot và usage đã cam kết bằng VND nguyên, không có trần thời gian; xác minh chuỗi PRO → PREMIUM → tier cao hơn, usage một phần/đầy đủ/không dùng và bất biến giá trị.
- [x] 3.2 [Payment/integration + A/roadmap + A/storage] Dùng optimistic version của kỳ Payment làm hold duy nhất; các mutation quota Roadmap/Storage đi qua Payment API và debit Credit không dùng grant PRO đang bị giữ. Giữ riêng reserve/commit/release idempotent theo `operationId` cho thao tác tăng tài nguyên. Xác minh hold cạnh tranh, chống tiêu quyền lợi đã giữ và compensation khi lưu order/link lỗi.
- [x] 3.3 [Payment/integration] Chỉ tạo link PayOS sau khi giữ chỗ thành công, snapshot báo giá và thời hạn order; xác minh lỗi tạo link giải phóng giữ chỗ, không tạo order giá cũ sau usage thay đổi.

## 4. Webhook và chuyển kỳ

- [x] 4.1 [Payment/integration] Xác minh webhook/chữ ký/orderCode/số tiền/status và thực hiện đóng kỳ cũ, ledger carry, mở kỳ mới đúng một lần qua transaction/outbox; xác minh callback lặp/sai số tiền và retry không cấp trùng.
- [x] 4.2 [Payment/integration + A] Thêm reconciliation cho order thanh toán nhưng fulfillment liên service lỗi, cùng đối chiếu PayOS trước khi release order hủy/hết hạn; xác minh webhook muộn, provider timeout, compensation và `REVIEW_REQUIRED` không tự đổi giá.
- [x] 4.3 [Payment/integration] Tài liệu hóa đường ngrok `8090` → Gateway → `/payment/webhooks/payos`, return/cancel frontend local tách riêng, và cách đăng ký/cập nhật webhook URL; xác minh bằng dữ liệu mẫu có chữ ký PayOS qua `confirm-webhook` (PayOS không có sandbox). `confirm-webhook` trả `code=00`; Gateway nhận POST HTTP 200 và ghi audit `UNKNOWN_ORDER` cho orderCode 123 không tồn tại, không tạo payment/fulfillment/credit. Tunnel hiện không truy cập được; để người dùng xử lý theo chỉ đạo.

## 5. Billing và bàn giao

- [x] 5.1 [Payment/frontend] Đổi DTO/UI sang quota theo kỳ, hiện FREE/PRO/tier cao hơn khi active, usage và số dư Credit; tuân thủ `memap-frontend/DESIGN.md` và quy tắc theme/component hiện có để Billing đồng nhất toàn dự án, đẹp mắt, dễ hiểu, responsive, có hover/focus states phù hợp; xác minh `npm.cmd run type-check` và `npm.cmd run build` trong `memap-frontend` cùng trạng thái loading/error/empty (không chạy test giao diện). Build PASS; type-check toàn app đã chạy nhưng FAIL do 82 lỗi ngoài Billing/payment, báo cáo riêng.
- [x] 5.2 [Payment/frontend] Thêm báo giá upgrade ba khoản khấu trừ, tiền trả, kỳ mới dự kiến và trạng thái đang giữ chỗ/đang đối chiếu; gợi ý mua Credit hoặc nâng tier khi thiếu Credit, chỉ nâng tier khi chạm quota roadmap/upload; hoàn thiện UI nhất quán, có hover/focus và phân cấp thông tin trực quan; xác minh contract và build/type-check, không chạy test giao diện. Build PASS; không có diagnostic trong file Billing/payment; type-check toàn app FAIL vì lỗi ngoài phạm vi, báo cáo riêng.
- [x] 5.3 [Payment/integration] Đối chiếu dữ liệu kỳ cũ, storage, roadmap, Credit, order và ledger trên môi trường thử; ghi báo cáo hoàn thành tại `IMPLEMENTATION_REPORT.md` trong thư mục change, gồm repo/file sửa, lệnh kiểm tra PASS/FAIL/NOT RUN, giới hạn và quyết định còn thiếu; không chạy migration DB thật hoặc deploy chỉ vì task code xong. Đã audit chỉ đọc Mongo của local Compose dev; không ghi/sửa dữ liệu.
