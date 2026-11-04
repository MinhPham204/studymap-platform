# Spec Delta

## ADDED Requirements

### Requirement: Thao tác Quiz của giáo viên theo ngữ cảnh node
Menu cấp roadmap của giáo viên MUST không hiển thị `Create Quiz` hoặc `View Quizzes`; giáo viên có quyền MUST có thể tạo và xem Quiz ở node tương ứng hoặc qua Content Library. Người học MUST tiếp tục xem/làm Quiz được gắn vào node theo quyền hiện có. Áp dụng F04–F05.

#### Scenario: Giáo viên mở menu roadmap
- **WHEN** owner hoặc người được chia sẻ quyền sửa/xem mở menu cấp roadmap
- **THEN** menu không có `Create Quiz` và `View Quizzes`, còn hành động Edit Draft hợp lệ vẫn dùng được

#### Scenario: Người học mở node có Quiz
- **WHEN** người học có quyền mở node Published chứa Quiz
- **THEN** người học vẫn thấy Quiz và truy cập luồng học hiện có

#### Scenario: Giáo viên không có quyền node
- **WHEN** người dùng không có quyền sửa Draft yêu cầu tạo hoặc gắn Quiz tại node
- **THEN** hệ thống từ chối và không tạo attachment

### Requirement: Learning activities được phân theo ba tab
Node Workspace của Draft MUST có ba tab `Quiz`, `Assignment`, `Flashcard`; mỗi tab MUST chỉ trình bày activity đã gắn và thao tác tìm, chọn, tạo, gắn phù hợp loại đó. Chuyển tab MUST giữ dữ liệu đã gắn và không tự thay Draft. Áp dụng F04–F05.

#### Scenario: Node có nhiều loại activity
- **WHEN** node có Quiz, Assignment và Flashcard
- **THEN** mỗi activity chỉ xuất hiện trong tab đúng loại, với số lượng và trạng thái rõ ràng

#### Scenario: Tìm và gắn asset
- **WHEN** giáo viên chọn tab Quiz, tìm một Quiz đã lưu và gắn vào node Draft hợp lệ
- **THEN** Draft nhận attachment Quiz tại node đó và các tab khác không đổi

#### Scenario: Tìm kiếm lỗi hoặc không có kết quả
- **WHEN** việc tìm asset trong tab thất bại hoặc không có kết quả
- **THEN** tab hiển thị lỗi hoặc trạng thái rỗng đúng thực tế, không gắn nhầm asset

### Requirement: Trạng thái thư viện của activity tại node phải đúng
Activity đã được liệt kê trong Content Library MUST không hiển thị `Add to library`; activity chưa liệt kê MUST có thể được thêm bởi giáo viên có quyền. UI MUST cập nhật trạng thái sau khi lưu thành công và MUST giữ trạng thái cũ khi lưu thất bại. Áp dụng F04–F05.

#### Scenario: Asset đã ở thư viện
- **WHEN** activity gắn vào node đã có trạng thái liệt kê trong Content Library
- **THEN** UI hiển thị trạng thái đã lưu và không cho thêm lặp

#### Scenario: Thêm vào thư viện thành công
- **WHEN** giáo viên thêm activity chưa liệt kê vào thư viện thành công
- **THEN** activity hiện trạng thái đã lưu mà attachment Draft không thay đổi

#### Scenario: Thêm vào thư viện thất bại
- **WHEN** lời gọi thêm vào thư viện bị từ chối hoặc lỗi
- **THEN** UI báo lỗi và vẫn cho biết activity chưa được liệt kê

### Requirement: Biên soạn Quiz không đặt lịch ở cấp asset
Luồng tạo Quiz từ Draft node và Content Library MUST dùng form nhất quán và MUST không yêu cầu hay hiển thị Start/End. Trang biên tập câu hỏi của Quiz tạo từ các luồng này MUST không đặt Start/End ở cấp asset. Hệ thống MUST không tự gán deadline lớp hoặc xóa dữ liệu ngày legacy khi chỉnh các trường khác. Áp dụng F04–F05; D14 không được quyết định tại đây.

#### Scenario: Tạo Quiz trong Draft node
- **WHEN** giáo viên tạo Quiz tại node Draft với thông tin hợp lệ
- **THEN** form không có Start/End, Quiz được tạo và gắn vào node mà không đặt lịch lớp

#### Scenario: Tạo Quiz trong Content Library
- **WHEN** giáo viên tạo Quiz trong Content Library và mở trình biên tập câu hỏi
- **THEN** form tạo và màn biên tập dùng cấu trúc thống nhất với luồng node, không hỏi Start/End

#### Scenario: Quiz cũ có ngày
- **WHEN** Quiz legacy có Start/End và giáo viên sửa trường khác được phép sửa
- **THEN** hệ thống giữ nguyên giá trị ngày đã lưu, không diễn giải thành deadline lớp và không xóa ngầm

### Requirement: Content Library hiển thị tổng số asset theo loại
Khi mở Content Library, UI MUST tải tổng số asset đã liệt kê cho Quiz, Assignment và Flashcard trong phạm vi quyền người dùng, độc lập với tab và từ khóa tìm kiếm. UI MUST cập nhật tổng sau thay đổi trạng thái thư viện và MUST phân biệt đang tải/lỗi với số không. Áp dụng F04–F05.

#### Scenario: Mở thư viện lần đầu
- **WHEN** giáo viên mở Content Library mà chưa chọn từng tab
- **THEN** cả ba loại hiển thị tổng đúng của asset đã liệt kê sau khi tải xong

#### Scenario: Lọc danh sách
- **WHEN** giáo viên tìm kiếm trong tab Quiz
- **THEN** danh sách Quiz được lọc nhưng tổng Quiz, Assignment và Flashcard không đổi theo từ khóa

#### Scenario: Thêm hoặc bỏ asset khỏi thư viện
- **WHEN** giáo viên tạo asset trong thư viện, thêm asset đã gắn hoặc bỏ asset khỏi thư viện thành công
- **THEN** tổng của loại liên quan được làm mới theo dữ liệu đã lưu

#### Scenario: Tải tổng thất bại
- **WHEN** API tổng số của một loại thất bại hoặc người dùng không có quyền
- **THEN** loại đó hiển thị trạng thái lỗi/không khả dụng, không hiển thị số 0 như dữ liệu xác nhận và không lộ asset của người khác

### Requirement: Chỉ tạo Quiz sau khi lưu câu hỏi hợp lệ đầu tiên
Quiz khởi tạo từ node editor hoặc Content Library MUST chỉ được lưu khi giáo viên gửi ít nhất một câu hỏi hợp lệ bằng thao tác Save. Lần lưu đầu MUST tạo Quiz cùng các câu hỏi được gửi; node editor MUST đồng thời gắn Quiz vào đúng node Draft. Rời luồng trước khi lưu thành công MUST không tạo Quiz, câu hỏi hoặc attachment.

#### Scenario: Tạo Quiz tại node rồi lưu câu hỏi hợp lệ
- **WHEN** giáo viên nhập metadata Quiz ở node, nhập ít nhất một câu hỏi hợp lệ và bấm Save
- **THEN** hệ thống tạo Quiz, lưu câu hỏi và gắn Quiz vào node Draft trong một giao dịch; editor chuyển sang Quiz đã lưu

#### Scenario: Tạo Quiz trong Content Library rồi lưu câu hỏi hợp lệ
- **WHEN** giáo viên nhập metadata Quiz trong Content Library, nhập ít nhất một câu hỏi hợp lệ và bấm Save
- **THEN** hệ thống tạo Quiz đã liệt kê trong thư viện cùng câu hỏi trong một giao dịch; editor chuyển sang Quiz đã lưu

#### Scenario: Câu hỏi đầu chưa hợp lệ hoặc chưa bấm Save
- **WHEN** giáo viên chưa hoàn thành một câu hỏi hợp lệ hoặc chưa bấm Save
- **THEN** Quiz chưa được lưu, chưa được liệt kê/gắn, và không xuất hiện trong các số đếm/thư viện

#### Scenario: Rời trang trước lần lưu đầu
- **WHEN** giáo viên quay lại, đóng tab hoặc đóng trình duyệt trước khi lưu câu hỏi đầu tiên
- **THEN** không có Quiz, câu hỏi hoặc attachment được tạo; nếu còn trạng thái chưa lưu thì điều hướng trong ứng dụng cảnh báo trước khi bỏ dữ liệu tạm

#### Scenario: Lần lưu đầu thất bại
- **WHEN** request lưu Quiz cùng câu hỏi đầu tiên thất bại
- **THEN** giao dịch không để lại Quiz, câu hỏi, trạng thái thư viện hoặc attachment; dữ liệu nhập tạm còn trên trang để thử lại
