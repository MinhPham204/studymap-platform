# Design

## Context

Hiện trạng ngày 02/12/2026:

- `RoadmapService.getAccessibleRoadmaps`: nếu người dùng có lượt giao, `sharedCatalogWithAllocations` tải toàn bộ chia sẻ trực tiếp (`Pageable.unpaged()`), nối với các dòng của `ClassRoadmapAllocationService.listSharedRoadmaps` (mỗi lượt giao một dòng), sắp xếp và cắt trang trong bộ nhớ. Không có lượt giao thì phân trang ở Mongo.
- Dòng lượt giao đã có Published metadata, preview, tiến độ theo `allocationId`, nhưng `nodes` là mảng rỗng, nên `RoadmapItem` đếm 0 topic.
- Dòng chia sẻ trực tiếp dùng `RoadmapCatalogEnricher` (`BY_PERMISSION`): preview/tiến độ tự học từ Published, hoặc working copy nếu người xem có `EDIT`.
- Người tiêu thụ duy nhất của `/accessible` là `Dashboard.tsx` (`memap-frontend`).
- Spec danh mục roadmap (`roadmap-catalog`) nằm trong change `redesign-roadmap-dashboard` chưa archive, nên change này tạo capability mới thay vì sửa spec chính.

## Goals / Non-Goals

**Goals:** mỗi roadmap một thẻ; tiến độ, hạn và ngữ cảnh mở tách theo nguồn; phân trang đúng theo roadmap; sửa "0 topics".

**Non-Goals:** đổi lưu tiến độ, đổi cách mở/kiểm quyền lượt giao, phân trang ở Mongo cho nhánh có lượt giao.

## Decisions

1. **Gộp ở backend, giữ endpoint.** Gộp ở frontend sẽ sai trang và tổng số. Giữ URL `/accessible` và `PageResponse<RoadmapResponse>`, thêm vào `RoadmapResponse`:

   ```text
   sources: [{
     kind: "CLASS" | "DIRECT",
     classId, className, groupId, groupName, allocationId,   // null khi DIRECT
     publishedAvailable, progress {done,total},
     startAt, deadlineAt                                       // null khi DIRECT
   }]
   ```

   Ở mục gộp, `classId`, `className`, `allocationId`, `progress` cấp mục để `null`, tránh client hiểu nhầm một nguồn là của cả mục. Các list khác (`my-roadmap`, `public`) không có `sources`. Loại bỏ phương án endpoint mới vì chỉ có một người tiêu thụ và phải duy trì hai đường.

2. **Khóa gộp là `roadmapId`.** Sau khi có dòng chia sẻ trực tiếp và dòng lượt giao, nhóm theo `id`. Phần chung: nếu có nguồn lượt giao thì lấy từ dòng lượt giao (Published), nếu không thì từ dòng chia sẻ trực tiếp. Lọc tìm kiếm/danh mục chạy trên phần chung, rồi mới sắp xếp và cắt trang; `totalElements` = số mục. Sắp xếp `updated` dùng giá trị lớn nhất trong các dòng lượt giao (không dùng thời điểm sửa working copy của chia sẻ trực tiếp, để phần chung chỉ phản ánh Published); mặc định giữ thứ tự theo `id`. Khi có lượt giao, danh sách lượt giao và chia sẻ trực tiếp được đọc không lọc rồi mới lọc trên mục, để không mất nguồn khi tên working copy khác tên Published. `permission` và số sao của mục lấy từ chia sẻ trực tiếp nếu có. Thứ tự nguồn trong một mục: lượt giao theo tên lớp rồi `allocationId`, chia sẻ trực tiếp cuối.

3. **Nhánh không có lượt giao** vẫn phân trang ở Mongo; mỗi mục chỉ có một nguồn `DIRECT`. Nhánh có lượt giao vẫn nạp toàn bộ trong bộ nhớ như hiện nay (số roadmap mỗi học sinh nhỏ); rủi ro ghi bên dưới.

4. **Dữ liệu nguồn lượt giao** lấy thêm trong `listSharedRoadmaps`: `startAt`, `deadlineAt` của lượt giao (lịch cả lượt, không tính hạn node), tên nhóm tải một lần cho các `groupId`. Không tính hạn hiệu lực theo từng học sinh.

5. **Frontend:** `RoadmapItem` biến thể `shared` hiện danh sách nguồn khi có `sources`. Thẻ một nguồn: cả thẻ là liên kết như hiện nay. Nhiều nguồn: tiêu đề không phải liên kết; mỗi dòng là liên kết (dòng chưa bắt đầu là văn bản kèm "Starts <ngày>"); hiện 2 dòng đầu, nút "+N more" mở rộng. Vòng tiến độ cấp thẻ chỉ hiện khi có một nguồn. Sửa "0 topics": dùng `preview.nodes` khi `nodes` rỗng hoặc vắng; backend cũng đặt `nodes = null` cho mục gộp. Danh sách chủ roadmap (`emails[roadmap.id]`) không đổi. Key của thẻ đổi về `roadmap.id`.

6. **Hợp đồng:** cập nhật `roadmap-service/docs/SHARED_ROADMAP_ALLOCATIONS.md` (mục mỗi lượt giao một dòng và thứ tự phân trang) và thêm delta CT-03 vào `docs/codex/CONTRACTS.md`. C là bên sở hữu danh sách lượt giao, cần review.

## Risks / Trade-offs

- [Client cũ đọc `allocationId` cấp mục] → chỉ Dashboard dùng; frontend và backend phải triển khai cùng lúc. Nếu backend đi trước, thẻ gộp mở roadmap không kèm lớp; ghi trong Migration Plan.
- [Nạp toàn bộ trong bộ nhớ] → giữ như hiện nay; phù hợp quy mô hiện tại, ghi nhận để tối ưu sau.
- [Phần chung khác nhau giữa dòng trực tiếp và Published] → khi có lượt giao, luôn dùng Published để không lộ Draft cho người học.
- [Thẻ cao thấp khác nhau] → giới hạn 2 dòng hiện sẵn.

## Migration Plan

Không đổi dữ liệu. Triển khai `roadmap-service` và `memap-frontend` cùng đợt. Khôi phục bằng phiên bản code cũ của cả hai.
