# Đề xuất

## Lý do

Danh mục roadmap hiện là một danh sách phẳng, khiến các chủ đề liên quan khó tìm và khó dùng nhất quán giữa trang admin với form tạo roadmap. Phân thành hai cấp giúp dễ quản lý mà vẫn giữ nguyên ID category trong roadmap.

## Thay đổi

- Thêm Category Group do `roadmap-service` quản lý và gắn mỗi category vào một nhóm.
- Cung cấp CRUD cho admin; màn hình admin chia hai cột, nhóm bên trái và category thuộc nhóm đang chọn bên phải.
- Thêm category qua dialog gọn, gồm tên và nhóm.
- Trong form tạo roadmap cho giáo viên/admin, dùng popover tìm kiếm có accordion theo nhóm; lựa chọn vẫn gửi ID category hiện tại.
- Giữ category cũ trong nhóm `Chưa phân nhóm` cho đến khi admin chuyển nhóm.
- Tuân thủ quy tắc giao diện MeMap hiện hành, gồm hover, focus bàn phím và bố cục responsive.

## Khả năng

### Khả năng mới
- `roadmap-category-taxonomy`: Phân nhóm category roadmap thành hai cấp, quản lý và chọn category.

### Khả năng được sửa đổi

Không có.

## Tác động

- **Owner:** A — taxonomy roadmap; reviewer C theo quy tắc phân công dự án.
- **Repository:** `roadmap-service`, `memap-admin-frontend`, `memap-frontend`, OpenSpec root.
- **API:** Thêm endpoint cho group và trả `groupId`/`groupName`; giữ nguyên category ID và payload tạo roadmap.
- **Dữ liệu:** Thêm Mongo document cho group và `groupId` trên category; category cũ vẫn đọc được như chưa phân nhóm. Không truy cập DB chéo service.
- **Kiểm thử/tài liệu:** Cập nhật hướng dẫn API; kiểm tra CRUD group, gắn category, dữ liệu cũ và luồng chọn category.
