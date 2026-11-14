# Design

## Context

`RightNodePanel` hiện render `NodeProperties` và `ResourceProperties` cùng lúc cho Topic. `ResourceProperties` chứa cả kiểu dáng node lẫn CRUD tài liệu, nên Topic bị chia luồng và có nguy cơ lặp thuộc tính giao diện. `ContentEdit` chỉ nhận nội dung Tiptap; `RoadmapViewer` chỉ mở `ContentView` khi bấm Topic và không truyền `resources`. `ResourceNode` render link ngay trên thẻ; Actions → Resources tổng hợp Published toàn roadmap. Nguồn dữ liệu, checkpoint/Publish và quyền file đã có từ `unify-roadmap-node-resources`.

## Goals / Non-Goals

**Goals:** Một khu quản lý tài liệu nhất quán cho giáo viên; tài liệu xuất hiện tại Topic/Resource node cho người học; không tạo hai danh sách hoặc đường ghi khác nhau.

**Non-Goals:** Đưa file vào HTML của Tiptap, thay schema `node.resources`, tự Publish, ghi nhận opened/completed, thay đổi quyền storage hoặc di chuyển dữ liệu legacy.

## Decisions

1. **Editor:** Tách phần CRUD tài liệu khỏi `ResourceProperties` thành component dùng chung theo `nodeId`/`node.data.resources`. Topic đặt component trong panel `ContentEdit`, tách rõ với vùng văn bản. Resource node mở cùng component trong panel quản lý tài liệu. Bảng thuộc tính hiện số lượng và nút Manage Resources; Topic chỉ dùng `NodeProperties` cho kiểu dáng để tránh hai bộ điều khiển style. Giữ `AddResourceModal` và `useUpdateNode`/Hocuspocus hiện có, không thêm REST writer.
2. **Reader:** Tạo component chỉ đọc cho tài liệu một node; `RoadmapViewer` truyền resource của node Published đang mở vào panel Topic và mở panel tài liệu khi chọn Resource node. Thẻ Resource node vẫn cho mở link trực tiếp. Component dùng một helper chung xác định URL/action PDF, ảnh, DOCX, video, HTTPS; quyền thực tế vẫn được storage kiểm tra mỗi request.
3. **Navigation:** Actions → Resources giữ vai trò mục lục toàn roadmap. Chọn node trong mục lục phải focus node và cho mở danh sách của node đó theo luồng reader; người học không phải quay lại Actions để xem tài liệu sau khi focus.
4. **UI:** Bắt buộc tuân thủ `memap-frontend/.github/instructions/typography.instructions.md` và `color-palette.instructions.md`, dùng component, cấu trúc panel, Nunito/Noto Serif, token/palette và spacing hiện có để đồng nhất toàn project. Hàng tài liệu, nút và link ưu tiên hover rõ, đồng thời có focus-visible; trạng thái rỗng, tải lên, lỗi và không thể preview có phản hồi rõ. Resource list là dữ liệu cấu trúc nằm cạnh nội dung bài học, không nhúng vào Tiptap HTML. Chủ dự án miễn test giao diện cho change này; vẫn kiểm tra type/build và các hợp đồng service cần thiết.

## Risks / Trade-offs

- `ContentEdit` hiện chỉ biết content và nodeId → truyền/tìm resource từ selected node hiện hành; giữ component đồng bộ khi autosave hoặc cộng tác viên khác sửa, tránh state bản sao cũ ghi đè.
- Node Resource có link trực tiếp và panel chi tiết → dùng cùng helper URL/permission để tránh khác hành vi; click link không kích hoạt mở panel ngoài ý muốn.
- Public/private đổi quyền khi panel đang mở → không cache URL như quyền lâu dài; storage kiểm tra mỗi request và UI phản hồi lỗi truy cập.
- Panel Topic có thể dài → section tài liệu tách khỏi nội dung, cuộn và nhãn rõ; không làm mất vùng soạn thảo chính.

## Migration Plan

Chỉ thay UI/frontend và tài liệu. Không làm migration legacy: chủ dự án cho biết dữ liệu roadmap/resource/Draft/checkpoint hiện tại của dev không quan trọng và chưa có tiến độ hoặc submission cần giữ. Reset database không phải điều kiện áp dụng change này; nếu cần reset dev, trước hết xác định đúng stack/database và các tham chiếu liên quan, rồi ghi thao tác thực tế trong báo cáo. Rollback UI về component cũ vẫn giữ dữ liệu node nếu chưa reset. Khi triển khai, cập nhật hướng dẫn giáo viên và bắt buộc tạo `docs/implementation-plan/NODE-RESOURCE-CONTENT-PANELS-REPORT.md` sau khi hoàn thành task; ghi code, phạm vi và PASS/FAIL/NOT RUN trung thực.
