# Spec Delta

## Purpose

Quy định quyền lợi được cấp và tiêu trong từng kỳ gói trả phí, đồng thời bảo toàn roadmap, file và Credit mua riêng qua các lần gia hạn hoặc đổi gói.

## ADDED Requirements

### Requirement: Snapshot quyền lợi từng kỳ
Hệ thống SHALL lưu giá VND thực trả, quota Credit, byte upload, lượt tạo roadmap, tỷ trọng giá trị 50/30/20 theo plan và mốc kỳ tại lúc mua; sửa catalog sau đó MUST không thay đổi kỳ đã mua.

#### Scenario: Admin sửa catalog
- **WHEN** giá hoặc quota catalog thay đổi sau khi một kỳ được mua
- **THEN** kỳ cũ và giao dịch nâng cấp dựa trên kỳ đó vẫn dùng snapshot đã lưu

### Requirement: Credit subscription theo kỳ
Hệ thống SHALL cấp đầy đủ Credit của kỳ mới đúng một lần, làm hết hiệu lực Credit subscription của kỳ cũ khi nâng cấp thành công, và giữ Credit mua riêng không hết hạn. Quyền lợi tặng/khuyến mãi MUST có nguồn riêng và mặc định không có giá trị khấu trừ.

#### Scenario: Kích hoạt kỳ mới
- **WHEN** thanh toán kỳ mới được xác nhận và quyền lợi được cấp
- **THEN** Credit kỳ mới khả dụng; Credit mua riêng giữ nguyên

#### Scenario: Nâng cấp kỳ cũ
- **WHEN** kỳ mới thay thế kỳ cũ
- **THEN** Credit subscription còn dư của kỳ cũ không còn tiêu được và không được tính hai lần

### Requirement: Lượt tạo roadmap theo kỳ
Hệ thống SHALL đếm số lần tạo roadmap thành công trong kỳ của chủ sở hữu, không đếm tổng roadmap hiện có; xóa roadmap MUST không hoàn lượt đã dùng.

#### Scenario: Tạo và xóa roadmap
- **WHEN** user tạo thành công rồi xóa một roadmap trong cùng kỳ
- **THEN** kỳ đó vẫn ghi nhận một lượt đã dùng

#### Scenario: Roadmap cũ
- **WHEN** kỳ mới bắt đầu và user xem hoặc sửa roadmap kỳ trước
- **THEN** roadmap còn tồn tại và không tiêu hao lượt tạo kỳ mới

#### Scenario: Hết lượt
- **WHEN** user yêu cầu tạo roadmap mới sau khi hết quota kỳ
- **THEN** hệ thống từ chối tạo và trả giới hạn cùng hướng nâng cấp phù hợp

### Requirement: Byte upload mới theo kỳ
Hệ thống SHALL chỉ tăng `periodUploadedBytes` khi upload file mới được ghi nhận thành công; xóa file MUST không giảm bộ đếm này. Upload vào roadmap cũ dùng quota kỳ hiện tại; tham chiếu lại file vật lý không tạo bản sao MUST không tiêu quota.

#### Scenario: Upload vào roadmap cũ
- **WHEN** user upload file mới vào roadmap tạo trong kỳ trước
- **THEN** byte của file được ghi vào kỳ đang hoạt động, không vào kỳ cũ

#### Scenario: Xóa file
- **WHEN** user xóa file đã upload trong kỳ
- **THEN** `totalStoredBytes` giảm theo dữ liệu thực còn lưu nhưng `periodUploadedBytes` không giảm

#### Scenario: Upload lỗi hoặc vượt quota
- **WHEN** upload không hoàn tất hoặc kích thước được tính vượt quota kỳ
- **THEN** hệ thống không ghi nhận byte quota đã dùng và không công bố file như upload thành công

### Requirement: Giới hạn tổng Storage bổ sung
Hệ thống SHALL theo dõi `totalStoredBytes` và có thể áp giới hạn tổng qua cấu hình; giới hạn tổng MUST không thay thế quota upload theo kỳ, MUST không tự xóa file cũ, và khi chưa cấu hình SHALL không áp một ngưỡng tổng mới.

#### Scenario: Vượt giới hạn tổng đã cấu hình
- **WHEN** upload mới làm vượt giới hạn tổng của tài khoản
- **THEN** upload bị từ chối, còn file cũ vẫn xem, tải xuống và xóa được

#### Scenario: Chưa cấu hình giới hạn tổng
- **WHEN** không có ngưỡng tổng được cấu hình
- **THEN** hệ thống vẫn áp quota upload kỳ mà không tự đặt ngưỡng tổng cố định

### Requirement: Lịch sử quota không bị tính lại
Hệ thống SHALL giữ lịch sử kỳ, lượt tạo, byte upload, Credit và tài nguyên còn lưu để số đã dùng không bị giảm do xóa, nâng cấp hoặc thay đổi catalog.

#### Scenario: Kỳ cũ kết thúc
- **WHEN** kỳ cũ kết thúc hoặc bị thay thế
- **THEN** roadmap/file cũ được giữ, usage kỳ cũ bất biến và kỳ mới bắt đầu với quota đầy đủ
