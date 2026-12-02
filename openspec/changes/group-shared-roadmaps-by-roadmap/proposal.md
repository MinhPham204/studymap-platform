# Proposal

## Why

Trang "Shared with me" đang hiện một thẻ cho mỗi lượt giao lớp và một thẻ cho lượt chia sẻ trực tiếp. Một roadmap giao cho nhiều lớp hiện thành nhiều thẻ gần như giống hệt nhau: dữ liệu demo local ngày 01/12/2026 có 6 roadmap nhưng hiện 16 thẻ, người dùng tưởng dữ liệu bị nhân bản. Thẻ giao qua lớp còn ghi "0 topics" dù tiến độ là 0/8. Ngày 02/12/2026 người dùng (owner B) chọn gộp mỗi roadmap thành một thẻ.

## Thông tin change

- **Task nhóm:** C2 (danh sách roadmap được giao), dashboard roadmap; sửa lỗi hiển thị do B thực hiện.
- **Owner chính:** B. **Reviewer:** C (hợp đồng danh sách lượt giao, quyền lớp), A (metadata Published).
- **Repo bị tác động:** `roadmap-service`, `memap-frontend`, `docs` (hợp đồng).
- **Dxx:** không chặn. Việc kế thừa kết quả giữa các lớp còn OPEN, nên change này giữ tiến độ tách theo từng nguồn.

## What Changes

- **BREAKING (API)** `GET /api/roadmap/accessible` trả mỗi roadmap một mục, kèm danh sách `sources`: mỗi lượt giao lớp hiện hành và lượt chia sẻ trực tiếp là một nguồn. Phân trang, tìm kiếm, lọc và sắp xếp tính theo roadmap. Người dùng duy nhất là trang Dashboard của `memap-frontend`.
- Mỗi nguồn mang ngữ cảnh mở và tiến độ riêng: lớp, nhóm (nếu giao cho nhóm), `allocationId`, ngày bắt đầu, hạn và trạng thái Published khả dụng.
- Thẻ Shared hiện phần chung của roadmap (tên, mô tả, preview, số topic, tài liệu) và danh sách nguồn; mỗi dòng mở đúng ngữ cảnh. Thẻ chỉ có một nguồn mở như hiện nay.
- Lượt giao chưa tới ngày bắt đầu hiện ngày bắt đầu và chưa mở được.
- Sửa "0 topics": số topic lấy từ preview khi danh sách không gửi node.

## Ngoài phạm vi

- Không đổi quyền, cách lưu tiến độ, bài riêng của lớp, lịch hoặc cách mở roadmap theo lượt giao.
- Không cộng hay kế thừa tiến độ giữa các lớp.
- Không đổi danh sách "My Roadmaps" và "Public Roadmaps".

## Capabilities

### New Capabilities

- `shared-roadmap-list`: danh sách roadmap được chia sẻ hoặc giao cho người học, gộp theo roadmap, với ngữ cảnh học và tiến độ riêng từng nguồn.

### Modified Capabilities

(không có; danh mục roadmap hiện nằm trong change chưa archive `redesign-roadmap-dashboard`, xem design.)

## Impact

- **Tái sử dụng:** `ClassRoadmapAllocationService.listSharedRoadmaps` (lọc thành viên, nhóm, Published, tiến độ theo lượt giao), `RoadmapCatalogEnricher` (preview, tiến độ tự học), `RoadmapItem`, phân trang Dashboard.
- **Cần sửa:** `RoadmapService.sharedCatalogWithAllocations` và nhánh không có lượt giao của `getAccessibleRoadmaps`; `RoadmapResponse` thêm `sources`; `RoadmapItem` và kiểu DTO frontend.
- **Hợp đồng:** delta CT-03 (danh sách lượt giao cho người học) trong `docs/codex/CONTRACTS.md` và `roadmap-service/docs/SHARED_ROADMAP_ALLOCATIONS.md` (mục 10–11 đang ghi mỗi lượt giao một dòng).
- **Phụ thuộc:** `implement-c2-class-allocation` (chưa archive) định nghĩa lượt giao; `restrict-roadmap-assign-publish-to-owner` không xung đột.
