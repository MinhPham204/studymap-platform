# Spec Delta

## Purpose

Cho người học lưu bookmark, dấu cần ôn và ghi chú riêng trên node hoặc tài nguyên, rồi tìm lại trong My Learning. Dữ liệu chỉ thuộc về người tạo, không làm đổi bài học chung hay kết quả học.

## ADDED Requirements

### Requirement: Lưu dấu cá nhân trên node
Người dùng đã đăng nhập và có quyền xem nguồn MUST lưu được bookmark, cần ôn và ghi chú trên một node của bản Published hiện hành. Ba dấu MUST độc lập, cập nhật một dấu MUST không đổi hai dấu còn lại. Người dùng MUST được xác định từ token, không nhận từ request.

#### Scenario: Bật bookmark rồi thêm ghi chú
- **WHEN** học sinh bật bookmark trên node rồi lưu ghi chú trên cùng node
- **THEN** item có cả bookmark và ghi chú, tải lại vẫn thấy đúng hai giá trị đó

#### Scenario: Node không có trong bản Published hiện hành
- **WHEN** người dùng lưu dấu với nodeId không có trong bản Published hiện hành
- **THEN** hệ thống từ chối với lỗi không tìm thấy và không tạo item

#### Scenario: Bỏ dấu cuối cùng
- **WHEN** người dùng bỏ bookmark, bỏ cần ôn và xóa trắng ghi chú trên cùng item
- **THEN** item bị xóa khỏi dữ liệu và không còn trong danh sách

### Requirement: Bookmark tài nguyên của node
Người dùng MUST bookmark được một tài nguyên thuộc node trong bản Published hiện hành, xác định bằng URL do server đối chiếu. Dấu trên tài nguyên MUST tách khỏi dấu trên node.

#### Scenario: Bookmark tài nguyên của node
- **WHEN** người dùng bookmark một tài nguyên có trong node
- **THEN** hệ thống lưu item loại tài nguyên kèm tiêu đề và URL, dấu trên node không đổi

#### Scenario: URL không thuộc node
- **WHEN** người dùng gửi URL không có trong tài nguyên của node
- **THEN** hệ thống từ chối với lỗi không tìm thấy và không tạo item

### Requirement: Tách dữ liệu theo lần giao
Item lưu trong ngữ cảnh một allocation MUST tách khỏi item của allocation khác và của roadmap tự học. Quyền theo allocation MUST được kiểm phía server.

#### Scenario: Cùng học sinh, cùng node, hai lớp
- **WHEN** học sinh ghi chú trên cùng node trong hai allocation khác nhau
- **THEN** hệ thống giữ hai item riêng và đọc theo allocation nào trả đúng ghi chú của allocation đó

#### Scenario: Allocation không thuộc người gọi
- **WHEN** người dùng gửi allocationId mà họ không phải người học hoặc không thuộc roadmap đó
- **THEN** hệ thống trả từ chối quyền và không tạo item

#### Scenario: Không có quyền xem roadmap
- **WHEN** người dùng không có allocationId, không phải chủ, không được cấp quyền và roadmap không PUBLIC
- **THEN** hệ thống trả từ chối quyền và không tạo item

#### Scenario: Entry OWNER không thay thế chủ thật
- **WHEN** người dùng không phải ownerId, roadmap GROUP và chỉ có entry permission OWNER, không có allocation hợp lệ
- **THEN** hệ thống từ chối với CANNOT_ACCESS_RESOURCE và không tạo item

### Requirement: Dữ liệu cá nhân chỉ thuộc người tạo
Mọi truy vấn đọc, tìm kiếm, sửa và xóa MUST giới hạn theo người gọi. Chủ roadmap, editor và giáo viên MUST NOT đọc hay sửa item của người khác, kể cả khi biết ID.

#### Scenario: Chủ roadmap không thấy ghi chú học sinh
- **WHEN** chủ roadmap gọi danh sách hoặc tìm kiếm bằng từ khóa có trong ghi chú của học sinh
- **THEN** kết quả không chứa item của học sinh đó

#### Scenario: Xóa item của người khác bằng ID
- **WHEN** người dùng xóa bằng ID item của người khác
- **THEN** hệ thống trả không tìm thấy và item không đổi

#### Scenario: Không đăng nhập
- **WHEN** yêu cầu tới API My Learning không có token hợp lệ
- **THEN** hệ thống trả 401

### Requirement: Cần ôn không đổi kết quả học
Bật hoặc tắt cần ôn MUST NOT đổi trạng thái tiến độ, điểm hay kết quả đã có. Dữ liệu này MUST không được dùng để suy ra hoàn thành.

#### Scenario: Node đã hoàn thành được đánh dấu cần ôn
- **WHEN** học sinh bật cần ôn trên node đang DONE
- **THEN** trạng thái DONE và kết quả giữ nguyên, item có dấu cần ôn

### Requirement: Danh sách và tìm kiếm trong nội dung đã lưu
Người dùng MUST liệt kê được item của mình có phân trang, mới cập nhật trước, lọc theo bookmark, cần ôn hoặc có ghi chú, và tìm theo từ khóa trong ghi chú, tên roadmap, tên node, tiêu đề tài nguyên đã lưu. Từ khóa MUST được xử lý như văn bản thường.

#### Scenario: Lọc cần ôn
- **WHEN** người dùng lọc cần ôn
- **THEN** danh sách chỉ gồm item của họ có dấu cần ôn

#### Scenario: Từ khóa có ký tự đặc biệt
- **WHEN** người dùng tìm bằng chuỗi như `.*` hoặc `(`
- **THEN** hệ thống tìm đúng chuỗi đó như văn bản, không lỗi và không trả toàn bộ dữ liệu

#### Scenario: Danh sách rỗng
- **WHEN** người dùng chưa lưu gì
- **THEN** hệ thống trả danh sách rỗng thành công

### Requirement: Trạng thái nguồn khi mở lại
Mỗi item trong danh sách MUST nêu trạng thái nguồn tại thời điểm đọc: còn dùng được, đã đổi phiên bản, node đã bị gỡ, mất quyền, hoặc roadmap không còn. Hệ thống MUST NOT tự chuyển item sang node khác và MUST giữ ghi chú của người dùng trong mọi trạng thái. Nội dung bài học MUST NOT được trả trong API này.

#### Scenario: Roadmap xuất bản bản mới vẫn còn node
- **WHEN** roadmap có bản Published mới và node vẫn tồn tại
- **THEN** item báo nguồn đã đổi và vẫn mở được

#### Scenario: Node bị gỡ
- **WHEN** bản Published hiện hành không còn node của item
- **THEN** item báo node đã bị gỡ, không có đường mở, ghi chú vẫn đọc và xóa được

#### Scenario: Mất quyền
- **WHEN** người dùng không còn quyền xem roadmap hoặc không còn trong allocation
- **THEN** item báo mất quyền, không có đường mở và không trả nội dung bài học

### Requirement: Ghi chú roadmap cũ giữ nguyên
Ghi chú cấp roadmap đã có MUST tiếp tục hoạt động như cũ và MUST hiển thị riêng trong My Learning, chỉ của chính người gọi. Hệ thống MUST NOT gán chúng vào node.

#### Scenario: Có ghi chú roadmap cũ
- **WHEN** người dùng có ghi chú cấp roadmap
- **THEN** My Learning hiển thị chúng ở mục riêng, không gắn node, và API ghi chú roadmap hiện có không đổi


### Requirement: Published hiện hành cho mọi item
Node/resource và sourceStatus của mọi item MUST dùng Published hiện hành sau kiểm quyền, gồm tự học và allocation. Ghim phiên bản theo lớp là khả năng tương lai, ngoài phạm vi hiện tại; khi triển khai phải xem lại MyLearningAccess và ánh xạ version/event với A/C theo design.md.

#### Scenario: Published hiện hành đổi khi item có allocation
- **WHEN** Published hiện hành có event mới và node của item theo allocation vẫn còn
- **THEN** item báo CHANGED; nếu node không còn thì báo NODE_REMOVED


### Requirement: Giao diện Saved và My Learning
Saved MUST nằm trên toolbar và mở popover trong biên panel qua portal, giữ state/draft/guard/API. Trang MUST thể hiện sourceStatus, privacy, lọc/search và xác nhận xóa đúng dữ liệu hiện hữu; không thêm API hoặc thống kê.

#### Scenario: Saved trong panel
- **WHEN** mở node rồi đóng/mở Saved
- **THEN** state tải eager một lần theo node/allocation, nháp giữ cùng node và reset khi đổi node; popover chỉ một card, có icon cờ/bookmark, privacy, note50000, resources khi có, link My Learning; Escape trả focus và click ngoài đóng

#### Scenario: Danh sách và xóa
- **WHEN** đọc My Learning hoặc xóa mục đã lưu
- **THEN** có card/status/Updated UTC tương đối/note3dòng có mở rộng khi overflow thật, nguồn không khả dụng chỉ xóa và không mất note; dialog trap focus/Cancel/Escape/error, xóa cuối trang lùi trang; search300ms/100ký tự, filters không count, pager số/empty/error Retry và legacy note+Updated độc lập

### Requirement: Điều hướng My Learning theo vai trò frontend
Navbar MUST ẩn My Learning cho TEACHER và nút Saved trên toolbar node MUST không hiện với TEACHER. Route /my-learning MUST cho STUDENT và từ chối TEACHER, kể cả token có cả hai role. Quyết định này chỉ đổi giao diện/route guard, không đổi quyền API dữ liệu riêng.

#### Scenario: Teacher mở đường dẫn trực tiếp
- **WHEN** TEACHER truy cập /my-learning
- **THEN** chuyển tới /forbidden, không mount trang; STUDENT không có TEACHER vẫn được mở

#### Scenario: Token có cả hai role
- **WHEN** người dùng có cả STUDENT và TEACHER truy cập /my-learning
- **THEN** bị từ chối như TEACHER vì deny được kiểm trước allow

#### Scenario: Navbar theo vai trò
- **WHEN** profile là TEACHER
- **THEN** Navbar không hiện mục My Learning; STUDENT vẫn thấy

#### Scenario: Teacher mở node
- **WHEN** TEACHER mở nội dung một node
- **THEN** toolbar không có nút Saved; STUDENT ở chế độ học vẫn thấy

#### Scenario: Route khác không bị ảnh hưởng
- **WHEN** route không khai báo forbiddenRoles
- **THEN** ProtectedRoute hoạt động như trước
