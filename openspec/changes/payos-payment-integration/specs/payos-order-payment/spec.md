# Spec Delta

## Purpose

Định nghĩa luồng order và thu tiền VND qua payOS có thể đối chiếu, chống xử lý trùng và chỉ cấp đúng quyền lợi đã được snapshot khi người dùng tạo order.

## ADDED Requirements

### Requirement: Catalog thanh toán công khai
Hệ thống SHALL cho phép khách chưa đăng nhập xem các gói FREE/PRO và gói nạp credit đang bán, với giá VND, thời hạn và quyền lợi do backend cung cấp; ENTERPRISE SHALL không xuất hiện trong catalog bán.

#### Scenario: Khách xem catalog
- **WHEN** khách chưa đăng nhập yêu cầu catalog
- **THEN** hệ thống trả các mục đang active/visible bằng VND mà không yêu cầu JWT

#### Scenario: Enterprise bị ẩn
- **WHEN** catalog nội bộ còn định nghĩa ENTERPRISE nhưng gói chưa được mở bán
- **THEN** API công khai không trả ENTERPRISE

### Requirement: Tạo order từ catalog tin cậy
Hệ thống SHALL yêu cầu đăng nhập để tạo order `PRO_PERIOD` hoặc `CREDIT_TOP_UP`, lấy giá và quyền lợi từ catalog server, rồi lưu snapshot bất biến của order; client MUST không được quyết định số tiền hoặc lượng credit.

#### Scenario: Tạo order mua kỳ PRO
- **WHEN** người dùng đã đăng nhập chọn một kỳ PRO đang bán
- **THEN** hệ thống tạo order PENDING chứa user, loại order, giá VND, kỳ hạn, credit và quyền lợi snapshot

#### Scenario: Tạo order nạp credit
- **WHEN** người dùng đã đăng nhập chọn một gói nạp credit đang bán
- **THEN** hệ thống tạo order PENDING chứa giá VND và lượng credit snapshot

#### Scenario: Client sửa giá
- **WHEN** request chứa giá hoặc quyền lợi khác catalog server
- **THEN** hệ thống bỏ qua dữ liệu không tin cậy hoặc từ chối request và không tạo order sai giá

### Requirement: Tạo payment link payOS
Hệ thống SHALL tạo payment link payOS live cho order PENDING bằng `orderCode` duy nhất, số tiền snapshot, mô tả hợp lệ, `returnUrl`, `cancelUrl` và thời điểm hết hạn; key payOS MUST chỉ tồn tại trong cấu hình bí mật phía server.

#### Scenario: Tạo link thành công
- **WHEN** order hợp lệ chưa có link còn hiệu lực
- **THEN** hệ thống lưu `orderCode`, `paymentLinkId`, checkout URL và trả checkout URL cho đúng chủ order

#### Scenario: PayOS từ chối tạo link
- **WHEN** payOS trả lỗi hoặc rate limit
- **THEN** order không được đánh dấu PAID/FULFILLED và API trả lỗi có thể xử lý hoặc thử lại

### Requirement: Webhook là nguồn xác nhận thanh toán
Hệ thống SHALL chỉ xác nhận thanh toán sau khi webhook payOS có signature hợp lệ và dữ liệu được đối chiếu đúng order; `returnUrl` và query parameter phía trình duyệt SHALL chỉ dùng để hiển thị/truy vấn trạng thái.

#### Scenario: Webhook hợp lệ
- **WHEN** webhook hợp lệ có `orderCode`, số tiền và trạng thái thành công khớp order PENDING
- **THEN** hệ thống ghi payment PAID và kích hoạt fulfillment của order

#### Scenario: Signature không hợp lệ
- **WHEN** webhook không vượt qua xác minh signature
- **THEN** hệ thống trả lỗi, không đổi order và không cấp credit hoặc gói

#### Scenario: Số tiền không khớp
- **WHEN** webhook hợp lệ về chữ ký nhưng số tiền hoặc `orderCode` không khớp snapshot order
- **THEN** hệ thống ghi nhận sự cố để đối soát, không fulfillment order và không cấp quyền lợi

#### Scenario: Return URL báo thành công trước webhook
- **WHEN** trình duyệt quay về `returnUrl` với trạng thái thành công nhưng order chưa được webhook xác nhận
- **THEN** giao diện hiển thị trạng thái đang xác nhận và không tự cấp quyền lợi

### Requirement: Fulfillment đúng một lần
Hệ thống SHALL xử lý một order đã thanh toán đúng một lần dù webhook bị gửi lặp, đến muộn hoặc được xử lý đồng thời; kết quả fulfillment SHALL truy vết tới order và payment gốc.

#### Scenario: Webhook lặp
- **WHEN** webhook của cùng `orderCode` hoặc giao dịch payOS được nhận nhiều lần
- **THEN** hệ thống trả acknowledgement phù hợp và chỉ tạo một payment, một lần cấp quyền lợi và một tập event nghiệp vụ

#### Scenario: Webhook đến sau khi order hết link
- **WHEN** webhook thanh toán thành công hợp lệ đến sau thời điểm link hết hạn nhưng giao dịch thực tế đã thành công
- **THEN** hệ thống đối chiếu trạng thái payOS, fulfillment đúng một lần nếu giao dịch hợp lệ và không dựa riêng vào trạng thái link cục bộ

#### Scenario: Order đã fulfillment nhận dữ liệu mâu thuẫn
- **WHEN** callback sau đó có số tiền hoặc giao dịch khác với payment đã fulfillment
- **THEN** hệ thống giữ kết quả đã xác nhận, ghi sự cố đối soát và không cấp thêm quyền lợi

### Requirement: Tra cứu và hủy order chưa thanh toán
Hệ thống SHALL cho chủ order xem trạng thái hiện hành và hủy payment link còn PENDING; việc hủy SHALL không hoàn tiền và không ảnh hưởng order đã thanh toán.

#### Scenario: Chủ order hủy link PENDING
- **WHEN** chủ order yêu cầu hủy trước khi thanh toán
- **THEN** hệ thống hủy link payOS, cập nhật order CANCELLED và không fulfillment

#### Scenario: Người khác truy cập order
- **WHEN** user khác yêu cầu xem hoặc hủy order không thuộc mình
- **THEN** hệ thống từ chối mà không tiết lộ dữ liệu order

### Requirement: Lịch sử thanh toán an toàn
Hệ thống SHALL trả lịch sử thanh toán phân trang qua DTO chỉ cho chủ dữ liệu, gồm thông tin cần hiển thị như loại mua, số tiền VND, trạng thái, thời gian và mã tham chiếu an toàn; response MUST không lộ key, signature hoặc dữ liệu nội bộ nhạy cảm.

#### Scenario: Người dùng xem lịch sử của mình
- **WHEN** user đã đăng nhập yêu cầu lịch sử payment
- **THEN** hệ thống chỉ trả payment/order thuộc user đó qua DTO ổn định, có loại order và product snapshot cho PRO/top-up cùng amount VND nhưng không lộ transaction reference, paymentLinkId, webhook data hoặc trường nội bộ

#### Scenario: Không đăng nhập xem lịch sử
- **WHEN** khách chưa đăng nhập yêu cầu lịch sử payment
- **THEN** hệ thống từ chối truy cập

### Requirement: Đối soát order chưa fulfillment
Hệ thống SHALL định kỳ truy vấn payment link payOS cho order PENDING hoặc PAID chưa fulfillment để phục hồi khi webhook chậm/gián đoạn, đối chiếu orderCode, paymentLinkId và amount, rồi dùng chung fulfillment idempotent với webhook.

#### Scenario: PayOS xác nhận đã thanh toán
- **WHEN** tiến trình đối soát tìm thấy order PENDING nhưng payOS trả trạng thái PAID cùng số tiền khớp
- **THEN** hệ thống ghi payment và fulfillment qua cùng cơ chế đúng một lần như webhook

#### Scenario: PayOS vẫn chờ hoặc đã hủy
- **WHEN** payOS trả PENDING hoặc CANCELLED
- **THEN** hệ thống đồng bộ trạng thái tương ứng và không cấp quyền lợi

#### Scenario: Dữ liệu đối soát không khớp order
- **WHEN** orderCode, paymentLinkId hoặc amount trả về không khớp order snapshot
- **THEN** hệ thống chuyển order sang REVIEW_REQUIRED và không cấp quyền lợi
