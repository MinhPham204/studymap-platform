# Spec Delta

## Purpose

Định nghĩa vòng đời quyền lợi FREE/PRO sau thanh toán, hành vi hạ cấp an toàn và trải nghiệm nhắc người dùng thanh toán lại mà không gây lặp phiền nhiễu.

## ADDED Requirements

### Requirement: Kích hoạt PRO sau payment
Hệ thống SHALL kích hoạt kỳ PRO chỉ sau khi order kỳ PRO được xác nhận và fulfillment, dùng thời hạn/quyền lợi snapshot; không có tự động gia hạn hoặc tự động thu tiền.

#### Scenario: Payment PRO thành công
- **WHEN** order PRO được fulfillment đúng một lần
- **THEN** hệ thống tạo hoặc chuyển subscription sang PRO ACTIVE với period start/end từ order và cấp quyền lợi kỳ đó

#### Scenario: Payment chưa xác nhận
- **WHEN** order còn PENDING hoặc chỉ có return URL phía client
- **THEN** subscription hiện tại không được nâng lên PRO

### Requirement: Gia hạn bằng order mới
Hệ thống SHALL yêu cầu user tạo và thanh toán order mới cho mỗi kỳ PRO tiếp theo; payment của kỳ mới chỉ được áp dụng một lần và không làm mất thời gian còn lại một cách âm thầm.

#### Scenario: Thanh toán lại sau khi hết hạn
- **WHEN** user có PRO đã hết hạn thanh toán order kỳ mới
- **THEN** hệ thống bắt đầu kỳ PRO mới từ thời điểm fulfillment theo thời hạn snapshot

#### Scenario: Thanh toán khi PRO còn hiệu lực
- **WHEN** user đang có PRO ACTIVE tạo order kỳ mới
- **THEN** API thể hiện rõ effective period dự kiến và không tạo hai kỳ active chồng lấn

### Requirement: Hết hạn PRO trở về FREE
Hệ thống SHALL chuyển PRO hết kỳ về FREE, hết hiệu lực quyền lợi/credit PRO và giữ nguyên credit PURCHASE; việc chuyển trạng thái SHALL idempotent.

#### Scenario: Đến cuối kỳ PRO
- **WHEN** thời điểm hiện tại đạt `currentPeriodEnd`
- **THEN** subscription trở về FREE, quyền lợi PRO ngừng áp dụng và quy tắc cấp FREE tháng hiện tại được thực thi

#### Scenario: Tiến trình hết hạn chạy lặp
- **WHEN** job hoặc request đồng thời xử lý cùng một kỳ hết hạn
- **THEN** hệ thống chỉ tạo một transition, một bộ notification và không cấp credit trùng

### Requirement: Tài nguyên vượt hạn mức sau hạ cấp
Hệ thống SHALL giữ và cho user xem tài nguyên đã tạo khi hạ cấp làm số lượng/dung lượng vượt giới hạn FREE; SHALL chặn tạo hoặc tăng thêm loại tài nguyên đang vượt giới hạn cho tới khi user giảm mức dùng hoặc nâng cấp.

#### Scenario: Xem tài nguyên cũ
- **WHEN** user FREE có tài nguyên được tạo từ thời PRO vượt hạn mức hiện tại
- **THEN** user vẫn xem được tài nguyên và dữ liệu không bị tự xóa

#### Scenario: Tạo thêm khi đã vượt hạn mức
- **WHEN** user yêu cầu tạo/tải thêm tài nguyên thuộc loại đang vượt giới hạn FREE
- **THEN** hệ thống từ chối với lý do hạn mức và cung cấp hướng xử lý/nâng cấp phù hợp

#### Scenario: Thao tác không làm tăng mức dùng
- **WHEN** user chỉnh sửa hoặc xóa tài nguyên cũ mà không tăng loại hạn mức đang vượt
- **THEN** hệ thống cho phép nếu user có quyền nghiệp vụ tương ứng

### Requirement: Trạng thái giới hạn gói có hợp đồng thống nhất
Hệ thống SHALL cung cấp plan limits/effective entitlements từ backend để frontend và service sở hữu tài nguyên áp dụng cùng một kết quả; trạng thái vượt hạn mức được xác định bởi service sở hữu usage hiện tại, không từ thông tin không có trong payment service; dữ liệu SHALL không phụ thuộc route không tồn tại hoặc metadata của payment provider.

#### Scenario: Frontend đọc hạn mức hiện hành
- **WHEN** user đã đăng nhập mở trang billing hoặc tính năng bị giới hạn
- **THEN** frontend nhận plan hiện hành, period, limits và trạng thái vượt hạn mức từ API đã công bố

### Requirement: Tạo nhắc hết hạn đúng một lần
Hệ thống SHALL tạo một email và một notification trong app cho mỗi kỳ PRO vừa hết hạn, với khóa idempotent theo user và kỳ; retry gửi MUST không tạo thông báo trùng.

#### Scenario: Kỳ PRO hết hạn
- **WHEN** subscription chuyển từ PRO sang FREE lần đầu cho một kỳ
- **THEN** hệ thống lên lịch/gửi một email và tạo một notification trong app kèm đường dẫn thanh toán lại

#### Scenario: Kênh gửi tạm lỗi
- **WHEN** email hoặc notification service tạm lỗi
- **THEN** hệ thống giữ yêu cầu pending và retry kênh lỗi mà không gửi trùng kênh đã thành công

### Requirement: Panel nhắc thanh toán lại
Frontend SHALL hiển thị panel nhắc thanh toán cho user có kỳ PRO đã hết hạn và reminder chưa bị từ chối hoặc snooze; panel SHALL có hành động “Thanh toán”, “Nhắc lại sau” và “Không gia hạn”.

#### Scenario: Chọn Thanh toán
- **WHEN** user chọn “Thanh toán”
- **THEN** frontend đưa user tới luồng chọn kỳ PRO/tạo order và panel phản ánh trạng thái thanh toán đang xử lý

#### Scenario: Chọn Nhắc lại sau
- **WHEN** user chọn “Nhắc lại sau”
- **THEN** backend lưu `snoozedUntil` sau 24 giờ và panel không hiện lại khi refresh, gọi API, mở tab hoặc đăng nhập lại trước mốc đó

#### Scenario: Hết 24 giờ snooze
- **WHEN** user mở web sau `snoozedUntil` mà chưa thanh toán hoặc từ chối gia hạn
- **THEN** panel được phép hiển thị lại

#### Scenario: Chọn Không gia hạn
- **WHEN** user chọn “Không gia hạn”
- **THEN** backend ngừng panel và các reminder tiếp theo cho kỳ đã hết hạn đó mà không xóa tài nguyên, credit PURCHASE hoặc tài khoản

### Requirement: Giao diện billing đồng nhất StudyMap
Frontend SHALL dùng design system, token, typography, spacing và component hiện có; các card, nút và hành động tương tác SHALL có trạng thái hover/focus/active rõ ràng, dễ hiểu và phù hợp với toàn bộ StudyMap.

#### Scenario: Tương tác bằng chuột và bàn phím
- **WHEN** user di chuột, focus bằng bàn phím hoặc kích hoạt hành động trên billing, top-up hay reminder panel
- **THEN** giao diện thể hiện trạng thái tương tác nhất quán, không làm mất khả năng đọc hoặc nhận biết hành động chính

### Requirement: Trạng thái payment result lấy từ backend
Frontend SHALL hiển thị trang success/cancel/pending dựa trên order status do backend trả; SHALL không coi query parameter từ payOS là bằng chứng đã kích hoạt gói hoặc cộng credit.

#### Scenario: Redirect thành công nhưng webhook chậm
- **WHEN** user trở về trang success trong lúc order vẫn PENDING
- **THEN** giao diện hiển thị đang xác nhận và có thể poll trạng thái an toàn thay vì báo đã cấp quyền lợi

#### Scenario: Order đã fulfillment
- **WHEN** backend trả FULFILLED
- **THEN** giao diện hiển thị quyền lợi/số dư cập nhật và không yêu cầu xử lý payment lần nữa
