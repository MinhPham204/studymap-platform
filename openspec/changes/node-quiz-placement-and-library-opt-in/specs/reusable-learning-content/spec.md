# Spec Delta

## MODIFIED Requirements

### Requirement: Thư viện nội dung dùng lại

Giáo viên MUST có thư viện Quiz, Assignment và Flashcard thuộc quyền sở hữu. Asset tạo trực tiếp trong thư viện MUST được liệt kê để dùng lại. Asset tạo thủ công tại nơi gắn MUST được lưu bền vững ở nơi đó trước khi giáo viên được hỏi có đưa vào thư viện hay không; từ chối lưu vào thư viện MUST không gỡ asset khỏi nơi gắn. Chỉ asset đã chọn lưu vào thư viện và asset legacy còn hợp lệ mới xuất hiện trong danh sách tìm kiếm để dùng lại.

#### Scenario: Tạo Quiz tại node
- **WHEN** giáo viên tạo Quiz tại node N trong Draft
- **THEN** Quiz được gắn vào N; sau khi lưu thành công, giáo viên được chọn có đưa nó vào thư viện dùng lại hay không

#### Scenario: Tạo Quiz tại node nhưng không lưu vào thư viện
- **WHEN** giáo viên tạo và gắn Quiz Q vào node N của Draft thành công rồi chọn không lưu vào thư viện
- **THEN** Draft N giữ Q, Q không xuất hiện trong tìm kiếm thư viện, và giáo viên vẫn quản lý Q từ N

#### Scenario: Tạo Quiz tại node rồi lưu vào thư viện
- **WHEN** giáo viên tạo và gắn Quiz Q vào node N của Draft thành công rồi chọn lưu vào thư viện
- **THEN** Q xuất hiện trong thư viện của giáo viên và vẫn gắn vào N; không sinh thêm asset ID

#### Scenario: Đóng câu hỏi sau khi gắn
- **WHEN** Quiz đã gắn thành công nhưng giáo viên đóng hoặc mất kết nối trước khi chọn lưu vào thư viện
- **THEN** Quiz vẫn gắn tại node, mặc định không được liệt kê để dùng lại, và giáo viên có thể thêm nó vào thư viện sau

#### Scenario: Tạo trực tiếp trong thư viện
- **WHEN** giáo viên tạo Quiz/Assignment/Flashcard từ trang Content Library
- **THEN** asset được liệt kê trong thư viện nhưng chưa được gắn vào node nào cho tới khi giáo viên chọn đích

#### Scenario: Dùng lại Flashcard
- **WHEN** giáo viên gắn Flashcard đã lưu trong thư viện vào node của roadmap khác
- **THEN** hai nơi dùng cùng asset nhưng giữ attachment độc lập

#### Scenario: Node sai hoặc trái quyền
- **WHEN** người gọi gắn asset trái quyền hoặc gắn bất kỳ Quiz/Assignment/Flashcard vào node không thuộc Draft/Published thích hợp
- **THEN** hệ thống từ chối và không để attachment hoặc placement mồ côi

### Requirement: Bổ sung Quiz/Assignment riêng cho lớp

Giáo viên có quyền lớp MUST được tạo hoặc chọn Quiz, Assignment và Flashcard tại một node của Published hiện hành cho một allocation. Placement mới ở scope `ROADMAP` của allocation MUST bị từ chối cho cả ba loại. Placement riêng MUST không sửa Draft hoặc Published chung.

#### Scenario: Hai lớp cùng roadmap
- **WHEN** giáo viên thêm Quiz Q tại node N chỉ cho lớp 1
- **THEN** lớp 1 thấy Q ở N, lớp 2 không thấy, Published chung không đổi

#### Scenario: Quiz lớp thiếu node
- **WHEN** giáo viên tạo hoặc gắn Quiz, Assignment hoặc Flashcard riêng lớp với scope `ROADMAP`, không có node hoặc node không còn trong Published hiện hành
- **THEN** hệ thống từ chối trước khi tạo placement và nêu yêu cầu chọn node hợp lệ

#### Scenario: Node không còn trong Published
- **WHEN** giáo viên gắn một trong ba loại vào node không tồn tại trong Published hiện hành
- **THEN** hệ thống từ chối thay vì tìm node ở Draft

#### Scenario: Người không quản lý lớp
- **WHEN** người gọi không có quyền với allocation
- **THEN** hệ thống từ chối và không tiết lộ placement riêng

#### Scenario: Thay bài riêng của lớp bằng bản sao
- **WHEN** giáo viên thay Assignment A tại placement của lớp 1 bằng asset bản sao B và xác nhận
- **THEN** lớp 1 thấy B và nhận thông báo, lớp 2 cùng roadmap không đổi; Draft, Published chung và bài nộp cũ của A giữ nguyên

#### Scenario: Flashcard riêng lớp
- **WHEN** giáo viên gắn Flashcard F tại node N chỉ cho lớp 1
- **THEN** học sinh lớp 1 thấy F ở N, lớp 2 không thấy F và Published chung không đổi

## ADDED Requirements

### Requirement: Hoạt động mới của roadmap gắn vào node

Quiz, Assignment và Flashcard mới dùng chung trong roadmap MUST có một `nodeId` thuộc Draft khi gắn vào Draft; cả ba không được gắn ở scope `ROADMAP`. Giáo viên MUST xem được nơi gắn và biết học sinh chỉ thấy activity sau Publish.

#### Scenario: Tạo từ editor node
- **WHEN** giáo viên chọn node N, tạo Quiz, Assignment hoặc Flashcard thủ công và lưu/gắn thành công
- **THEN** Draft có attachment tương ứng tại N; Published hiện hành vẫn giữ nội dung trước đó cho tới Publish

#### Scenario: Chọn Quiz có sẵn
- **WHEN** giáo viên tìm Quiz, Assignment hoặc Flashcard Q đã lưu trong thư viện và gắn Q vào node N của Draft
- **THEN** N tham chiếu Q qua attachment mới, Q giữ asset ID và nội dung cũ

#### Scenario: Không có node hợp lệ
- **WHEN** giáo viên gửi yêu cầu gắn một trong ba loại ở scope `ROADMAP` hoặc với `nodeId` không thuộc Draft
- **THEN** hệ thống từ chối và không tạo attachment

#### Scenario: Tạo hoạt động ở trang xem roadmap
- **WHEN** giáo viên bấm tạo Quiz, Assignment hoặc Flashcard từ trang xem roadmap mà chưa chọn node
- **THEN** giao diện yêu cầu chọn node rồi mới cho tạo/gắn; không báo activity đã được gắn chỉ vì nó có `roadmapId`

### Requirement: Tìm và gắn asset đã lưu theo đúng phạm vi

Giao diện editor, lớp và Content Library MUST cho giáo viên tìm asset đã lưu trong thư viện theo tên và loại, chọn một kết quả, xem đích node và allocation nếu có rồi xác nhận gắn. Kết quả tìm kiếm MUST chỉ gồm asset mà giáo viên có quyền dùng; gắn lại MUST giữ cùng asset ID.

#### Scenario: Nhiều kết quả và phân trang
- **WHEN** giáo viên tìm một Quiz đã lưu vượt quá trang kết quả đầu
- **THEN** giao diện vẫn tìm/chọn được Quiz đó bằng tìm kiếm hoặc phân trang; không giới hạn ngầm ở 100 asset đầu

#### Scenario: Gắn Quiz vào lớp
- **WHEN** giáo viên chọn Quiz Q đã lưu, allocation A và node N trong Published
- **THEN** preview nêu lớp và node N; xác nhận thành công tạo placement riêng A tham chiếu Q, không sửa Draft hoặc Published chung

#### Scenario: Gắn Assignment và Flashcard vào lớp
- **WHEN** giáo viên chọn Assignment hoặc Flashcard đã lưu, allocation A và node N trong Published
- **THEN** preview nêu lớp và node N; xác nhận thành công tạo placement riêng A tham chiếu asset cùng ID, không sửa Draft hoặc Published chung

#### Scenario: Quyền thay đổi trước xác nhận
- **WHEN** giáo viên mất quyền với asset, roadmap hoặc allocation sau khi chọn kết quả tìm kiếm
- **THEN** thao tác gắn bị từ chối, giao diện báo lỗi đúng đích và không lộ nội dung riêng ngoài quyền

### Requirement: Asset được gắn nhưng chưa vào thư viện vẫn quản lý được

Asset do giáo viên tạo và gắn nhưng không đưa vào thư viện MUST còn đường mở từ nơi gắn để xem, sửa theo quy tắc copy-on-edit và thêm vào thư viện sau. Bỏ khỏi thư viện MUST chỉ đổi khả năng tìm để dùng lại, không xóa asset, attachment, placement hoặc evidence.

#### Scenario: Thêm vào thư viện sau
- **WHEN** giáo viên mở Quiz chưa lưu thư viện từ node đang gắn và chọn thêm vào thư viện
- **THEN** Quiz xuất hiện trong tìm kiếm thư viện mà node vẫn tham chiếu cùng asset ID

#### Scenario: Bỏ khỏi thư viện khi đang dùng
- **WHEN** giáo viên bỏ một Quiz đang dùng khỏi danh sách thư viện
- **THEN** Quiz không còn trong tìm kiếm để gắn mới nhưng Draft/Published/placement, lượt làm và snapshot cũ không đổi

### Requirement: Assignment nhận bài nộp văn bản hoặc file được cấp quyền

Assignment ở node MUST cho phép giáo viên chọn kiểu trả lời văn bản hoặc nộp file. Với bài nộp file, hệ thống MUST nhận các định dạng được cấu hình hợp lệ gồm tài liệu Word, bảng tính Excel, mã nguồn và gói project, kiểm tra loại/kích thước/quyền ở server trước khi lưu tham chiếu file vào submission. Người không có quyền với bài nộp MUST không thể tải file. Hệ thống MUST không thực thi file được nộp.

#### Scenario: Nộp bảng tính hoặc mã nguồn
- **WHEN** học sinh có quyền nộp file XLSX hoặc file mã nguồn/gói project hợp lệ cho Assignment kiểu file
- **THEN** submission lưu file ID và metadata, giáo viên có quyền có thể tải để xem bài

#### Scenario: Loại file hoặc quyền không hợp lệ
- **WHEN** người gọi tải file vượt giới hạn, loại không được phép hoặc đọc file submission ngoài quyền
- **THEN** server từ chối và không tạo bài nộp hợp lệ hoặc không trả nội dung file

#### Scenario: Bài trả lời văn bản
- **WHEN** học sinh nộp nội dung cho Assignment kiểu văn bản
- **THEN** submission giữ nội dung và snapshot liên quan mà không yêu cầu file
