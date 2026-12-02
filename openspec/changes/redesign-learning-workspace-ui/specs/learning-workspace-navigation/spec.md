# learning-workspace-navigation Specification

## Purpose

Người học mở node roadmap trong một workspace tập trung, điều hướng giữa nội dung, tài nguyên, hoạt động và thảo luận mà không mất node, route context, vị trí đọc hoặc trạng thái learning hiện có.

## ADDED Requirements

### Requirement: Workspace node dạng modal lớn
Màn học MUST mở Topic hoặc Resource node trong modal lớn căn giữa viewport, có backdrop, header cố định, canvas roadmap được giữ phía sau và đóng được bằng nút Close hoặc Escape. Modal MUST responsive theo viewport và MUST quản lý focus/scroll nền; không tạo route riêng chỉ để mở modal hoặc chế độ resize/maximize.

#### Scenario: Mở node từ roadmap
- **WHEN** người học kích hoạt một node có thể mở trên roadmap
- **THEN** canvas giữ nguyên phía sau và workspace căn giữa xuất hiện với ngữ cảnh node tương ứng

#### Scenario: Đóng và quay lại roadmap
- **WHEN** người học đóng workspace
- **THEN** workspace biến mất, focus được trả về node đã gọi nếu node còn tồn tại, và viewport/zoom roadmap được giữ đúng trạng thái hiện hành

### Requirement: Điều hướng section trong cùng node
Workspace MUST cung cấp Content, Resources, Activities và Discussion qua sidebar có thể thu gọn; section mới MUST thay nội dung vùng chính mà không đóng workspace hoặc làm mất trạng thái/scroll cần giữ trong cùng node. Node mới MUST bắt đầu ở Content.

#### Scenario: Đổi section
- **WHEN** người học chọn Resources hoặc Activities
- **THEN** workspace vẫn mở trên cùng node, section được chọn có trạng thái active rõ ràng và vùng chính hiển thị section đó

#### Scenario: Đổi node khi workspace đang mở
- **WHEN** người học dùng Previous hoặc Next hiện có
- **THEN** workspace chuyển trực tiếp sang node kế, giữ nguyên policy điều hướng hiện tại và mở Content của node mới

### Requirement: Hiển thị resources và activities hiện có
Workspace MUST trình bày resources và activities gắn với node theo dữ liệu, thứ tự, metadata, allocation, quyền và trạng thái mà hệ thống hiện có. Hành động mở activity MUST tiếp tục dùng route/màn hình thực hiện hiện hữu; sau khi quay lại MUST trở về đúng roadmap context, node và section Activities.

#### Scenario: Activity của allocation
- **WHEN** người học mở activity trong một class allocation rồi quay lại
- **THEN** allocation/query context được giữ, đúng node được chọn và workspace mở section Activities

#### Scenario: Node không có resource/activity
- **WHEN** section tương ứng không có dữ liệu
- **THEN** workspace hiển thị empty state rõ ràng, không bịa metadata hoặc trạng thái

### Requirement: Viewer tài nguyên phủ toàn viewport ứng dụng
PDF và video MUST dùng viewer hiện hữu ở lớp phủ toàn viewport ứng dụng trên workspace; đóng viewer MUST quay lại đúng node và Resources mà không tạo session, heartbeat, hoặc playback trùng lặp.

#### Scenario: Đóng viewer PDF/video
- **WHEN** người học đóng viewer tài nguyên
- **THEN** node và section Resources vẫn được giữ, còn lifecycle tracking hiện hữu chỉ có một phiên hoạt động

### Requirement: Thảo luận và trợ lý AI
Discussion MUST reuse component Comments và quyền hiện có trong vùng chính của workspace. AI Chat MUST mở ở panel phải bên trong workspace, giữ state khi đóng/mở trong cùng node, và dùng node context hiện hành; mascot MUST có accessible name và tôn trọng reduced motion.

#### Scenario: Đóng và mở lại chat
- **WHEN** người học đóng rồi mở lại AI Chat trên cùng node
- **THEN** trạng thái hội thoại trong phiên giao diện không bị reset chỉ do thao tác đóng/mở

#### Scenario: Chuyển node khi chat mở
- **WHEN** người học chuyển sang node khác
- **THEN** request AI mới MUST dùng node context mới theo cơ chế session hiện tại

### Requirement: AI Assistant panel dễ đọc và co giãn
AI Assistant MUST nằm trong right-side panel của Learning Workspace. Trên desktop panel mặc định khoảng 400px, có giới hạn tối thiểu 320px và tối đa một nửa vùng workspace; người học có thể resize bằng pointer và keyboard. Trên viewport hẹp panel MUST chuyển thành overlay responsive. Header và composer luôn hiển thị; chỉ conversation cuộn. Panel dùng semantic theme hiện có và không che nội dung học trên desktop.

#### Scenario: Resize AI panel
- **WHEN** người học kéo hoặc dùng phím mũi tên trên divider
- **THEN** panel đổi kích thước trong giới hạn, conversation không mất state và nội dung còn lại không tràn viewport

#### Scenario: Mở AI trên màn hẹp
- **WHEN** workspace không đủ chỗ cho hai cột
- **THEN** AI panel hiển thị như overlay có nút đóng; composer vẫn truy cập được và conversation là vùng cuộn độc lập

### Requirement: Learning context và welcome state
Header MUST hiển thị tên roadmap/node thực tế, không hiển thị UUID, và cập nhật theo node context đang gửi tới chat. Khi session chưa có câu hỏi/hội thoại, panel MUST hiển thị welcome state cùng bốn suggested prompts; mở panel hoặc render prompts MUST NOT gọi AI process hoặc tiêu tốn AI Credit.

#### Scenario: Session mới chỉ có lời chào hệ thống
- **WHEN** session API trả lời chào khởi tạo nhưng chưa có câu hỏi của người học
- **THEN** UI hiển thị welcome state thay cho bubble lời chào

#### Scenario: Người học chọn prompt gợi ý
- **WHEN** người học chọn một suggested prompt
- **THEN** nội dung prompt được gửi qua AI flow hiện tại cùng roadmapId, nodeId và sessionId đang active

### Requirement: Conversation Markdown an toàn và actions có thật
Conversation MUST đọc tốt với Markdown gồm heading, paragraph, lists, table, inline/code block, blockquote và link. Markdown/HTML từ model MUST được sanitize trước khi render; script, event handler và URL nguy hiểm MUST NOT được thực thi. Code block MUST cuộn ngang riêng và có Copy Code. User message dùng nền primary nhẹ, AI response không bị bọc trong bubble nặng. Chỉ hiển thị action hoạt động bằng hợp đồng hiện hữu; không hiển thị citations hoặc feedback giả khi response/API không cung cấp.

#### Scenario: Render nội dung không tin cậy
- **WHEN** câu trả lời chứa Markdown và HTML tùy ý
- **THEN** Markdown được trình bày, HTML hiện hữu từ backend được sanitize, còn script/event handler không được thực thi và URL nguy hiểm bị loại

#### Scenario: Copy và regenerate
- **WHEN** người học chọn Copy hoặc Regenerate trên câu trả lời
- **THEN** nội dung được copy có feedback; regenerate gửi lại prompt tương ứng bằng request API hiện tại và chỉ sau click tường minh

### Requirement: Composer, lỗi và smart scroll
Composer MUST là textarea tự tăng có giới hạn, Enter gửi, Shift+Enter xuống dòng và không gửi trong IME composition. Request rỗng/trùng MUST NOT được gửi. Header/composer MUST ở ngoài vùng conversation cuộn. Lỗi MUST giữ câu hỏi đã gửi và cung cấp Retry phù hợp mà không lộ stack trace. Auto-scroll chỉ theo message mới khi người học ở gần cuối; nếu không, UI MUST cho phép cuộn tới tin mới nhất.

#### Scenario: Nhập nhiều dòng và IME
- **WHEN** người học nhấn Shift+Enter hoặc đang composition tiếng Việt rồi nhấn Enter
- **THEN** composer xuống dòng mà không gửi sớm; Enter ngoài composition gửi đúng một request

#### Scenario: Người học đang xem lịch sử cũ
- **WHEN** message mới tới trong lúc scroll không ở gần cuối
- **THEN** vị trí đọc được giữ lại và nút Scroll to Latest xuất hiện

#### Scenario: Request lỗi
- **WHEN** gửi câu hỏi thất bại do mạng hoặc service
- **THEN** câu hỏi còn trong conversation và Retry dùng lại đúng câu hỏi/context sau thao tác của người học

