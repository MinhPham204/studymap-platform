# Spec Delta

## Purpose

Định nghĩa credit như các quyền lợi có nguồn và thời hạn rõ ràng, bảo đảm cấp và tiêu đúng một lần, giữ số dư mua thêm và truy vết đầy đủ mọi biến động.

## ADDED Requirements

### Requirement: Ba nguồn credit độc lập
Hệ thống SHALL theo dõi credit theo ba nguồn FREE, PRO và PURCHASE; mỗi grant SHALL lưu nguồn, số đã cấp, số còn lại, thời điểm hiệu lực/hết hạn và khóa nghiệp vụ chống cấp trùng.

#### Scenario: Hiển thị tổng và breakdown
- **WHEN** user có credit còn hiệu lực từ quyền lợi gói và PURCHASE
- **THEN** API balance trả tổng khả dụng và breakdown FREE/PRO/PURCHASE kèm thời điểm hết hạn gần nhất của từng nguồn có hạn; lịch sử trả nguồn grant cùng allocation theo từng grant

#### Scenario: Credit đã hết hạn
- **WHEN** grant FREE hoặc PRO qua thời điểm hết hạn
- **THEN** số còn lại không được tính vào tổng khả dụng và lịch sử vẫn giữ record hết hạn để truy vết

### Requirement: Cấp credit FREE theo tháng lịch Việt Nam
Hệ thống SHALL cấp 50 credit FREE tối đa một lần cho mỗi user trong mỗi tháng lịch theo `Asia/Ho_Chi_Minh`, từ 00:00 ngày 1 đến trước 00:00 ngày 1 tháng sau; credit chưa dùng không cộng dồn.

#### Scenario: User FREE nhận credit tháng mới
- **WHEN** user đang ở FREE và chưa có grant FREE cho tháng hiện tại
- **THEN** hệ thống cấp đúng 50 credit với mốc hết hạn đầu tháng kế tiếp

#### Scenario: User còn kỳ PRO hiện hành
- **WHEN** user có quyền lợi PRO còn hiệu lực trong tháng hiện tại
- **THEN** hệ thống không cấp grant FREE đồng thời cho tháng đó

#### Scenario: Request cấp FREE lặp
- **WHEN** nhiều request hoặc tiến trình đồng thời yêu cầu cấp FREE cho cùng user và cùng tháng
- **THEN** chỉ một grant được tạo và tổng credit không tăng trùng

#### Scenario: Credit FREE hết kỳ
- **WHEN** sang 00:00 ngày 1 tháng kế tiếp theo múi giờ Việt Nam
- **THEN** phần credit FREE chưa dùng của kỳ cũ hết hiệu lực và không chuyển sang kỳ mới

### Requirement: Cấp credit PRO theo kỳ đã thanh toán
Hệ thống SHALL cấp credit PRO đúng một lần sau khi payment của kỳ PRO được xác nhận; grant có hiệu lực trong kỳ PRO và phần chưa dùng hết hiệu lực khi kỳ kết thúc.

#### Scenario: Kỳ PRO được thanh toán
- **WHEN** order kỳ PRO được fulfillment lần đầu
- **THEN** hệ thống cấp lượng credit snapshot của order với thời điểm hết hạn bằng cuối kỳ PRO

#### Scenario: Webhook PRO lặp
- **WHEN** fulfillment cùng order PRO được gọi lại
- **THEN** hệ thống không tạo grant hoặc tăng số dư lần thứ hai

#### Scenario: Kỳ PRO mới
- **WHEN** user thanh toán kỳ PRO tiếp theo sau kỳ cũ
- **THEN** grant kỳ cũ không cộng dồn và hệ thống cấp grant mới theo snapshot của order mới

### Requirement: Credit mua thêm không hết hạn
Hệ thống SHALL cấp credit PURCHASE sau khi order nạp credit được fulfillment; credit này không hết hạn, được giữ khi chuyển FREE/PRO và chỉ giảm khi tiêu.

#### Scenario: Nạp credit thành công
- **WHEN** order `CREDIT_TOP_UP` được xác nhận và fulfillment
- **THEN** hệ thống tạo một grant PURCHASE với lượng credit snapshot và tham chiếu order/payment

#### Scenario: Chuyển gói
- **WHEN** user nâng từ FREE lên PRO hoặc hạ từ PRO về FREE
- **THEN** credit PURCHASE còn lại không thay đổi

### Requirement: Chỉ một quyền lợi gói hoạt động
Hệ thống SHALL chỉ cho grant thuộc quyền lợi gói hiện tại FREE hoặc PRO được sử dụng; SHALL không cấp đồng thời cả hai quyền lợi cho cùng thời điểm.

#### Scenario: FREE chuyển sang PRO
- **WHEN** PRO được kích hoạt giữa tháng
- **THEN** credit FREE chưa dùng hết hiệu lực ngay và grant PRO mới trở thành quyền lợi gói khả dụng

#### Scenario: PRO kết thúc về FREE
- **WHEN** kỳ PRO kết thúc
- **THEN** credit PRO chưa dùng hết hiệu lực và user chuyển về FREE

#### Scenario: Cấp FREE sau khi PRO kết thúc
- **WHEN** user về FREE và chưa từng nhận grant FREE trong tháng hiện tại
- **THEN** hệ thống cấp 50 credit FREE đến đầu tháng kế tiếp

#### Scenario: Đã nhận FREE trong tháng
- **WHEN** user về FREE nhưng đã có grant FREE của tháng hiện tại trước đó
- **THEN** hệ thống không cấp lại và chờ tháng kế tiếp

### Requirement: Thứ tự tiêu credit
Hệ thống SHALL ưu tiên trừ credit còn hiệu lực của quyền lợi gói hiện tại trước, rồi mới trừ PURCHASE; một tác vụ SHALL được phép phân bổ qua nhiều grant và MUST thành công toàn bộ hoặc không trừ gì.

#### Scenario: Credit gói đủ
- **WHEN** credit gói hiện tại đủ chi phí tác vụ
- **THEN** hệ thống chỉ trừ credit gói và giữ nguyên PURCHASE

#### Scenario: Credit gói thiếu
- **WHEN** credit gói còn lại nhỏ hơn chi phí nhưng tổng với PURCHASE đủ
- **THEN** hệ thống trừ hết phần cần từ credit gói rồi trừ phần còn lại từ PURCHASE trong cùng giao dịch nghiệp vụ

#### Scenario: Tổng credit không đủ
- **WHEN** tổng credit còn hiệu lực nhỏ hơn chi phí tác vụ
- **THEN** hệ thống trả lỗi insufficient credits và không thay đổi grant, balance hoặc ledger

### Requirement: AI chỉ bị giới hạn bởi credit
Hệ thống SHALL tính quyền sử dụng tác vụ AI dựa trên credit khả dụng và chi phí tác vụ; SHALL không áp thêm quota `aiGenerationsPerMonth` theo gói.

#### Scenario: User FREE còn credit mua thêm
- **WHEN** user FREE đã hết FREE credit nhưng còn PURCHASE đủ cho tác vụ AI
- **THEN** tác vụ được phép consume từ PURCHASE

### Requirement: Consume chỉ dành cho caller nội bộ được ủy quyền
Hệ thống SHALL chỉ expose consume qua `/api/v1/internal/credits/consume`, xác thực `X-Internal-Api-Key` bằng so sánh constant-time và từ chối khi secret thiếu; endpoint MUST không cho JWT người dùng thường gọi consume thay user.

#### Scenario: Caller nội bộ hợp lệ
- **WHEN** service được cấu hình tin cậy gửi credential nội bộ hợp lệ cùng command consume
- **THEN** hệ thống xử lý command cho user được chỉ định

#### Scenario: User JWT hoặc secret sai
- **WHEN** request không có credential nội bộ hợp lệ dù có JWT người dùng
- **THEN** hệ thống từ chối trước khi đọc hoặc thay đổi balance

### Requirement: Idempotency consume ràng buộc đầy đủ
Hệ thống SHALL coi `referenceId` là duy nhất toàn hệ thống và lưu fingerprint SHA-256 gồm userId, amount, feature type và description; request lặp chỉ được trả kết quả cũ khi fingerprint khớp hoàn toàn.

#### Scenario: Retry giống hệt
- **WHEN** caller gửi lại cùng `referenceId` và fingerprint
- **THEN** hệ thống trả kết quả transaction đã có và không trừ thêm credit

#### Scenario: Reference dùng lại với dữ liệu khác
- **WHEN** cùng `referenceId` được gửi với user, amount hoặc feature khác
- **THEN** hệ thống trả conflict, không tiết lộ transaction của user khác và không thay đổi số dư

### Requirement: Ledger và event nhất quán
Hệ thống SHALL ghi việc phân bổ debit trên các grant, transaction ledger và event outbox trong một ranh giới nguyên tử; dispatcher giao event ít nhất một lần với event ID ổn định và retry có backoff khi broker lỗi mà không chạy lại debit.

#### Scenario: Ghi nghiệp vụ thành công nhưng RabbitMQ tạm lỗi
- **WHEN** consume commit thành công nhưng publish broker lỗi
- **THEN** số dư và ledger vẫn nhất quán, outbox giữ event pending và hệ thống retry mà không trừ lại credit

#### Scenario: Ghi ledger thất bại
- **WHEN** không thể ghi đầy đủ grant allocation, transaction và outbox
- **THEN** toàn bộ consume rollback và caller nhận lỗi

### Requirement: Lịch sử credit truy vết nguồn
Hệ thống SHALL cho chủ tài khoản xem lịch sử credit phân trang, gồm grant/usage/expiration, nguồn FREE/PRO/PURCHASE, reference/order an toàn và allocation của một tác vụ qua các nguồn.

#### Scenario: Tác vụ dùng hai nguồn
- **WHEN** một consume dùng credit gói và PURCHASE
- **THEN** lịch sử thể hiện một nghiệp vụ usage với các allocation nguồn tương ứng mà không nhân đôi chi phí

#### Scenario: User khác xem lịch sử
- **WHEN** user yêu cầu lịch sử của tài khoản không thuộc mình
- **THEN** hệ thống từ chối và không tiết lộ ledger
