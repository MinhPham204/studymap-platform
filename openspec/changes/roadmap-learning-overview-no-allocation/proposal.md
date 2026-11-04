# Proposal

## Why

Trang xem roadmap hiện tách **Assignments** và **Resources** thành hai lối vào; người dùng phải dò nhiều chỗ để hiểu nội dung theo từng node. Giáo viên và học sinh cần một panel **Learning Kit** duy nhất cho nội dung Published hiện hành, với hành động và dữ liệu cá nhân phù hợp từng vai trò.

## What Changes

- Thay nút **Assignments** và mục **Action → Resources** trên roadmap không có allocation bằng lối vào **Learning Kit**.
- Bổ sung nút Learning Kit vào trang **Published Preview**, dùng đúng snapshot Published đang được preview.
- Learning Kit tổng hợp Published hiện hành trên toàn roadmap, nhóm Quiz, Assignment, Flashcard và Resource theo node; hỗ trợ tìm kiếm/lọc và mở đúng node.
- Giáo viên xem nội dung Published dùng chung ở chế độ đọc. Learning Kit không có nút Edit Draft, không sửa trực tiếp Published và không quản lý/chấm submissions; giáo viên có quyền sửa vẫn dùng Action → Edit Draft của roadmap.
- Học sinh thấy cùng danh sách nội dung nhưng có trạng thái học cá nhân và hành động hiện có để bắt đầu/tiếp tục Quiz, nộp/mở Assignment và mở Flashcard; Resource mở/tải theo quyền hiện hành.
- Giữ các workspace Assignment và luồng quản lý bài nộp đang có ở nơi khác; không xóa route hoặc chức năng đó.
- Không thay đổi luồng có `allocationId`: class placements/overrides, lớp, deadline và báo cáo lớp nằm ngoài change này.
- Không thêm công thức phần trăm hoàn thành hoặc ngưỡng Quiz mới; tuân theo quyết định D01 còn OPEN và các trạng thái hiện có.
- Giao diện phải tuân thủ đầy đủ rule và component hiện hành của project, đồng nhất với toàn ứng dụng, responsive, chỉn chu và đẹp mắt; ưu tiên hover phù hợp, đồng thời có focus/disabled state và thao tác bàn phím. Không yêu cầu kiểm thử giao diện.
- Sau khi hoàn thành task, bắt buộc tạo file báo cáo tại `docs/reports/roadmap-learning-overview-no-allocation-report.md`.

## Capabilities

### New Capabilities

- `roadmap-learning-overview`: Learning Kit đọc Published theo node, kết hợp tài liệu và hoạt động học với trình bày/hành động phân biệt theo giáo viên và học sinh.

### Modified Capabilities

- Không sửa hợp đồng tái sử dụng asset hay quyền file hiện hành; capability mới quy định hành vi tổng hợp và trình bày Learning Kit.

## Impact

- **Phân loại:** Phase 2 follow-up; F01 (resources) và F03 (learning activities). Owner chính: A, vì thay đổi tập trung vào roadmap viewer/editor/resource presentation. Theo yêu cầu của chủ dự án, change không yêu cầu B/C review.
- **Repo chính:** `memap-frontend` (roadmap viewer và Published Preview); có thể sửa API tích hợp hiện hữu trong `roadmap-service` nếu API theo vai trò hiện không trả đủ inventory Published, nhưng không tạo microservice mới.
- **Hiện có để tái sử dụng:** `RoadmapResourcesPanel` đã đọc tài liệu Published và nhóm theo node; ContentView đã có card/hành động hoạt động theo node; Assignment workspaces teacher/student đang hoạt động riêng.
- **Cần thay:** các lối vào Resources/Assignments trên trang xem roadmap không allocation và cách tổng hợp chúng thành một inventory theo node.
- **Bảo toàn:** quyền truy cập roadmap/file, Published hiện hành làm nguồn cho người học, trạng thái cá nhân học sinh, Edit Draft tách khỏi Published, Assignment workspaces/routes hiện hữu.
- `docs/codex/README.md` và `docs/TEAM_PLANS.md` không có trong checkout hiện tại; phân loại/owner ở trên dựa vào OpenSpec config và quy tắc phân công trong AGENTS.md. Không đưa deadline hay completion formula đang OPEN vào yêu cầu.
