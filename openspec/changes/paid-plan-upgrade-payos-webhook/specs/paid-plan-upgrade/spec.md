# Spec Delta

## Purpose

Cho phép giáo viên nâng lên gói trả phí cao hơn bằng PayOS, khấu trừ quyền lợi đã trả tiền nhưng chưa dùng và chuyển sang kỳ mới mà không nhân đôi giá trị.

## ADDED Requirements

### Requirement: Giá nâng cấp theo quyền lợi chưa dùng
Hệ thống SHALL tính khấu trừ từ giá trị trả tiền còn lại của Credit, byte upload và lượt tạo roadmap theo tỷ trọng snapshot của kỳ cũ; SHALL không dùng trần thời gian. Giá nâng cấp SHALL là `max(0, giá snapshot gói mới - khấu trừ)` và chỉ áp dụng khi gói mới có giá cao hơn, khấu trừ không vượt giá gói mới.

#### Scenario: Nâng cấp gần cuối kỳ chưa dùng quyền lợi
- **WHEN** user còn một ngày của kỳ cũ và chưa dùng quyền lợi trả tiền
- **THEN** báo giá phản ánh toàn bộ giá trị trả tiền còn lại, không giảm theo ngày còn lại

#### Scenario: Quyền lợi đã dùng và được tặng
- **WHEN** user đã dùng một phần quota hoặc có quota tặng/khuyến mãi
- **THEN** phần đã dùng không được khấu trừ và phần tặng mặc định có giá trị khấu trừ bằng 0

#### Scenario: Gói không cao hơn
- **WHEN** user yêu cầu luồng upgrade tới gói cùng hoặc thấp giá
- **THEN** hệ thống từ chối tạo order nâng cấp

### Requirement: Bảo toàn giá trị qua nâng cấp liên tiếp
Hệ thống SHALL ghi riêng tiền mới thanh toán và giá trị chuyển từ kỳ cũ; tổng hai phần bằng giá trị được phân bổ cho kỳ mới. Giá trị chuyển MUST bị xóa khỏi kỳ cũ và MUST không vượt giá trị thực trả còn lại qua mọi lần nâng cấp.

#### Scenario: PRO tới PREMIUM tới gói cao hơn
- **WHEN** user nâng cấp liên tiếp và tiêu một phần quyền lợi trong mỗi kỳ
- **THEN** tổng tiền đã trả bằng giá trị đã tiêu cộng giá trị còn lại trong kỳ đang hoạt động, trừ phần hết hạn hợp lệ; không có giá trị nào được chuyển hai lần

### Requirement: Giữ chỗ trước checkout
Hệ thống SHALL giữ chỗ quyền lợi trả tiền được định giá trên cùng snapshot order trước khi tạo payment link; quyền lợi đã giữ MUST không còn khả dụng cho các thao tác tiêu quota cho đến khi order kết thúc an toàn. Một tài khoản/kỳ MUST không có hơn một order upgrade đang chờ.

#### Scenario: Giữ chỗ thành công
- **WHEN** Payment-service giữ quyền lợi trên snapshot kỳ hiện tại
- **THEN** hệ thống tạo link PayOS theo giá snapshot và hiển thị khoản khấu trừ, giá thanh toán, quyền lợi kỳ mới

#### Scenario: Không thể tạo order hoặc payment link
- **WHEN** lưu order hoặc tạo link PayOS lỗi sau khi Payment-service giữ quyền lợi
- **THEN** không giữ hold mồ côi; hệ thống giải phóng đúng reservation key và cho phép thử lại an toàn

#### Scenario: Hai yêu cầu nâng cấp đồng thời
- **WHEN** hai request cùng tài khoản/kỳ tới đồng thời
- **THEN** optimistic version của kỳ cho tối đa một request giữ chỗ thành công; request còn lại nhận trạng thái xung đột

#### Scenario: Tài nguyên bị giữ trong lúc checkout
- **WHEN** Roadmap hoặc Storage gọi Payment API để tiêu quota, hoặc người dùng dùng Credit PRO trong lúc upgrade đang chờ
- **THEN** Payment không cấp reservation/khấu trừ từ nguồn PRO đã giữ; Credit mua riêng vẫn dùng được

### Requirement: Webhook xác nhận và chuyển kỳ
Hệ thống SHALL chỉ đóng kỳ cũ và mở kỳ mới sau khi xác minh webhook PayOS, đối chiếu orderCode, số tiền, trạng thái và snapshot; fulfillment MUST idempotent, kể cả webhook gửi lặp hoặc retry sau lỗi liên service.

#### Scenario: Thanh toán hợp lệ
- **WHEN** PayOS xác nhận order upgrade đúng số tiền và chữ ký
- **THEN** kỳ cũ đóng, giá trị còn lại chuyển đúng một lần và kỳ mới bắt đầu từ thời điểm nâng cấp được xác nhận với đầy đủ quyền lợi

#### Scenario: Webhook lặp
- **WHEN** PayOS gửi lại cùng giao dịch
- **THEN** trạng thái và quyền lợi không được chuyển/cấp lần hai

#### Scenario: Webhook sai hoặc không hợp lệ
- **WHEN** chữ ký, orderCode hoặc số tiền không khớp
- **THEN** hệ thống không cấp quyền lợi và đánh dấu giao dịch để kiểm tra phù hợp

### Requirement: Order chưa thành công và đối chiếu
Hệ thống SHALL giải phóng giữ chỗ sau hủy hoặc hết hạn chỉ khi đã đối chiếu an toàn trạng thái PayOS; thanh toán đến muộn hoặc lỗi một service MUST đi vào retry/reconciliation, không âm thầm đổi giá hoặc báo đã cấp quyền lợi.

#### Scenario: Hủy hoặc hết hạn chưa thanh toán
- **WHEN** trạng thái PayOS xác nhận order không được thanh toán
- **THEN** giữ chỗ được giải phóng đúng một lần và kỳ cũ tiếp tục khả dụng nếu chưa hết hạn

#### Scenario: Thanh toán thành công nhưng cấp quyền lợi gián đoạn
- **WHEN** một service lỗi sau khi PayOS xác nhận tiền
- **THEN** order thể hiện trạng thái đang xử lý, retry cùng định danh và không cấp trùng

### Requirement: Billing hướng dẫn đúng nhu cầu
Frontend SHALL phân biệt mua Credit riêng với nâng gói; khi Credit thiếu SHALL trình bày cả hai lựa chọn, khi quota roadmap/upload chạm giới hạn SHALL gợi ý gói cao hơn và không mô tả mua Credit như cách tăng quota tài nguyên.

#### Scenario: Hết Credit khi PRO còn hạn
- **WHEN** giáo viên không đủ Credit AI
- **THEN** Billing cho so sánh mua Credit và nâng gói cao hơn cùng giá/quyền lợi rõ ràng

#### Scenario: Chạm quota upload hoặc tạo roadmap
- **WHEN** giáo viên đạt quota kỳ của một tài nguyên
- **THEN** UI giải thích quota đã dùng và dẫn tới gói có quota cao hơn
