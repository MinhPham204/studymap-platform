# Proposal

## Why

F01/A3 quy định tài liệu học tập thuộc node. Hiện editor chỉ cho thêm `node.resources` ở Resource node, còn nút Resources trên `ViewRoadmapPage` ghi vào `RoadMap.resources` riêng. File thêm ở trang xem không xuất hiện trong bài học, khiến giáo viên tưởng đã giao tài liệu nhưng người học không thấy. Phần đầu roadmap cần cho biết roadmap có tài liệu nào và mỗi tài liệu thuộc bài học nào.

## What Changes

- Cho người có quyền sửa quản lý tài liệu ngay trên node Topic hoặc Resource trong editor Draft. Giữ `node.resources` là nguồn dữ liệu của tài liệu học tập; không thêm một REST writer cho toàn Draft.
- Hiển thị ở đầu roadmap danh mục tổng hợp từ các node của Published hiện hành, có tên node và liên kết điều hướng tới node. Danh mục phản ánh Published và quyền xem file hiện hành.
- Bỏ luồng tạo/hiển thị `RoadMap.resources` cấp roadmap. Môi trường dev sẽ được reset dữ liệu roadmap liên quan trước khi áp dụng nên change không có migration legacy; hướng dẫn reset phải liệt kê dữ liệu phụ thuộc để tránh allocation/evidence trỏ tới roadmap đã xóa.
- Đồng bộ quyền đọc/xóa file và tài liệu API theo nguồn tham chiếu mới, tránh danh sách đầu roadmap và màn học cho kết quả khác nhau.

## Capabilities

### New Capabilities

- `roadmap-resource-ownership`: Một nguồn tài liệu học tập theo node và danh mục tổng hợp Published.

### Modified Capabilities

- `roadmap-versioned-publishing`: Draft/Published và quyền đọc danh mục tài liệu theo Published hiện hành.

## Impact

Owner A / A3 / F01, Phase 2. Theo yêu cầu chủ dự án, change này không cần B/C review và không yêu cầu test giao diện. Repo dự kiến: `memap-frontend`, `roadmap-service`, `storage-service` nếu hợp đồng quyền file thay đổi, `docs`, OpenSpec root. Phụ thuộc A1 và A3 hiện có, quyết định D08/D09/D16. Không gồm opened/completed, video tracking, migration legacy, cleanup bytes hoặc thay đổi allocation của C. Sau khi hoàn thành phải có file báo cáo riêng ghi phạm vi, thay đổi và kết quả kiểm tra đã thực hiện.
