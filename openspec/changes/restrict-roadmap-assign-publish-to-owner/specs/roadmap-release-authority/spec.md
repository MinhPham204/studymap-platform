# Spec Delta

## Purpose

Xác định ai được đưa nội dung roadmap tới người học qua giao vào lớp và thay đổi Published, và phạm vi còn lại của người đồng biên soạn.

## ADDED Requirements

### Requirement: Chỉ chủ roadmap được giao roadmap vào lớp mình phụ trách
Hệ thống MUST chỉ tạo lượt giao mới khi người gọi vừa là chủ lớp vừa là chủ của roadmap được giao. Quyền `EDIT` hoặc `VIEW` trên roadmap MUST NOT đủ để giao, kể cả giao cho nhóm trong lớp. Khi từ chối, hệ thống MUST không tạo lượt giao.

#### Scenario: Chủ roadmap giao vào lớp của mình
- **WHEN** giảng viên là chủ lớp và chủ roadmap đã có Published giao roadmap cho lớp hoặc một nhóm của lớp
- **THEN** hệ thống tạo lượt giao

#### Scenario: Người đồng biên soạn giao vào lớp của mình
- **WHEN** chủ lớp chỉ có quyền `EDIT` trên roadmap yêu cầu giao roadmap đó
- **THEN** hệ thống từ chối và không tạo lượt giao

#### Scenario: Chủ roadmap giao vào lớp của người khác
- **WHEN** chủ roadmap không phải chủ lớp yêu cầu giao roadmap vào lớp đó
- **THEN** hệ thống từ chối và không tạo lượt giao

### Requirement: Lượt giao đã có được giữ nguyên
Quy tắc chủ sở hữu MUST chỉ áp dụng khi tạo lượt giao mới. Lượt giao đã có, kể cả khi chủ lớp không phải chủ roadmap, MUST giữ định danh, quyền đọc của học sinh, tiến độ và kết quả; chủ lớp MUST tiếp tục quản lý được phần riêng của lớp.

#### Scenario: Học sinh đọc lượt giao cũ
- **WHEN** học sinh thuộc lớp có lượt giao cũ do người đồng biên soạn tạo mở roadmap
- **THEN** hệ thống trả Published hiện hành và tiến độ của đúng lượt giao

#### Scenario: Chủ lớp quản lý lượt giao cũ
- **WHEN** chủ lớp không phải chủ roadmap sửa hạn hoặc thêm bài riêng cho lượt giao cũ
- **THEN** hệ thống chấp nhận theo quy tắc quản lý lớp hiện hành và không đổi Published chung

#### Scenario: Chủ roadmap Publish nội dung mới
- **WHEN** chủ roadmap Publish sau khi roadmap có lượt giao cũ ở lớp của giảng viên khác và lượt giao ở lớp của mình
- **THEN** cả hai lượt giao đọc Published mới, tiến độ và bài riêng của mỗi lớp vẫn tách biệt

### Requirement: Cấu hình điều kiện video trên Published thuộc chủ roadmap
Hệ thống MUST chỉ cho chủ roadmap thay đổi điều kiện xem video của Quiz gắn trên Published chung. Cấu hình cho bài riêng của lớp MUST tiếp tục theo quyền chủ lớp.

#### Scenario: Người đồng biên soạn sửa điều kiện trên Published
- **WHEN** người chỉ có quyền `EDIT` yêu cầu đổi điều kiện video của Quiz trên Published
- **THEN** hệ thống từ chối và giữ nguyên cấu hình

#### Scenario: Chủ lớp sửa điều kiện của bài riêng
- **WHEN** chủ lớp đổi điều kiện video của Quiz đặt riêng cho lượt giao của lớp
- **THEN** hệ thống lưu cấu hình cho lượt giao đó và không đổi Published chung

### Requirement: Quyền EDIT giới hạn ở Draft
Người có quyền `EDIT` MUST tiếp tục đọc và sửa Draft, cấu hình điều kiện video trên Draft, xem Published và nhân bản roadmap. Bản nhân bản MUST thuộc sở hữu của người tạo và tuân theo cùng quy tắc chủ sở hữu.

#### Scenario: Người đồng biên soạn sửa Draft
- **WHEN** người có quyền `EDIT` sửa Draft
- **THEN** hệ thống lưu Draft, Published và các lớp không đổi

#### Scenario: Giao bản nhân bản
- **WHEN** người đồng biên soạn nhân bản roadmap, Publish bản sao và giao vào lớp mình
- **THEN** hệ thống cho phép vì người đó là chủ bản sao, roadmap nguồn không đổi

### Requirement: Giao diện phản ánh quyền chủ roadmap
Giao diện MUST chỉ hiện nút Publish và điều khiển thay đổi Published chung cho chủ roadmap. Trình soạn MUST cho người đồng biên soạn biết chỉ chủ roadmap được Publish. Khi chưa xác định được chủ sở hữu, giao diện MUST không hiện các điều khiển đó.

#### Scenario: Người đồng biên soạn mở trình soạn
- **WHEN** người có quyền `EDIT` không phải chủ mở trình soạn roadmap
- **THEN** không có nút Publish, có thông báo chỉ chủ roadmap được Publish và Draft vẫn sửa được

#### Scenario: Chủ roadmap mở trình soạn
- **WHEN** chủ roadmap mở trình soạn
- **THEN** nút Publish dùng được như trước
