# Design

## Context

Xem `proposal.md` và `specs/class-workspace-navigation/spec.md`. Hiện `ClassesPage` có grid card cơ bản; `ClassDetailPage` render invite, roadmap allocations, students, groups và announcements thành một chuỗi dài. `ClassActivityPlacementPanel`, `ClassRoadmapChangeHistory`, `ClassRedoRequirementsPanel` hiện được render cho mỗi allocation. Route `/classes` và `/classes/:classId` cùng `classroomService` đã có; `ClassDetailPage` đang sửa dở trong working tree, phải giữ các thay đổi đó.

Rule Memap chuyên biệt là typography Nunito (`.github/instructions/typography.instructions.md`), màu semantic/Tailwind đã định nghĩa (`color-palette.instructions.md`, `docs/palette.md`) và hướng dẫn UI (`.github/agents/ui-expert.agent.md`). `DESIGN.md` hiện ghi obello/Matter và palette không khớp app; report cần ghi rõ xung đột, không áp dụng các token obello vào màn lớp. Nghiệm thu F04 nằm ở `docs/implementation-plan/ACCEPTANCE.md`. `docs/codex/README.md` và `docs/TEAM_PLANS.md` được AGENTS.md nhắc tới nhưng không có trong checkout hiện tại; không suy diễn từ hai file này.

## Goals / Non-Goals

**Goals:** Bố cục và điều hướng lớp nhất quán; mọi hành động hiện có vẫn tới đúng API/route và giữ quyền; trạng thái UI có thể kiểm tra tự động và qua checklist thủ công.

**Non-Goals:** Thay đổi DTO/API, membership, allocation, deadline, notification delivery, lịch sử kết quả hoặc quyết định D07/D14; tạo dashboard/chỉ số chưa có dữ liệu; thiết kế lại Editor/assignment workspace.

## Decisions

1. **Giữ route và chia nội dung chi tiết bằng khu vực trong cùng trang.** Điều hướng Lộ trình, Học sinh & nhóm, Thông báo, Cài đặt dùng URL state hoặc hash có thể mở lại và quay lại; ưu tiên semantic tabs nếu chỉ một panel hiện tại được mount. Chọn một mô hình điều hướng nhất quán với shell hiện hữu khi apply, có `aria-selected`/`aria-controls` hoặc liên kết định vị tương ứng. Không tạo backend route mới. Phương án trang cuộn với anchor ít công sửa hơn nhưng vẫn giữ mật độ nội dung lớn.
2. **Mỗi allocation có một hàng/card tóm tắt và phần chi tiết đóng/mở.** Tên roadmap, trạng thái current Published và các liên kết chính hiện ngay; placement/history/redo chỉ xuất hiện khi mở và đúng vai trò. Dùng `allocationId` làm identity, không dùng version picker. Giữ nguyên nguồn dữ liệu và refresh/error behavior; không đưa ID kỹ thuật dài vào dòng tóm tắt, nhưng có thể đặt trong thông tin phụ nếu cần hỗ trợ.
3. **Danh sách lớp tìm trên dữ liệu đã tải.** Từ khóa được xử lý tại client vì `classroomService.list()` hiện trả tập lớp của tài khoản; không thêm API hay tính năng lọc server. Nếu số lượng lớn trong tương lai, tối ưu truy vấn thuộc change khác. Card không lồng button trong link; các hành động phụ đặt ngoài vùng link.
4. **Dùng token Memap và các component/utility hiện hữu.** Bề mặt chung dùng CSS semantic variables hoặc established Tailwind neutrals theo từng ngữ cảnh, không trộn màu inline mới. Nunito cho UI, Noto Serif chỉ cho nội dung học dài nếu có. Kiểm tra contrast, focus-visible, hover, disabled, loading/error/empty, overflow và breakpoint nhỏ/lớn. Không lấy font/palette obello trong `DESIGN.md` làm chuẩn cho sản phẩm Memap; ghi sự bất nhất vào report để xử lý tài liệu sau.
5. **Quyền tiếp tục do backend quyết định.** UI ẩn hành động owner khỏi student và xử lý 403/404; không suy ra quyền từ nội dung card. Giữ các query `classId`/`allocationId` khi mở roadmap và assignment. D08 đã chốt current Published theo roadmap; D07/D14 còn OPEN và không được giải quyết bằng cách đổi UI.

## Risks / Trade-offs

- Panel unmount khi đổi khu vực có thể xóa state form chưa lưu → thiết kế cảnh báo hoặc giữ mounted state phù hợp, và thêm test chuyển khu vực khi form đang mở.
- Nhiều allocation làm tải placement/history/redo sớm và dài trang → chỉ mở chi tiết khi cần; giữ loading/error riêng từng panel.
- Đổi navigation có thể làm hỏng deep link đến announcements/allocation → giữ URL cũ, hỗ trợ hash/query hiện có và test reload/back-forward.
- Tài liệu thiết kế mâu thuẫn → report liệt kê rule được áp dụng và chỗ cần chỉnh tài liệu, không tự thay thế bộ thiết kế toàn dự án trong change này.

## Migration Plan

Không migration dữ liệu. Triển khai trong `memap-frontend`, giữ route/API; rollback bằng revert các thay đổi UI của change mà không đụng dữ liệu lớp. Kiểm chứng tự động bằng type-check, component tests phù hợp, build/lint; các bước cần thao tác màn hình được ghi trong `MANUAL-UI-TEST.md` để chủ dự án tự thực hiện.
