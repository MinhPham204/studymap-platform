# Proposal

## Why

Trang `/classes` và `/classes/:classId` hiện dùng nhiều bề mặt trắng, chữ `slate-*` và các khối chức năng nối dài; chi tiết lớp khó quét và thiếu nhất quán với giao diện Memap. Cần sắp lại thứ bậc, điều hướng và trạng thái tương tác theo rule UI hiện hành để giáo viên và học sinh tìm đúng việc cần làm.

## What Changes

- Thiết kế lại danh sách lớp với tiêu đề, hành động theo vai trò, ô tìm/lọc trên dữ liệu đã tải và card lớp có thông tin cần thiết, dễ thao tác bằng bàn phím.
- Thiết kế lại chi tiết lớp: phần đầu gọn; các mục Lộ trình, Học sinh & nhóm, Thông báo, Cài đặt. Mỗi allocation hiển thị gọn; chỉ mở chi tiết khi cần xem tài nguyên riêng lớp, lịch sử thay đổi và yêu cầu làm lại.
- Dời mã/link mời vào khu vực Học sinh & nhóm hoặc Cài đặt; giữ quyền chủ lớp và luồng tham gia/rời lớp hiện có.
- Thống nhất token màu, Nunito cho UI, khoảng cách, bo góc, responsive và các trạng thái hover/focus/disabled/loading/error/empty. Không thay đổi API, quyền, dữ liệu hoặc nghiệp vụ allocation.
- Khi apply, lập report triển khai và file checklist riêng cho các ca cần mở/điều khiển màn hình; chủ dự án tự chạy các ca đó và ghi `NOT RUN` cho tới khi có kết quả.

## Capabilities

### New Capabilities

- `class-workspace-navigation`: Cách tìm lớp và điều hướng các phần của chi tiết lớp theo vai trò, trạng thái và khả năng truy cập.

### Modified Capabilities

- Không có main spec tương ứng trong OpenSpec root hiện tại.

## Impact

- **F04, nhóm C1/C2, owner chính:** chủ dự án; không yêu cầu A hoặc C review theo chỉ đạo. Chỉ tác động `memap-frontend` và tài liệu báo cáo/checklist trong change; không dự kiến sửa backend.
- Tái sử dụng route `/classes`, `/classes/:classId`, service `classroomService`, `ClassGroups`, `ClassAnnouncements`, panel placement/history/redo và shell Memap hiện có. Sửa bố cục/cấu trúc UI của `ClassesPage`, `ClassDetailPage` và các component lớp liên quan.
- Rule áp dụng: `.github/instructions/typography.instructions.md`, `color-palette.instructions.md`, `docs/palette.md`, `.github/agents/ui-expert.agent.md` trong `memap-frontend`, cùng `docs/implementation-plan/ACCEPTANCE.md`. `memap-frontend/DESIGN.md` mô tả sản phẩm obello với font/palette khác; khi xung đột, rule Memap chuyên biệt và token đang dùng trong app được ưu tiên, sai khác được ghi trong report.
- Phụ thuộc hợp đồng allocation current Published của `author-named-roadmap-variants-with-reusable-content`; C2 vẫn có các task nghiệp vụ riêng đang mở. D07 và D14 còn OPEN, nên change này không quyết định duyệt lời mời hoặc chính sách deadline.
