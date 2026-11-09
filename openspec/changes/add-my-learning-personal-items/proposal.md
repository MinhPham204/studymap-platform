# Proposal

Task nhóm **B3 / F02** (phần dữ liệu cá nhân; truy vết P3-B1, một phần P3-B2 và P3-B4, B-P3-02/04/06/07/08/10/11/12/14/20/21/22). Owner chính **B**. Reviewer: **A** (nguồn, Published, định danh resource), **C** (quyền lớp, allocation). Repo: `roadmap-service`, `memap-frontend`, `docs` (local).

## Why

F02 yêu cầu người học bookmark, đánh dấu cần ôn, ghi chú và tìm lại nội dung của mình. Khảo sát mã ngày 06/11/2026: backend chưa có bookmark hay cần ôn, ghi chú chỉ có ở cấp roadmap (`RoadmapNote`, mỗi người một note trên một roadmap), và frontend chưa có route My Learning. Phần này không phụ thuộc A5/C3 nên làm được trước, trong khi video gate và bộ lọc tiến độ còn chờ.

## What Changes

- **Bổ sung (roadmap-service):** package `com.techmap.learning.mylearning` với collection `MyLearningItem` và API `/api/v1/my-learning` để lưu, đọc, liệt kê, tìm kiếm, xóa dữ liệu cá nhân của chính người gọi. Một item gắn với node hoặc một resource của node, có ba dấu độc lập: `bookmarked`, `needsReview`, `note`.
- **Bổ sung (roadmap-service):** đọc danh sách note roadmap cũ của chính người gọi (chỉ đọc). Không chuyển dữ liệu, không đoán node.
- **Bổ sung (memap-frontend):** route `/my-learning` với tìm kiếm, bộ lọc và trạng thái nguồn; khối thao tác cá nhân trong panel node (`ContentView`); mục menu.
- **Tái sử dụng:** kiểm quyền lớp `ClassRoadmapAllocationService.requireLearnerAllocationForRoadmap`, đọc Published `RoadmapVersionService.getCurrent`, `PageResponse`, `axiosInstance`, `error-handler`.
- Không đổi API note roadmap hiện có, không ghi vào `NodeProgressTracking`, không đổi HTML bài học.

## Capabilities

### New Capabilities
- `my-learning-saved-items`: dữ liệu học tập cá nhân (bookmark, cần ôn, ghi chú theo node/resource) cùng danh sách, tìm kiếm và trạng thái nguồn, chỉ chủ dữ liệu truy cập được.

### Modified Capabilities

Không có.

## Impact

- **API mới:** `/roadmap/learning/api/v1/my-learning/*` qua gateway. Không đổi hợp đồng cũ.
- **Dữ liệu:** collection mới, không migration, không backfill.
- **Tệp dùng chung bị chạm (giữ thay đổi tối thiểu):** `AppRoute.tsx`, `Navbar.tsx`, `ContentView.tsx`, `MongoIndexInitializer.java`, `RoadmapNoteRepository.java`.
- **Quyết định:** D02, D04, D05, D11 không ảnh hưởng phần này. **D06 OPEN** nên highlight ngoài phạm vi. Không chạm công thức hoàn thành (D01).
- **Phụ thuộc:** không chờ A/C. `Node.resources` hiện không có id, nên định danh resource theo URL (xem design D3); A cần biết khi review.

## Ngoài phạm vi

Highlight/lưu đoạn trích (D06), video gate (A5/C3), lọc chưa học/đang học/hoàn thành (dữ liệu C3), mở thẳng tới node từ link (trang xem chưa hỗ trợ tham số node), tài nguyên cấp roadmap (`RoadmapResource`), chuyển note roadmap cũ sang node, thông báo hay chia sẻ note.
