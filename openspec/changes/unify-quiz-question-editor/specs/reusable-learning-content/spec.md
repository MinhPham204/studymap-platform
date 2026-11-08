# Spec Delta

## ADDED Requirements

### Requirement: Luồng tạo Quiz thống nhất giữa thư viện, roadmap và node Draft
Quiz tạo từ Content Library, roadmap Draft hoặc node Draft MUST dùng cùng form thông tin trong dialog nổi và cùng trình tự chuyển sang biên tập câu hỏi. Form MUST có cùng trường, nhãn, validation và trạng thái tương tác, không yêu cầu Start/End. Bước chuyển sang câu hỏi MUST chưa tạo Quiz, câu hỏi hoặc attachment.

#### Scenario: Hoàn thành form thông tin ở ba nơi
- **WHEN** giáo viên nhập thông tin Quiz hợp lệ ở Content Library, roadmap Draft hoặc node Draft rồi chọn tiếp tục tới câu hỏi
- **THEN** các luồng mở cùng giao diện biên tập câu hỏi với thông tin đã nhập, chưa tạo asset hay attachment

#### Scenario: Mở form thông tin Quiz
- **WHEN** giáo viên chọn tạo Quiz ở Content Library, khu vực activity cấp roadmap hoặc Learning Resource của node Draft
- **THEN** form thông tin mở trong dialog nổi trên ngữ cảnh hiện tại, không chèn form vào luồng nội dung trang hoặc panel node

#### Scenario: Bỏ dở trước lần lưu đầu
- **WHEN** giáo viên rời một trong ba luồng trước khi Save ít nhất một câu hỏi hợp lệ thành công
- **THEN** không có Quiz, câu hỏi hoặc attachment mới được tạo; điều hướng trong ứng dụng cảnh báo khi có dữ liệu chưa lưu

#### Scenario: Lưu Quiz tạo từ thư viện
- **WHEN** giáo viên Save Quiz có ít nhất một câu hỏi hợp lệ từ Content Library và server xác nhận thành công
- **THEN** Quiz và các câu hỏi được tạo, Quiz xuất hiện trong thư viện và chưa tự gắn vào roadmap hoặc node

#### Scenario: Lưu Quiz tạo tại roadmap
- **WHEN** giáo viên Save Quiz có ít nhất một câu hỏi hợp lệ từ khu vực activity cấp roadmap Draft
- **THEN** Quiz và câu hỏi được tạo, Quiz xuất hiện trong thư viện và được gắn vào đúng roadmap Draft với scope ROADMAP

#### Scenario: Lưu Quiz tạo từ node
- **WHEN** giáo viên Save Quiz có ít nhất một câu hỏi hợp lệ từ Learning Resource của node Draft và server xác nhận thành công
- **THEN** Quiz và các câu hỏi được tạo, Quiz xuất hiện trong thư viện và được gắn vào đúng node Draft đã chọn

### Requirement: Form tạo Assignment trong dialog nổi
Form tạo Assignment từ Content Library hoặc khu vực activity cấp roadmap Draft MUST mở trong cùng mẫu dialog nổi với Quiz. Library MUST yêu cầu chọn roadmap làm nơi gắn đầu tiên; editor MUST dùng roadmap đang mở. Dialog MUST chỉ chuyển sang trang soạn một Assignment, chưa tạo asset hoặc attachment.

#### Scenario: Mở Assignment từ Content Library
- **WHEN** giáo viên chọn tạo Assignment trong Content Library
- **THEN** form mở trong dialog nổi, yêu cầu chọn roadmap có quyền sửa và không đẩy nội dung thư viện xuống

#### Scenario: Mở Assignment từ roadmap Draft
- **WHEN** giáo viên chọn tạo Assignment ở khu vực activity cấp roadmap Draft
- **THEN** form mở trong dialog nổi và giữ roadmap đang mở làm đích gắn cấp roadmap

#### Scenario: Tiếp tục soạn Assignment
- **WHEN** giáo viên hoàn tất thông tin ban đầu rồi chọn tiếp tục
- **THEN** trang soạn một Assignment mở với dữ liệu tạm, chưa có asset hoặc attachment mới

#### Scenario: Đóng form trước khi lưu
- **WHEN** giáo viên đóng dialog tạo Quiz, Assignment hoặc Flashcard trước khi thao tác lưu thành công
- **THEN** không có asset hoặc attachment mới được tạo; nếu có dữ liệu chưa lưu, giao diện cảnh báo trước khi bỏ dữ liệu theo cùng quy tắc ở các điểm vào

#### Scenario: Điều khiển dialog
- **WHEN** giáo viên mở dialog tạo Quiz, Assignment hoặc Flashcard bằng chuột hay bàn phím
- **THEN** dialog có tên truy cập được, quản lý focus, cho đóng bằng thao tác phù hợp và trả focus về nút mở sau khi đóng; nội dung dài cuộn được trên màn hình nhỏ

### Requirement: Luồng tạo Flashcard thống nhất giữa thư viện và roadmap Draft
Flashcard tạo từ Content Library hoặc khu vực activity cấp roadmap Draft MUST dùng cùng dialog thông tin và cùng trang biên tập một set. Library MUST yêu cầu chọn roadmap làm nơi gắn đầu tiên; editor MUST dùng roadmap đang mở. Bấm tiếp tục MUST không tạo set, thẻ hoặc attachment. Trang biên tập MUST không yêu cầu chọn lại roadmap.

#### Scenario: Mở form Flashcard từ hai nơi
- **WHEN** giáo viên chọn tạo Flashcard ở Content Library hoặc khu vực activity cấp roadmap Draft
- **THEN** cùng dialog nổi cho nhập thông tin set xuất hiện; Library yêu cầu chọn roadmap, editor dùng roadmap hiện tại

#### Scenario: Tiếp tục tới biên tập thẻ
- **WHEN** giáo viên nhập thông tin hợp lệ rồi chọn tiếp tục
- **THEN** trang biên tập một set mở với thông tin đã nhập, chưa có set, thẻ hay attachment được lưu

#### Scenario: Rời luồng khi chưa lưu
- **WHEN** giáo viên rời dialog hoặc trang biên tập trước lần Save đầu thành công
- **THEN** không tạo set, thẻ hoặc attachment; điều hướng trong ứng dụng cảnh báo trước khi bỏ dữ liệu chưa lưu

### Requirement: Flashcard chỉ được tạo cùng ít nhất một thẻ hợp lệ
Lần Save đầu của Flashcard mới MUST yêu cầu ít nhất một thẻ có mặt trước và mặt sau không rỗng. Set cùng các thẻ đầu tiên MUST được lưu như một thao tác nhất quán: nếu lưu thất bại, không được để lại set rỗng, thẻ hoặc attachment mồ côi.

#### Scenario: Chưa có thẻ hợp lệ
- **WHEN** giáo viên chọn Save lần đầu với danh sách thẻ rỗng hoặc thẻ thiếu mặt trước hay mặt sau
- **THEN** giao diện chỉ rõ thẻ cần sửa, không tạo set hoặc attachment và giữ dữ liệu nhập để chỉnh tiếp

#### Scenario: Lưu từ Content Library
- **WHEN** giáo viên Save lần đầu với ít nhất một thẻ hợp lệ từ Content Library và server xác nhận thành công
- **THEN** set cùng các thẻ được tạo, xuất hiện trong thư viện và được gắn cấp roadmap vào roadmap đã chọn

#### Scenario: Lưu từ roadmap Draft
- **WHEN** giáo viên Save lần đầu với ít nhất một thẻ hợp lệ từ khu vực activity cấp roadmap Draft và server xác nhận thành công
- **THEN** set cùng các thẻ được tạo, xuất hiện trong thư viện và được gắn cấp roadmap vào roadmap Draft đang mở

#### Scenario: Lỗi trong lần Save đầu
- **WHEN** lưu set/thẻ hoặc gắn roadmap thất bại trong lần Save đầu
- **THEN** hệ thống không báo thành công, không để lại set rỗng hay attachment mồ côi và giữ dữ liệu nhập để thử lại

### Requirement: Trang biên tập Flashcard tập trung vào một set
Trang biên tập Flashcard MUST tập trung vào set đang tạo hoặc đang mở, không hiển thị bộ chọn roadmap, nút `Create set`, cột `Flashcard sets` hoặc bộ lọc `Created on`. Danh sách set đã lưu MUST được truy cập từ Content Library. Trước khi lưu mới, trang MUST hiển thị trạng thái chưa lưu; sau lưu thành công, `Created on` MUST dùng thời điểm tạo do server trả về.

#### Scenario: Mở Flashcard chưa lưu
- **WHEN** giáo viên chuyển từ dialog thông tin tới trang biên tập một set mới
- **THEN** trang cho nhập thẻ, hiện trạng thái chưa lưu và không hiển thị ngày tạo như dữ liệu đã được lưu

#### Scenario: Xem thời điểm tạo sau khi lưu
- **WHEN** Save set cùng thẻ đầu tiên thành công
- **THEN** trang hiển thị `Created on` từ `createdAt` của asset đã lưu, không dùng thời điểm mở trang hoặc ngày lọc

#### Scenario: Mở set đã lưu từ thư viện
- **WHEN** giáo viên mở một Flashcard set từ Content Library
- **THEN** trang Flashcard mở đúng set đó cùng các thẻ và thời điểm tạo đã lưu, không tự chọn set khác hoặc một roadmap bất kỳ; quyền chỉnh sửa tiếp tục theo luồng Open/Copy hiện có

### Requirement: Vị trí activity mới theo loại asset
Attachment mới trên roadmap Draft hoặc placement riêng lớp MUST dùng scope ROADMAP cho Assignment/Flashcard và scope ROADMAP hoặc NODE cho Quiz. Scope ROADMAP MUST không có nodeId; scope NODE MUST có node hợp lệ và chỉ dùng cho Quiz mới. Hệ thống MUST từ chối loại/scope trái quy tắc và giữ attachment node legacy đã có để xem kết quả cũ.

#### Scenario: Gắn Assignment hoặc Flashcard cấp roadmap
- **WHEN** giáo viên tạo hoặc dùng lại Assignment/Flashcard trong một roadmap được phép sửa
- **THEN** asset được gắn cấp roadmap với scope ROADMAP và không có nodeId; cùng asset có thể được gắn tiếp vào roadmap khác bằng attachment độc lập

#### Scenario: Gắn Quiz ở hai cấp
- **WHEN** giáo viên tạo hoặc dùng lại Quiz trên roadmap Draft hay trong một node Draft hợp lệ
- **THEN** hệ thống lưu attachment với scope ROADMAP hoặc NODE đúng vị trí đã chọn

#### Scenario: Từ chối vị trí mới sai loại
- **WHEN** client yêu cầu tạo hoặc gắn Assignment/Flashcard mới vào node, hoặc gửi nodeId với scope ROADMAP
- **THEN** backend từ chối trước khi lưu và không tạo asset/attachment mồ côi

#### Scenario: Giữ activity node đã có
- **WHEN** roadmap cũ có Assignment hoặc Flashcard gắn node trước thay đổi
- **THEN** Published, Draft, bài làm và lịch sử liên quan vẫn đọc được ở node cũ; hệ thống không âm thầm chuyển nó lên roadmap hoặc tạo attachment mới

### Requirement: Tạo Assignment sau khi lưu nội dung hợp lệ
Assignment mới từ Library hoặc roadmap Draft MUST chỉ tạo asset và attachment cấp roadmap khi giáo viên Save trên trang soạn với tên, yêu cầu bài tập không rỗng và kiểu nộp hợp lệ. Rời luồng trước lần Save thành công MUST không tạo asset; lỗi lưu MUST giữ dữ liệu tạm và không để lại attachment mồ côi.

#### Scenario: Lưu Assignment từ thư viện
- **WHEN** giáo viên chọn roadmap trong Library, hoàn tất tên, yêu cầu bài tập và kiểu nộp rồi Save
- **THEN** Assignment xuất hiện trong thư viện và được gắn cấp roadmap vào Draft của roadmap đã chọn sau khi server xác nhận

#### Scenario: Lưu Assignment từ editor roadmap
- **WHEN** giáo viên soạn Assignment từ khu vực activity cấp roadmap Draft rồi Save dữ liệu hợp lệ
- **THEN** Assignment xuất hiện trong thư viện và được gắn cấp roadmap vào Draft đang mở sau khi server xác nhận

#### Scenario: Bỏ dở hoặc lưu lỗi
- **WHEN** giáo viên rời trang chưa Save, thiếu trường bắt buộc hoặc request lưu thất bại
- **THEN** không có Assignment/attachment mới được báo thành công; dữ liệu tạm được giữ khi còn trên trang để sửa hoặc thử lại

### Requirement: Không đặt Start/End trên Assignment asset mới
Form tạo/sửa Assignment và Assignment workspace MUST không yêu cầu hoặc hiển thị Start/End ở cấp asset. Asset mới MUST không tự nhận lịch lớp; dữ liệu ngày của Assignment legacy MUST được giữ nguyên khi chỉ sửa nội dung khác. Quy tắc deadline lớp D14 tiếp tục được xử lý riêng, không suy ra từ việc bỏ hai trường trên form.

#### Scenario: Soạn Assignment không có ngày
- **WHEN** giáo viên tạo Assignment trong Library hoặc editor roadmap, hoặc mở phần soạn Assignment trong workspace
- **THEN** form không có Start/End, việc Save hợp lệ không phụ thuộc hai giá trị này

#### Scenario: Workspace không dùng ngày asset làm trạng thái mới
- **WHEN** giáo viên xem Assignment workspace sau thay đổi
- **THEN** giao diện không yêu cầu/hiển thị Start/End hoặc tính trạng thái Active/Closed từ ngày asset thiếu; trạng thái bài nộp thực tế vẫn được hiển thị theo dữ liệu có thật

#### Scenario: Assignment legacy có ngày
- **WHEN** giáo viên xem hoặc tạo bản copy từ Assignment cũ có Start/End
- **THEN** lịch sử và bằng chứng cũ vẫn giữ giá trị ngày thật; thao tác sửa nội dung khác không tự xóa hay tự áp ngày đó lên asset mới

### Requirement: Hiển thị activity đúng cấp roadmap hoặc node
Draft và Published MUST trình bày activity theo scope ROADMAP hoặc NODE thực tế, giữ quyền truy cập và dữ liệu node legacy. Activity cấp roadmap MUST không bị tính vào tiến độ của một node bất kỳ. Trong editor, **Roadmap Kit** MUST quản lý activity cấp roadmap tách khỏi **Learning resources** dành cho file.

#### Scenario: Mở Roadmap Kit khi chưa chọn node
- **WHEN** giáo viên mở editor và chọn nút Roadmap Kit cạnh tên roadmap dù chưa chọn node
- **THEN** panel riêng hiển thị Quiz, Assignment, Flashcard cấp roadmap với Create và Add from library cho từng loại, còn Learning resources tiếp tục dành cho file

#### Scenario: Giáo viên quản lý activity trên Draft
- **WHEN** giáo viên mở editor của roadmap có Assignment, Flashcard và Quiz cấp roadmap cùng Quiz ở node N
- **THEN** khu vực activity cấp roadmap hiển thị ba loại và cho tạo/tìm/gắn đúng scope, còn workspace node N chỉ cho tạo/tìm/gắn Quiz mới

#### Scenario: Người học xem Published roadmap
- **WHEN** Published có Assignment/Flashcard/Quiz cấp roadmap và Quiz ở node N
- **THEN** người học tìm thấy ba loại cấp roadmap trong khu vực tổng quan/Learning Kit của roadmap và chỉ Quiz scope NODE mới xuất hiện như activity mới của N

#### Scenario: Bài cũ ở node
- **WHEN** Published còn Assignment hoặc Flashcard node legacy
- **THEN** người học có quyền vẫn truy cập được ở node đó, bài nộp/phiên học cũ vẫn tham chiếu đúng asset và vị trí ban đầu

#### Scenario: Thay asset giữ scope
- **WHEN** giáo viên thay một attachment cấp roadmap bằng bản copy đã lưu và xác nhận đúng nơi dùng
- **THEN** attachment giữ scope ROADMAP và logical activity identity, các attachment khác cùng dùng asset nguồn không đổi

### Requirement: Open asset dùng phần trình bày chung ở chế độ chỉ xem
Open Quiz, Assignment hoặc Flashcard từ Content Library MUST hiển thị đúng asset bằng cấu trúc nội dung quen thuộc với Create/Copy của cùng loại. Open MUST dùng chế độ chỉ xem: không có ô nhập, nút lưu hoặc thao tác sửa asset nguồn. Hành động điều hướng chính trên trang Open MUST chỉ gồm Back và Copy to edit; Copy MUST mở working copy độc lập.

#### Scenario: Open Quiz
- **WHEN** giáo viên chọn Open một Quiz trong Content Library
- **THEN** trang chỉ xem hiển thị thông tin Quiz và câu hỏi theo cùng thứ bậc trình bày với bộ biên tập Quiz, không cho thay nội dung hoặc lưu

#### Scenario: Open Assignment
- **WHEN** giáo viên chọn Open một Assignment trong Content Library
- **THEN** trang chỉ xem hiển thị đề bài, kiểu nộp và tài liệu liên quan theo cùng cấu trúc nội dung với form Assignment, không cho thay nội dung hoặc lưu

#### Scenario: Open Flashcard
- **WHEN** giáo viên chọn Open một Flashcard set trong Content Library
- **THEN** trang chỉ xem hiển thị thông tin set và các thẻ theo cùng cấu trúc nội dung với trang Flashcard một set, không cho thêm/sửa/xóa thẻ hoặc lưu

#### Scenario: Chọn Copy to edit từ Open
- **WHEN** giáo viên chọn `Copy to edit` trên trang Open
- **THEN** trang chỉnh working copy mở với dữ liệu từ asset đang xem; asset nguồn và các nơi đang dùng nó không thay đổi

#### Scenario: Trở về Library
- **WHEN** giáo viên chọn Back trên trang Open
- **THEN** giao diện quay về Content Library với nhóm asset tương ứng và không gửi request cập nhật asset

### Requirement: Trình biên tập câu hỏi Quiz thống nhất
Quiz tạo từ roadmap Draft, node Draft, Content Library và Quiz working copy MUST dùng cùng cách trình bày và thao tác biên tập câu hỏi. Giao diện MUST cung cấp nhất quán các loại Multiple Choice, True/False và Short Answer, nội dung câu hỏi, đoạn mã tùy chọn, hình ảnh khi được hỗ trợ, điểm, đáp án và giải thích phù hợp với từng loại.

#### Scenario: Chuyển giữa luồng tạo mới và chỉnh bản copy
- **WHEN** giáo viên mở phần câu hỏi của Quiz mới và phần câu hỏi trong `Edit your copy`
- **THEN** cùng loại câu hỏi có cùng tên trường, cách chọn đáp án, chỉ dẫn, trạng thái lỗi và cấu trúc thao tác; dữ liệu của từng luồng vẫn độc lập

#### Scenario: Tạo câu hỏi Short Answer
- **WHEN** giáo viên chọn Short Answer trong một trong các luồng biên tập Quiz
- **THEN** giao diện cho nhập đáp án văn bản và kiểm tra theo cùng quy tắc trước khi lưu

#### Scenario: Sửa lựa chọn đã đánh dấu đúng
- **WHEN** giáo viên sửa nội dung một lựa chọn đang là đáp án đúng của Multiple Choice
- **THEN** đáp án đúng được đồng bộ với nội dung mới và không tham chiếu tới nội dung lựa chọn cũ

#### Scenario: Trạng thái tương tác
- **WHEN** giáo viên dùng chuột hoặc bàn phím trên bộ điều khiển biên tập câu hỏi
- **THEN** trạng thái hover, focus, disabled và lỗi rõ ràng, nhất quán với giao diện chung của dự án ở màn hình phù hợp

### Requirement: Điều kiện lưu câu hỏi Quiz thống nhất
Quiz mới và Quiz working copy MUST có ít nhất một câu hỏi hợp lệ trước khi tạo asset. Cùng một loại câu hỏi MUST được kiểm tra theo cùng quy tắc ở hai luồng; thông báo lỗi MUST chỉ rõ câu hỏi và trường cần sửa. Bỏ luồng trước khi lưu thành công MUST không tạo asset mới.

#### Scenario: Bản copy chưa có câu hỏi
- **WHEN** giáo viên xóa hết câu hỏi trong Quiz working copy rồi chọn `Save copy`
- **THEN** hệ thống chặn lưu, chỉ rõ cần ít nhất một câu hỏi hợp lệ và không tạo asset bản copy

#### Scenario: Bản copy có câu hỏi chưa hợp lệ
- **WHEN** giáo viên chọn `Save copy` với câu hỏi thiếu nội dung, đáp án hợp lệ hoặc trường bắt buộc theo loại câu hỏi
- **THEN** hệ thống chặn lưu, chỉ rõ vị trí lỗi và giữ working copy để giáo viên chỉnh tiếp

#### Scenario: Quiz mới chưa có câu hỏi hợp lệ
- **WHEN** giáo viên chọn Save ở trang câu hỏi của Quiz mới nhưng chưa có câu hỏi hợp lệ
- **THEN** hệ thống không tạo Quiz, câu hỏi hoặc attachment; thông báo lỗi dùng cùng quy tắc như `Save copy`

#### Scenario: Lưu bản copy hợp lệ
- **WHEN** giáo viên chọn `Save copy` với ít nhất một câu hỏi hợp lệ
- **THEN** hệ thống tạo asset Quiz mới và lưu câu hỏi của bản copy; Quiz nguồn và các nơi đang gắn Quiz nguồn giữ nguyên

#### Scenario: Rời working copy chưa lưu
- **WHEN** giáo viên rời `Edit your copy` trước khi `Save copy` thành công
- **THEN** hệ thống giữ cơ chế cảnh báo hoặc phục hồi working copy hiện có và không coi dữ liệu tạm là Quiz đã lưu

## MODIFIED Requirements

### Requirement: Thư viện nội dung dùng lại
Giáo viên MUST có thư viện Quiz, Assignment và Flashcard. Nội dung tạo trong thư viện hoặc Draft MUST được lưu để dùng lại. Assignment/Flashcard tạo từ thư viện MUST được gắn cấp roadmap vào roadmap giáo viên đã chọn; tạo trong editor MUST gắn cấp roadmap vào Draft đang mở. Quiz tạo trong thư viện có thể chưa gắn; Quiz tạo trong editor MUST gắn vào roadmap hoặc node Draft đã chọn. Cùng asset MUST có thể dùng lại ở nhiều roadmap với attachment độc lập.

#### Scenario: Tạo Quiz tại node
- **WHEN** giáo viên tạo Quiz tại node N trong Draft
- **THEN** Quiz xuất hiện trong thư viện và được gắn vào N của Draft

#### Scenario: Tạo Quiz cấp roadmap
- **WHEN** giáo viên tạo Quiz tại khu vực hoạt động cấp roadmap của Draft
- **THEN** Quiz xuất hiện trong thư viện và được gắn vào roadmap Draft với scope ROADMAP

#### Scenario: Tạo Assignment hoặc Flashcard từ thư viện
- **WHEN** giáo viên chọn roadmap có quyền sửa rồi tạo Assignment hoặc Flashcard trong Content Library
- **THEN** asset xuất hiện trong thư viện và được gắn vào Draft của roadmap đã chọn ở scope ROADMAP

#### Scenario: Dùng lại Flashcard
- **WHEN** giáo viên gắn Flashcard từ thư viện vào roadmap khác
- **THEN** hai nơi dùng cùng asset nhưng giữ attachment độc lập

#### Scenario: Node sai hoặc trái quyền
- **WHEN** người gọi gắn asset trái quyền, gắn Quiz vào node không thuộc Draft hoặc gắn Assignment/Flashcard mới vào node
- **THEN** hệ thống từ chối và không để attachment mồ côi
