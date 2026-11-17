# Spec Delta

## Purpose

Cho phép người dùng đăng ký gói trả phí bằng thẻ qua nhà cung cấp thanh toán thẻ (Stripe sandbox). Gói tự gia hạn mỗi kỳ, có thể hủy cuối kỳ, cập nhật thẻ và nâng cấp. Quyền lợi gói vẫn do payment-service cấp theo snapshot kỳ và không trùng với kênh PayOS.

## ADDED Requirements

### Requirement: Kênh thẻ bật theo cấu hình
Hệ thống SHALL chỉ mở kênh thanh toán thẻ cho gói khi cấu hình bật kênh này. Catalog gói và trạng thái subscription SHALL cho biết kênh nào đang khả dụng. Khi kênh thẻ tắt, mọi luồng PayOS hiện có MUST hoạt động như trước.

#### Scenario: Kênh thẻ tắt
- **WHEN** cấu hình kênh thẻ tắt và user gọi đăng ký gói với kênh thẻ
- **THEN** API từ chối với mã lỗi "tính năng chưa khả dụng", không gọi nhà cung cấp và luồng PayOS không đổi

#### Scenario: Kênh thẻ bật
- **WHEN** cấu hình kênh thẻ bật
- **THEN** catalog gói trả phí liệt kê cả kênh thẻ và kênh PayOS; gói FREE và gói Credit không có kênh thẻ

### Requirement: Chỉ dùng môi trường sandbox
Kênh thẻ MUST chỉ chạy với key test/sandbox của nhà cung cấp. Service MUST không bật kênh thẻ khi key có dạng live hoặc khi thiếu key hoặc webhook secret, và MUST không ghi key hay secret vào log hoặc response.

#### Scenario: Cấu hình key live
- **WHEN** kênh thẻ bật nhưng secret key là key live
- **THEN** service không bật kênh thẻ, ghi lỗi cấu hình không chứa giá trị key và các luồng khác vẫn chạy

#### Scenario: Thiếu webhook secret
- **WHEN** kênh thẻ bật nhưng thiếu webhook secret
- **THEN** kênh thẻ không khả dụng và API đăng ký bằng thẻ trả lỗi "tính năng chưa khả dụng"

### Requirement: Đăng ký gói bằng thẻ
User đã đăng nhập SHALL đăng ký được gói trả phí bằng thẻ. Hệ thống tạo order từ catalog tin cậy, dùng giá và quyền lợi theo snapshot order, rồi trả về URL trang thanh toán của nhà cung cấp. Thông tin thẻ MUST không đi qua backend hay frontend MeMap.

#### Scenario: Tạo phiên thanh toán thành công
- **WHEN** user đang ở FREE chọn PRO với kênh thẻ
- **THEN** API trả URL thanh toán của nhà cung cấp và một order PENDING mang snapshot giá VND, chu kỳ và quyền lợi của PRO

#### Scenario: Gói không hợp lệ hoặc không trả phí
- **WHEN** user chọn FREE, gói ẩn hoặc mã gói không tồn tại với kênh thẻ
- **THEN** API từ chối với lỗi gói không hợp lệ và không tạo order hay phiên thanh toán

#### Scenario: Nhà cung cấp lỗi khi tạo phiên
- **WHEN** nhà cung cấp trả lỗi hoặc timeout khi tạo phiên thanh toán
- **THEN** order không còn ở trạng thái chờ thanh toán mồ côi, user nhận lỗi có thể thử lại và không có quyền lợi nào được cấp

#### Scenario: Yêu cầu lặp cùng request key
- **WHEN** client gửi lại cùng request key đăng ký trong lúc order còn PENDING
- **THEN** API trả lại cùng order và cùng URL thanh toán, không tạo phiên mới

### Requirement: Quyền truy cập subscription thẻ
Các API đăng ký, hủy, bật lại gia hạn, mở trang quản lý thẻ và nâng cấp MUST yêu cầu JWT của user. Các API này MUST chỉ thao tác trên subscription và customer của chính user đó.

#### Scenario: Không đăng nhập
- **WHEN** request không có JWT hợp lệ
- **THEN** API trả 401 và không gọi nhà cung cấp

#### Scenario: Không lộ subscription người khác
- **WHEN** user A mở trang quản lý thẻ hoặc hủy gia hạn
- **THEN** hệ thống chỉ dùng customer và subscription gắn với user A, không nhận định danh customer hay subscription từ client

### Requirement: Kích hoạt kỳ chỉ sau webhook đã xác minh
Hệ thống SHALL chỉ kích hoạt hoặc gia hạn kỳ gói khi nhận event thanh toán hóa đơn thành công từ webhook đã xác minh chữ ký và đối chiếu được với order hoặc subscription của user. Số tiền và tiền tệ phải khớp snapshot. Quyền lợi kỳ SHALL theo quy tắc fulfillment, snapshot và Credit grant hiện có.

#### Scenario: Thanh toán lần đầu thành công
- **WHEN** webhook xác nhận hóa đơn đầu tiên đã trả đúng số tiền VND của order
- **THEN** order FULFILLED, subscription ACTIVE với kênh thẻ, kỳ mới có quyền lợi và Credit theo snapshot; Credit PURCHASE không đổi

#### Scenario: Số tiền hoặc tiền tệ không khớp
- **WHEN** hóa đơn đã trả có số tiền hoặc tiền tệ khác snapshot order
- **THEN** hệ thống không cấp quyền lợi và chuyển order sang REVIEW_REQUIRED

#### Scenario: Return URL không phải xác nhận
- **WHEN** trình duyệt quay về trang kết quả với query params báo thành công nhưng chưa có webhook hợp lệ
- **THEN** trang kết quả hiển thị trạng thái đang xử lý lấy từ backend và quyền lợi chưa được cấp

### Requirement: Webhook xác minh chữ ký và idempotent
Endpoint webhook kênh thẻ MUST từ chối request có chữ ký sai, thiếu hoặc quá hạn. Mỗi event MUST được xử lý tối đa một lần. Event đến lặp hoặc sai thứ tự MUST không cấp trùng quyền lợi và không làm trạng thái subscription lùi về giá trị cũ.

#### Scenario: Chữ ký không hợp lệ
- **WHEN** webhook có chữ ký sai hoặc không có chữ ký
- **THEN** endpoint trả 400, không đổi order, subscription hay Credit

#### Scenario: Event gửi lặp
- **WHEN** nhà cung cấp gửi lại cùng event thanh toán hóa đơn
- **THEN** endpoint trả 2xx, không tạo thêm kỳ, payment record hay Credit grant

#### Scenario: Event đến sai thứ tự
- **WHEN** event cập nhật subscription cũ đến sau event mới hơn
- **THEN** trạng thái lưu trong hệ thống phản ánh trạng thái mới nhất của subscription tại nhà cung cấp

#### Scenario: Event không đối chiếu được
- **WHEN** event hợp lệ nhưng không gắn được với user, order hay subscription nào
- **THEN** hệ thống ghi audit, không cấp quyền lợi và trả 2xx để nhà cung cấp không gửi lại vô hạn

### Requirement: Tự gia hạn mỗi kỳ
Với subscription thẻ ACTIVE chưa đặt hủy cuối kỳ, mỗi hóa đơn gia hạn đã thanh toán SHALL tạo đúng một kỳ mới. Kỳ mới có mốc bắt đầu/kết thúc theo kỳ của hóa đơn và quyền lợi theo snapshot giá đã ký kết. User MUST không phải tạo order thủ công cho kỳ tiếp theo.

#### Scenario: Gia hạn thành công
- **WHEN** đến cuối kỳ và webhook xác nhận hóa đơn gia hạn đã trả
- **THEN** kỳ cũ kết thúc, kỳ mới ACTIVE có quyền lợi và Credit subscription mới; Credit subscription kỳ cũ hết hiệu lực theo quy tắc hiện có

#### Scenario: Catalog đổi giá giữa chừng
- **WHEN** admin đổi giá gói PRO trong catalog khi user đang có subscription thẻ
- **THEN** kỳ hiện tại giữ nguyên snapshot; lần đổi giá chỉ áp cho subscription thẻ tạo sau thời điểm đổi

#### Scenario: Không có nhắc thanh toán lại
- **WHEN** subscription thẻ sắp hết kỳ và chưa đặt hủy cuối kỳ
- **THEN** hệ thống không hiển thị panel nhắc thanh toán lại dành cho kỳ PayOS

### Requirement: Gia hạn thất bại
Khi hóa đơn gia hạn không thu được tiền, hệ thống SHALL chuyển subscription sang PAST_DUE, không cấp kỳ mới và báo user cập nhật thẻ. Nếu thu tiền thành công trong thời gian nhà cung cấp còn thử lại, kỳ mới SHALL được cấp đúng một lần. Nếu nhà cung cấp hủy subscription sau khi hết lượt thử, tài khoản SHALL theo quy tắc hết hạn về FREE.

#### Scenario: Thẻ bị từ chối khi gia hạn
- **WHEN** webhook báo hóa đơn gia hạn thanh toán thất bại
- **THEN** subscription PAST_DUE, Billing hiển thị cảnh báo kèm lối cập nhật thẻ và không có quyền lợi kỳ mới

#### Scenario: Thanh toán lại thành công
- **WHEN** user cập nhật thẻ và hóa đơn đang thử lại được thanh toán
- **THEN** subscription ACTIVE và đúng một kỳ mới được cấp theo kỳ của hóa đơn

#### Scenario: Hết lượt thử
- **WHEN** nhà cung cấp hủy subscription sau khi hết lượt thử
- **THEN** khi qua `currentPeriodEnd` tài khoản về FREE, quyền lợi gói ngừng áp dụng và Credit PURCHASE giữ nguyên

### Requirement: Hủy gia hạn vào cuối kỳ
User SHALL đặt hủy gia hạn cho subscription thẻ của mình. Quyền lợi giữ nguyên tới `currentPeriodEnd`, không phát sinh hóa đơn gia hạn và không hoàn tiền tự động. Trước khi kỳ kết thúc, user SHALL bật lại gia hạn được.

#### Scenario: Hủy cuối kỳ
- **WHEN** user ACTIVE kênh thẻ gọi hủy gia hạn
- **THEN** subscription đánh dấu hủy cuối kỳ, vẫn ACTIVE với quyền lợi hiện tại và Billing hiển thị ngày kết thúc

#### Scenario: Bật lại gia hạn
- **WHEN** user đã đặt hủy cuối kỳ gọi bật lại trước `currentPeriodEnd`
- **THEN** cờ hủy cuối kỳ bị gỡ và kỳ tiếp theo được gia hạn tự động

#### Scenario: Kỳ kết thúc sau khi hủy
- **WHEN** thời điểm hiện tại đạt `currentPeriodEnd` của subscription đã đặt hủy
- **THEN** tài khoản về FREE theo quy tắc hết hạn hiện có và không có hóa đơn mới

#### Scenario: Không có subscription thẻ
- **WHEN** user FREE hoặc đang có kỳ PayOS gọi hủy gia hạn
- **THEN** API trả lỗi không có subscription tự gia hạn và không đổi dữ liệu

### Requirement: Cập nhật phương thức thanh toán
User có subscription thẻ SHALL mở được trang quản lý của nhà cung cấp để cập nhật thẻ và xem hóa đơn. Trang này MUST không cho đổi gói, vì đổi gói phải đi qua báo giá nâng cấp của MeMap.

#### Scenario: Mở trang quản lý thẻ
- **WHEN** user có subscription thẻ yêu cầu quản lý thẻ
- **THEN** API trả URL trang quản lý có hiệu lực ngắn, gắn với customer của chính user

#### Scenario: User chưa có customer
- **WHEN** user chưa từng đăng ký bằng thẻ yêu cầu quản lý thẻ
- **THEN** API trả lỗi không có subscription tự gia hạn

### Requirement: Nâng cấp gói cho subscription thẻ
User có subscription thẻ ACTIVE SHALL nâng cấp lên gói giá cao hơn theo đúng báo giá "giá trị chưa dùng" và cơ chế giữ chỗ hiện có. Nhà cung cấp chỉ được thu số tiền đúng bằng giá cuối của báo giá. Kỳ mới SHALL bắt đầu khi webhook xác nhận thanh toán và từ đó gia hạn theo giá gói mới.

#### Scenario: Nâng cấp thành công
- **WHEN** user PRO kênh thẻ xác nhận báo giá lên PREMIUM và thẻ thanh toán thành công
- **THEN** nhà cung cấp thu đúng giá cuối của báo giá, kỳ cũ đóng, giá trị chuyển đúng một lần và kỳ PREMIUM mới bắt đầu với đầy đủ quyền lợi

#### Scenario: Thanh toán nâng cấp thất bại
- **WHEN** thẻ bị từ chối khi thanh toán nâng cấp
- **THEN** subscription giữ gói và kỳ cũ, giữ chỗ được giải phóng đúng một lần và không còn khoản khấu trừ treo ở nhà cung cấp

#### Scenario: Gói không cao hơn
- **WHEN** user kênh thẻ yêu cầu đổi sang gói cùng hoặc thấp giá
- **THEN** API từ chối và không đổi subscription tại nhà cung cấp

#### Scenario: Nâng cấp khi đang PAST_DUE hoặc đã đặt hủy
- **WHEN** subscription thẻ đang PAST_DUE hoặc đang đặt hủy cuối kỳ
- **THEN** API từ chối nâng cấp kèm lý do cần cập nhật thẻ hoặc bật lại gia hạn trước

### Requirement: Không trùng kênh quản lý quyền lợi gói
Mỗi tài khoản MUST chỉ có một kênh quản lý quyền lợi gói tại một thời điểm. Người đang có kỳ PayOS trả phí còn hiệu lực MUST không mở được subscription thẻ. Người có subscription thẻ chưa kết thúc MUST không mua được kỳ gói hay nâng cấp qua PayOS. Mua Credit qua PayOS vẫn được phép.

#### Scenario: Đang có kỳ PayOS đăng ký bằng thẻ
- **WHEN** user có kỳ PRO PayOS còn hiệu lực gọi đăng ký gói bằng thẻ
- **THEN** API từ chối kèm lý do đang có gói thanh toán bằng kênh khác và ngày kỳ hiện tại kết thúc

#### Scenario: Đang có subscription thẻ mua kỳ PayOS
- **WHEN** user có subscription thẻ chưa kết thúc tạo order kỳ gói hoặc order nâng cấp PayOS
- **THEN** API từ chối và không tạo payment link PayOS

#### Scenario: Đang có subscription thẻ mua Credit
- **WHEN** user có subscription thẻ mua gói Credit qua PayOS
- **THEN** order Credit được tạo như hiện tại
