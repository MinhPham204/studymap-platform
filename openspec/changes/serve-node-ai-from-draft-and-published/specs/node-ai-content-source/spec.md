# Delta Spec

## Purpose

Tính năng AI trên node dùng đúng nội dung mà người gọi được phép và đang được xem: bản đang soạn cho người có quyền sửa, bản đã xuất bản cho người học, và phát hiện được khi nguồn đã đổi.

## ADDED Requirements

### Requirement: Nguồn node cho chat và tóm tắt theo quyền của người gọi
Hệ thống SHALL chọn nội dung node cho node chat và tóm tắt node theo quyền của người gọi tại thời điểm yêu cầu: owner hoặc người có quyền `EDIT` nhận nội dung Draft đã lưu trên server; người chỉ có quyền đọc (`VIEW` hoặc roadmap `PUBLIC`) nhận nội dung Published hiện hành. Hệ thống MUST NOT đưa nội dung Draft cho người không có quyền sửa, và MUST NOT thay nguồn đã chọn bằng nguồn khác hoặc bản lưu cũ khi node không có trong nguồn đó.

#### Scenario: Người soạn hỏi sau khi sửa bài
- **WHEN** owner hoặc người có quyền `EDIT` sửa tên và nội dung node, Draft đã được lưu, rồi hỏi chat hoặc yêu cầu tóm tắt
- **THEN** nguồn trả về là tên và nội dung mới trong Draft

#### Scenario: Người học trước khi Publish
- **WHEN** Draft đã đổi nhưng chưa Publish và người chỉ có quyền đọc hỏi cùng node
- **THEN** nguồn là nội dung Published hiện hành và không chứa chữ nào chỉ có trong Draft

#### Scenario: Người học sau khi Publish
- **WHEN** owner Publish checkpoint mới rồi người chỉ có quyền đọc hỏi node
- **THEN** nguồn là nội dung Published mới

#### Scenario: Node mới chỉ có trong Draft
- **WHEN** node được thêm trong editor, đã lưu nhưng chưa Publish
- **THEN** người soạn dùng được chat và tóm tắt cho node đó
- **AND** người chỉ đọc nhận 404 không chứa dữ liệu node, không bị trừ credit hay lượt chat

#### Scenario: Node đã xóa khỏi Draft
- **WHEN** node đã xóa trong Draft nhưng còn trong Published
- **THEN** người soạn nhận 404, còn người chỉ đọc vẫn nhận nội dung Published

#### Scenario: Roadmap chưa có Published
- **WHEN** người chỉ có quyền đọc hỏi node của roadmap chưa từng có nội dung Published nào đọc được
- **THEN** hệ thống trả 404, không dùng Draft hoặc bản lưu cũ

#### Scenario: Roadmap chưa có Draft
- **WHEN** người soạn hỏi node của roadmap chưa có Draft
- **THEN** hệ thống trả đúng nội dung mà Draft sẽ được khởi tạo từ đó (Published hiện hành, nếu không có thì nội dung roadmap lúc tạo)
- **AND** không tạo Draft

#### Scenario: Ngoài quyền
- **WHEN** người không phải owner, không có entry `VIEW`/`EDIT` trên roadmap không công khai gọi bằng đúng ID, kể cả khi họ có role `TEACHER`
- **THEN** hệ thống trả 403 trước khi tìm node, không trả tên, nội dung hay node lân cận

#### Scenario: Chưa đăng nhập hoặc roadmap đã xóa
- **WHEN** yêu cầu không có danh tính hợp lệ, hoặc roadmap đã xóa hay không tồn tại
- **THEN** hệ thống trả 401 hoặc 404 tương ứng, không trả dữ liệu

#### Scenario: Quyền sửa bị thu hồi
- **WHEN** người soạn bị hạ xuống `VIEW` rồi gửi yêu cầu tiếp theo
- **THEN** nguồn là Published

### Requirement: Ngữ cảnh lân cận cùng nguồn
Tên roadmap, tên node, quan hệ trước/sau và đoạn trích node lân cận SHALL lấy từ đúng nguồn đã chọn cho bài học đang hỏi.

#### Scenario: Cạnh và node lân cận chỉ đổi trong Draft
- **WHEN** Draft đổi cạnh, tên hoặc nội dung node lân cận nhưng chưa Publish
- **THEN** người soạn nhận ngữ cảnh mới, người chỉ đọc nhận ngữ cảnh Published, không trộn hai bên

### Requirement: Revision nhận diện nguồn và nội dung
Hệ thống SHALL gắn cho nguồn chat một revision phân biệt Draft với Published và thay đổi khi nội dung node đó thay đổi. Revision MUST giữ nguyên khi chỉ phần khác của roadmap thay đổi.

#### Scenario: Bài đổi khi đang sinh câu trả lời
- **WHEN** nội dung node trong nguồn của người hỏi đổi giữa lúc nhận câu hỏi và lúc trả lời
- **THEN** hệ thống báo nguồn đã đổi và không lưu cặp hỏi đáp

#### Scenario: Người khác sửa node khác
- **WHEN** cộng tác viên kéo thả hoặc sửa node khác trong lúc người soạn đang chat
- **THEN** revision không đổi, hội thoại giữ ngữ cảnh và không bị báo nguồn đã đổi

#### Scenario: Hai nguồn không chung hội thoại
- **WHEN** cùng một người chuyển từ nguồn Draft sang Published do đổi quyền
- **THEN** hội thoại theo nguồn mới không dùng ngữ cảnh đã tích lũy từ nguồn cũ

### Requirement: Đọc nguồn không thay đổi dữ liệu
Việc lấy nguồn cho chat và tóm tắt MUST NOT tạo hoặc sửa Draft, Published, roadmap, tiến độ hay chỉ mục tìm kiếm.

#### Scenario: Gọi nguồn nhiều lần
- **WHEN** người có quyền gọi nguồn cho roadmap có hoặc không có Draft
- **THEN** không bản ghi nào được tạo hay thay đổi

### Requirement: Knowledge check nguồn Draft dùng Draft đã lưu
Với nguồn `DRAFT`, hệ thống SHALL sinh, lưu, duyệt và xuất bản nguồn knowledge check từ Draft đã lưu trên server, chỉ cho owner là giáo viên như quyền hiện có. Xuất bản nguồn (D09) SHALL chụp graph của Draft đã lưu. Nguồn `PUBLISHED` theo phiên bản và các bản câu hỏi đã xuất bản MUST giữ nguyên.

#### Scenario: Node mới thêm hoặc vừa sửa
- **WHEN** owner thêm hoặc sửa node trong editor, đợi lưu xong rồi tạo knowledge check
- **THEN** nguồn khớp nội dung đang hiển thị và tạo, lưu, tải lại được bản nháp câu hỏi

#### Scenario: Thay đổi chưa lưu
- **WHEN** nội dung đang mở khác Draft đã lưu
- **THEN** hệ thống yêu cầu lưu và tải lại, không ghi bản nháp

#### Scenario: Bài đổi khi đang sinh
- **WHEN** nội dung node đó trong Draft đổi hoặc node bị xóa trước khi kết quả được lưu
- **THEN** không lưu kết quả như bản nháp của nguồn hiện hành

#### Scenario: Sửa node khác
- **WHEN** chỉ node khác trong roadmap đổi
- **THEN** bản nháp câu hỏi của node đang xét vẫn dùng được

#### Scenario: Bản nháp tạo trước thay đổi
- **WHEN** owner mở bản nháp câu hỏi có revision theo cơ chế cũ
- **THEN** hệ thống không coi nó là nguồn hiện hành và không tự gắn lại revision

#### Scenario: Không phải owner
- **WHEN** người có quyền `EDIT` hoặc `VIEW`, học sinh, hay giáo viên khác gọi nguồn knowledge check
- **THEN** hệ thống từ chối như hiện tại, không trả nội dung Draft

#### Scenario: Bản đã xuất bản
- **WHEN** Draft tiếp tục đổi sau khi đã xuất bản câu hỏi hoặc snapshot nguồn
- **THEN** bản đã xuất bản và snapshot cũ không đổi

### Requirement: Bản chụp knowledge check không phải bản đã xuất bản của roadmap
Bản chụp nguồn knowledge check chỉ dành cho owner. Mọi đường đọc version hoặc Published của roadmap MUST NOT trả bản chụp đó, kể cả khi roadmap chưa từng được Publish. Đường đọc bản chụp của owner MUST NOT trả version của roadmap. Dữ liệu đã lưu MUST NOT bị đổi hay xóa.

#### Scenario: Người xem trên roadmap chưa Publish
- **WHEN** roadmap chỉ có bản chụp knowledge check và người xem hoặc khách đọc Published, version mới nhất hoặc một version theo ID của bản chụp
- **THEN** hệ thống trả không tìm thấy, không có nội dung của bản chụp

#### Scenario: Version thật vẫn đọc được
- **WHEN** roadmap có version đã xuất bản và cả bản chụp knowledge check
- **THEN** người có quyền đọc nhận version đã xuất bản

#### Scenario: Owner đọc bản chụp
- **WHEN** owner liệt kê hoặc chọn bản chụp trên màn soạn học liệu
- **THEN** chỉ thấy bản chụp knowledge check, không thấy version của roadmap

### Requirement: Danh sách bài học để soạn câu hỏi theo Draft
Màn soạn học liệu của owner SHALL liệt kê node theo Draft đã lưu.

#### Scenario: Chọn node mới
- **WHEN** owner mở màn soạn học liệu sau khi thêm node trong editor
- **THEN** node mới xuất hiện với tên hiện tại và chọn được
