# Thiết kế

## Bối cảnh

`roadmap-service` hiện lưu `RoadmapCategory` dạng phẳng (`name`, `description`) và cung cấp CRUD tại `/api/roadmap-category`. `memap-admin-frontend` có bảng danh mục phẳng và form tạo inline. `memap-frontend` dùng `CreateRoadmapForm` và gửi `roadmapCategoryId`; hợp đồng này cần được giữ nguyên. Category hiện có chưa có tham chiếu nhóm.

## Mục tiêu và ngoài phạm vi

**Mục tiêu:** Lưu và quản lý group trong Roadmap service, gán category vào group, giữ category cũ và dùng chung taxonomy ở hai giao diện.

**Ngoài phạm vi:** Thay đổi ý nghĩa payload tạo roadmap, quy tắc sở hữu/hiển thị roadmap, thêm cấp phân nhóm thứ ba, hoặc bắt buộc các màn AI/lịch sử phải dùng group.

## Quyết định

1. Thêm Mongo document `RoadmapCategoryGroup` và CRUD chỉ dành cho admin tại `/api/roadmap-category/groups`. Category lưu `groupId`; response trả thêm `groupId` và `groupName`. Service lấy tên group khi trả response và xác thực group đang hoạt động.
2. Tiếp tục đọc được category cũ. Category không có `groupId` hợp lệ xuất hiện trong nhóm tổng hợp `Chưa phân nhóm`. Admin có thể sửa và gán lại. Không cho xóa group khi còn category đang hoạt động tham chiếu đến group.
3. Giữ nguyên `roadmapCategoryId` trong payload tạo/cập nhật. Group chỉ là metadata phân loại; không đổi cách lưu roadmap.
4. Admin dùng trang hai cột; thao tác group nằm ở cột group. Dialog tạo/sửa category gồm tên, mô tả (giữ tương thích) và chọn group.
5. Form tạo roadmap dùng popover có tìm kiếm và nhóm có thể thu gọn, hiển thị lựa chọn hiện tại, hỗ trợ bàn phím và các trạng thái tải. Draft hiện tại vẫn lưu nguyên ID category.
6. Style dùng màu semantic, DM Sans, spacing và focus pattern hiện có của MeMap; hover làm nổi hàng và option mà không gây xê dịch bố cục. Trên mobile, hai cột xếp dọc và giới hạn vùng cuộn dialog/popover.

## Rủi ro và phương án xử lý

- **Category cũ không có group:** tạo nhóm tổng hợp `Chưa phân nhóm`, giữ hiển thị và cho phép chuyển nhóm.
- **Group bị xóa khi category còn tham chiếu:** backend từ chối xóa nếu còn tham chiếu hoạt động.
- **Đổi tên group khiến nhãn lưu ở nhiều nơi bị cũ:** chỉ lưu ID group và lấy tên từ service khi trả response.
- **Không tải được danh sách trong picker:** hiển thị rõ trạng thái tải/lỗi/rỗng và cho phép thử lại.

## Triển khai và hoàn tác

Không cần database migration vì Mongo có thể bổ sung `groupId`. Triển khai endpoint backend trước, sau đó admin và picker roadmap. Khi hoàn tác, ID category và dữ liệu roadmap hiện tại vẫn nguyên vẹn; danh sách đọc cũ vẫn khả dụng vì `groupId` là trường tùy chọn.

## Câu hỏi còn mở

Không có. Admin tự quản lý group; không giả định danh sách group được định nghĩa sẵn.
