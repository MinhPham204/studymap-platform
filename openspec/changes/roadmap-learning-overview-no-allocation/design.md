# Design

## Context

Xem `proposal.md` và spec delta `roadmap-learning-overview`. Hiện `ViewRoadmapPage` mở `RoadmapResourcesPanel` từ action Resources, còn nút Assignments điều hướng tới workspace teacher/student. `ContentView` đã đọc activity theo node nhưng tách API theo role. Route không có `allocationId` phải dùng Published hiện hành dùng chung. Tên hiển thị đã chốt cho panel hợp nhất là **Learning Kit**.

## Goals / Non-Goals

**Goals:**

- Tạo một điểm vào Learning Kit trong roadmap view không allocation, thay lối vào Assignments và Action → Resources; thêm cùng panel vào Published Preview.
- Hiển thị Published inventory theo node, dùng cùng nguồn đếm cho giáo viên/học sinh.
- Giữ quyền riêng tư, hành vi file và hành động học hiện có; thiết kế tương thích với màn hẹp và keyboard.

**Non-Goals:**

- Không sửa Assignment submission/teacher grading workspace; không thêm nút Manage submissions vào Learning Kit.
- Không làm việc với allocation, class placements/overrides, deadline hay báo cáo lớp.
- Không cho sửa Published trực tiếp, không chỉnh editor Draft trong Learning Kit.
- Không đặt quy tắc điểm, completion percentage, ngưỡng Quiz hoặc gate node mới.

## Decisions

### 1. Một modal/drawer tổng hợp từ toolbar roadmap

- Thay nút Assignments và action Resources bằng một nút Learning Kit mở panel/modal; không chuyển trang người dùng ra khỏi roadmap. Published Preview cũng mở cùng panel và truyền snapshot Published hiện tại vào panel, không tải từ nguồn khác.
- Trên desktop dùng layout/modal cuộn trong vùng nội dung; trên mobile dùng panel gần toàn màn hình. Header có tổng Resource và activity; phần chính tìm kiếm/lọc và các nhóm node có thể thu gọn.
- Node theo thứ tự Published. Resource theo `resource.order`; activity theo `attachment.position`; type chips phân biệt Resource, Quiz, Assignment và Flashcard. Nút mở node đóng Learning Kit rồi focus node tương ứng.
- Dùng lại pattern, token màu, typography, border, spacing và interaction của roadmap hiện hành. Giao diện phải đồng nhất, chỉn chu, đẹp mắt; ưu tiên hover phù hợp và vẫn phải có focus-visible, disabled, loading, empty, error cùng thao tác bàn phím. Không có nút refresh/retry trong panel; khi tải lỗi, người dùng đóng rồi mở lại panel. Không yêu cầu kiểm thử giao diện.

### 2. Published manifest là nguồn chuẩn cho inventory/count

- Dùng `RoadmapPublishedResponse` của roadmap hiện hành: `nodes[].resources` là nguồn Resource; `attachments[]` lọc theo `scope`/`nodeId` là manifest hoạt động. Không lấy Draft để render Learning Kit và không tự suy ra attachment từ quiz/assignment collection.
- Với route không có `allocationId`, không gọi API class placements và không trộn asset riêng lớp. Giữ `logicalActivityId`, `assetType`, `assetId` và `position`; tránh đếm một asset lặp nhiều lần nếu manifest/endpoint đã biểu diễn cùng inventory theo ID/type.
- Số tổng và số nhóm luôn tính từ manifest, không từ số chi tiết tải thành công. Điều này ngăn giáo viên/học sinh thấy count khác chỉ vì endpoint chi tiết theo role trả khác nhau.
- Legacy attachment cấp roadmap nếu còn trong Published được đưa vào nhóm riêng “Chưa gắn node (legacy)”; không tự gắn chúng vào node.

### 3. API chi tiết bổ sung dữ liệu theo quyền, không định nghĩa lại inventory

- Tận dụng API/resource readers hiện có. Resource giữ nguyên `getResourceHref`, preview/download và kiểm tra quyền file hiện tại.
- Teacher có thể lấy chi tiết asset bằng API hiện dùng trong preview; student lấy quiz status, assignment submission state và flashcard khả dụng bằng API student tương ứng. Dữ liệu learner chỉ gắn với chính user đang đăng nhập.
- Ghép detail theo cặp `assetType + assetId` vào manifest. Nếu chi tiết một asset bị lỗi/thiếu, giữ vị trí và count của manifest, hiện trạng thái “Không tải được chi tiết”; không xóa ngầm item. Người dùng có thể đóng rồi mở lại panel để tải lại. Nếu API không cung cấp quyền đọc chi tiết đã gắn Published, bổ sung/điều chỉnh endpoint trong `roadmap-service` theo hợp đồng hiện có, không truy cập DB chéo hoặc tạo service mới.
- Cùng Published và không allocation, teacher/student thấy cùng inventory. Teacher không thấy progress cá nhân; student thấy trạng thái của mình.

### 4. Hành động tách theo vai trò và trạng thái Published

- Teacher: danh sách Published read-only trong Learning Kit; không có nút Edit Draft tại panel. Chỉnh sửa resource/activity vẫn diễn ra trong Editor Draft rồi Publish qua Action → Edit Draft của roadmap. Không hiện Manage submissions, điểm hoặc progress của học sinh.
- Student: Quiz bắt đầu/tiếp tục/xem lại theo trạng thái API; Assignment mở/nộp qua submission flow hiện có; Flashcard mở qua student session; Resource mở/tải theo quyền. Không tạo link thay thế quyền file.
- Giữ các route/workspace Assignment hiện tại. Learning Kit chỉ thay lối vào trên roadmap; việc quản lý submissions nằm ở điểm khác như người dùng đã chốt.
- Hiển thị trạng thái activity gốc hiện có. Không tổng hợp percentage hoặc chặn node vì D01 còn OPEN.

### 5. Quyền roadmap và Resource

- Learning Kit chỉ tải Published qua service có authorization hiện hành. Không có quyền roadmap thì không trả danh sách; quyền file được kiểm tra lại lúc open/download.
- Public/private roadmap giữ nguyên chính sách hiện tại. Metadata hiển thị trong Learning Kit không tạo quyền lâu dài cho bytes của file.

## Risks / Trade-offs

- **Student API detail khác manifest** → manifest giữ counts/slot; item lỗi có placeholder và được tải lại khi người dùng đóng/mở panel, đồng thời contract/API được hoàn thiện nếu thiếu quyền đọc hợp lệ.
- **Roadmap lớn làm modal dài** → nhóm node thu gọn, search/filter và danh sách cuộn; giữ node title, totals và thứ tự để định hướng.
- **Thay nút Assignments làm mất shortcut** → chỉ gỡ shortcut khỏi roadmap; không xóa workspace/routes, quyền hoặc luồng chấm/nộp bài.
- **Role API có thể trả learner progress khi dùng nhầm** → chỉ dùng response phù hợp role; Learning Kit phía teacher loại bỏ trạng thái attempt/submission cá nhân.

## Migration Plan

- Không đổi schema, dữ liệu, attachment hay Published. Có thể rollout/revert frontend component và route entrypoint độc lập.
- Không chạy migration dữ liệu; không tác động allocation hoặc evidence cũ.

