# Spec Delta

## Purpose

Cho học sinh và giáo viên duyệt, lọc và tham gia diễn đàn Community bằng dữ liệu topic/post thật, với bố cục nhất quán và trạng thái quyền/lỗi rõ ràng theo F07.

## ADDED Requirements

### Requirement: Danh sách toàn Community
Hệ thống MUST cung cấp GET `/community/posts` dưới cả `/api/v1` và `/learning/api/v1`, giữ envelope/phân trang hiện có. Các tham số tùy chọn là topicId, type POST/QUESTION, sort recent/replies, page và size. Không chọn topic MUST liệt kê mọi topic; bài đã xóa MUST không xuất hiện. Topic chỉ định không tồn tại hoặc đã xóa MUST trả RESOURCE_NOT_FOUND.

#### Scenario: Lọc topic và loại bài
- **WHEN** người dùng đã đăng nhập yêu cầu mọi bài, rồi yêu cầu topic T và type QUESTION
- **THEN** lượt đầu có bài từ nhiều topic, lượt sau chỉ có câu hỏi chưa xóa của T và tổng số phân trang đúng bộ lọc

#### Scenario: Topic không hợp lệ
- **WHEN** client chỉ định topicId không tồn tại hoặc đã xóa
- **THEN** API trả RESOURCE_NOT_FOUND thay vì danh sách rỗng thành công

### Requirement: Sort và phân trang ổn định
Sort mặc định recent MUST theo createdAt giảm dần rồi id giảm dần. Sort replies MUST theo replyCount giảm dần, createdAt giảm dần rồi id giảm dần. Page MUST từ 1 và size MUST cắt trong 1–50. Giá trị sort/type không hợp lệ MUST trả lỗi 400 theo envelope hiện tại.

#### Scenario: Số trả lời và thời gian bằng nhau
- **WHEN** tập dữ liệu không đổi có bài bằng replyCount và createdAt, client đọc các trang liên tiếp với sort replies
- **THEN** id giảm dần phá hòa, không trùng hoặc thiếu bài giữa các trang; sort recent bỏ tiêu chí replyCount

#### Scenario: Cắt size và mặc định sort
- **WHEN** client gửi size 500, bỏ sort, page 0
- **THEN** API dùng size 50, page 1 và sort recent; size nhỏ hơn 1 dùng 1

### Requirement: Metadata topic trong phản hồi bài
PostView của API danh sách, chi tiết, tạo và sửa MUST thêm topicName tương ứng topicId. Các trường nguồn/mine/tác giả và quyền hiện có MUST giữ nguyên. Metadata topic MUST không kéo theo dữ liệu lớp, điểm, bài nộp, note hay nội dung node.

#### Scenario: Hai bài khác topic
- **WHEN** API trả bài của T1 và T2
- **THEN** mỗi bài có topicName đúng topic của nó và source chỉ chứa roadmapId/status/name/description khi được phép

### Requirement: Danh sách diễn đàn theo topic thật
Tab Discussions MUST giữ khung Roadmaps | Discussions, dùng topic thật từ API làm chip kèm All, dropdown All types / Question / Post và một thanh phân trang. Mỗi hàng MUST có avatar chữ cái đầu, loại, tiêu đề tối đa hai dòng, tác giả, thời gian, nguồn nếu có và số trả lời.

#### Scenario: Đổi bộ lọc
- **WHEN** người dùng chọn All, chọn topic thật hoặc đổi loại bài
- **THEN** danh sách gọi API đúng bộ lọc và trở về trang 1, không hiện dữ liệu giả lấy từ Stitch

#### Scenario: Đang tải, rỗng hoặc lỗi
- **WHEN** API đang chờ, trả không có bài hoặc thất bại
- **THEN** giao diện phân biệt Loading, empty và error có Retry; lỗi không bị báo là không có bài, response cũ không ghi đè bộ lọc mới

### Requirement: Sidebar dùng dữ liệu thật
Thẻ Most replied MUST dùng GET danh sách với sort replies, page 1, size 5 và hiển thị tối đa năm bài. Sidebar MUST có trạng thái tải/rỗng/lỗi riêng và thẻ Discussion guidelines tĩnh bằng tiếng Anh, không có link xem quy chế không hoạt động.

#### Scenario: Sidebar và danh sách chính độc lập
- **WHEN** người dùng lọc danh sách theo topic và loại bài, hoặc API sidebar bị lỗi
- **THEN** Most replied vẫn lấy top 5 toàn Community không áp bộ lọc chính, và lỗi sidebar không làm mất danh sách chính

### Requirement: Chi tiết hai cột và quyền tác giả
Trang bài MUST có header toàn chiều rộng, breadcrumb và hai cột2/3–1/3; dưới1024px một cột không tràn ngang. Bài gốc/reply MUST dùng chung thẻ, giữ quyền tác giả, xác nhận xóa và PLAIN/HTML. Sidebar MUST chỉ dùng dữ liệu thật và có trạng thái độc lập. Reply MUST giữ văn bản thuần tối đa5000 ký tự.

#### Scenario: Bố cục và nội dung R6
- **WHEN** trang chi tiết hiển thị trên desktop hoặc màn nhỏ
- **THEN** Trang bài rộng tối đa khoảng1240px không có khung nền ngoài, có breadcrumb Community / topic / tiêu đề rút gọn; Community liên kết /community?tab=discussions và topic liên kết route topic. Thẻ tiêu đề toàn chiều rộng có chip type/topic, font display Noto Serif và meta phân cách. Phần dưới có hai cột2/3–1/3 và chuyển một cột dưới1024px không tràn ngang. Cột trái dùng cùng thẻ cho bài gốc/reply, header thời gian và số thứ tự (#1 gốc, reply trang2 size20 từ#22), author140px chuyển hàng ngang trên màn nhỏ, avatar chữ cái và badge Author khi trùng tác giả bài. Pager lặp trên/dưới, Write a reply cuộn/focus textarea; Your reply có counter N/5000, nút Post reply và không toolbar. Code block nền tối chữ sáng có cuộn ngang, inline code pill và blockquote viền trái qua token theme cả light/dark. Sidebar có Thread info với Updated chỉ khi khác Posted, nguồn tùy chọn, More in this topic tối đa4 bài thật từ feed topic hiện tại loại bài đang xem, loading/rỗng/lỗi Retry độc lập. Nguồn AVAILABLE có tên/mô tả/View roadmap, UNAVAILABLE trung tính không metadata. Nút New post và hành động chính dùng primary/primary-fg/primary-hover; Navbar/footer giữ nguyên. Edit/Delete chỉ hiển thị cho tác giả và backend từ chối người khác truy cập ID để sửa/xóa. Reply giữ văn bản thuần và giới hạn 5000 ký tự.

#### Scenario: Nguồn private và trả lời
- **WHEN** người dùng đọc bài có nguồn đã private và chuyển trang reply
- **THEN** nguồn báo không khả dụng không có tên/mô tả, reply cũ trước; lỗi gửi giữ bản nháp và không báo đã gửi

#### Scenario: Giáo viên không phải tác giả
- **WHEN** giáo viên đọc bài học sinh rồi gọi sửa/xóa bài hoặc reply của học sinh bằng ID
- **THEN** UI không có thao tác tác giả và backend trả FORBIDDEN, không đổi dữ liệu

### Requirement: Modal tạo và sửa bài
New post MUST mở modal rộng tối đa 720px có Topic, Post type, Title, Content, Images (optional), Related roadmap (optional), Cancel và Post. Title MUST tối đa 200 ký tự có bộ đếm. Sửa MUST dùng cùng modal với nhãn Edit post và ẩn Topic/Post type. Giáo viên MUST có thêm New topic; học sinh MUST không tạo được topic qua API.

#### Scenario: Trạng thái rỗng và lỗi
- **WHEN** form thiếu topic/title/nội dung hợp lệ, đang upload hoặc đang gửi, hoặc API lưu thất bại
- **THEN** Post bị khóa khi chưa đủ điều kiện/đang xử lý; lỗi theo trường hoặc lỗi lưu được hiển thị, giữ nguyên title/content/nguồn/ảnh và không đóng modal sau lỗi

#### Scenario: Giữ và gỡ nguồn khi sửa
- **WHEN** tác giả không đổi nguồn hoặc bấm Remove source
- **THEN** không đổi thì bỏ sourceRoadmapId, gỡ thì gửi chuỗi rỗng; backend vắng/null giữ nguồn, nguồn mới phải public, nguồn cũ private không chặn sửa

### Requirement: Ngôn ngữ và design system
Mọi nhãn hệ thống Community MUST bằng tiếng Anh, giữ nguyên ngôn ngữ nội dung người dùng và locale thời gian của app. UI MUST dùng theme/font runtime hiện có, chữ phụ nhỏ dùng foreground-muted, avatar dùng một tint hệ thống. Navbar, footer và tab Roadmaps MUST giữ nguyên. Desktop/light MUST được đối chiếu bố cục; màn nhỏ/dark MUST không vỡ layout.

#### Scenario: Bàn phím và nội dung dài
- **WHEN** người dùng mở modal bằng bàn phím, dùng toolbar, đóng modal, đọc tiêu đề dài hoặc chuyển theme
- **THEN** dialog quản lý focus/khôi phục focus, controls có tên tiếng Anh, vùng nội dung cuộn trong viewport, không tràn ngang do nội dung dài và không import Stitch vào runtime

### Requirement: Không mở quyền khách đọc
Các GET mới MUST giữ quyền đọc hiện có qua gateway và service. Change MUST NOT mở truy cập ẩn danh hoặc sửa SecurityConfig; nhóm 5 của change nền vẫn riêng biệt.

#### Scenario: Không có token
- **WHEN** client không token gọi GET danh sách mới hoặc POST bài qua gateway
- **THEN** request bị từ chối 401 theo cấu hình hiện tại, không suy ra route frontend công khai đồng nghĩa API cho khách đọc

### Requirement: Thời gian UTC và tab có thể quay lại
Community MUST hiểu timestamp không offset là UTC, giữ Z/offset có sẵn rồi hiển thị locale trình duyệt; chuỗi lỗi MUST hiện Unknown date. Tab MUST đọc/ghi search param tab=discussions, mặc định Roadmaps; link Back từ bài MUST về đúng tab. Nhãn MUST là1 Reply/N Replies; lọc rỗng MUST hiện No posts match these filters. Header MUST có Community font display, mô tả và segmented tabs, giữ logic Roadmaps.

#### Scenario: Thời gian và URL
- **WHEN** API trả timestamp không offset, có offset hoặc chuỗi lỗi và người dùng quay từ trang bài
- **THEN** thời gian UTC được đổi đúng locale hoặc Unknown date, trang Community mở tab Discussions từ URL

### Requirement: Đóng modal và lỗi theo tương tác
Escape MUST chỉ đóng popover Emoji/Link đang mở và trả focus editor. Khi không có popover, Create post MUST đóng ngay bằng Escape/Close/Cancel, bỏ nội dung, không lưu draft/không xác nhận. Chỉ Edit post đã đổi MUST hỏi xác nhận trong modal ngoài vùng cuộn, trap focus riêng; edit chưa đổi đóng ngay. Modal mới mở MUST không có lỗi/alert; lỗi field chỉ hiện sau touched hoặc vượt giới hạn.

#### Scenario: Giữ hoặc bỏ draft
- **WHEN** người dùng đóng popover hoặc yêu cầu đóng modal sau khi thay đổi
- **THEN** chỉ popover đóng khi đang mở; Create post đóng/bỏ nội dung ngay, Edit post đã đổi hiện Keep editing/Discard draft rõ ràng ngoài vùng cuộn

### Requirement: Toolbar và chọn nguồn gọn
Toolbar MUST dùng icon có aria-label English/title/aria-pressed và nhóm ngăn theo thiết kế. Link MUST gắn selection hoặc chèn URL làm text nếu selection rỗng rồi reset input. Related roadmap MUST là ô tìm gợi ý API, chọn thành chip gỡ; nguồn private hiện UNAVAILABLE không name, giữ quy ước bỏ trường khi không đổi/rỗng khi gỡ.

#### Scenario: Link và nguồn đã chọn
- **WHEN** người dùng chèn Link hoặc chọn/gỡ nguồn từ gợi ý
- **THEN** nội dung link đúng selection, input link reset, chip nguồn đúng trạng thái và payload giữ semantics hiện có

### Requirement: Xác nhận xóa và điều hướng trả lời
Xóa post/reply MUST có Confirm delete/Keep ngay trong trang, không window.confirm; lỗi MUST giữ nội dung và không báo thành công. Sau gửi reply MUST mở trang cuối theo totalPages thật; xóa khiến trang rỗng với page>1 MUST lùi một trang. Link nguồn MUST điều hướng nội bộ.

#### Scenario: Xóa hoặc gửi reply
- **WHEN** người dùng chọn Keep, xác nhận xóa thất bại, gửi reply mới hoặc xóa reply cuối trang
- **THEN** Keep không gọi xóa, lỗi giữ dữ liệu, gửi thành công mở trang cuối và trang rỗng lùi về trang trước

#### Scenario: Điều hướng và sidebar R6
- **WHEN** mở bài, đổi trang reply hoặc API More in this topic lỗi
- **THEN** breadcrumb đúng route, bài gốc vẫn hiện, số thứ tự tính toàn trang, Retry sidebar độc lập; Write a reply focus ô trả lời và không tạo toolbar

### Requirement: Tách khám phá roadmap khỏi Community
Community MUST mở Discussions trực tiếp, không còn tab Roadmaps. Trang Roadmap MUST có mục Public Roadmaps tái sử dụng tìm kiếm/danh mục/preview public hiện hữu; API và quyền MUST giữ nguyên.

#### Scenario: Điều hướng sau chuyển vị trí
- **WHEN** mở /community hoặc link cũ ?tab=discussions
- **THEN** hiển thị feed; /dashboard có mục Public Roadmaps; /community/:id và route topic/post tiếp tục hoạt động như trước
