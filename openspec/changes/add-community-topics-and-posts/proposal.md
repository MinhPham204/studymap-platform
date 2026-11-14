# Proposal

Task nhóm **B5 / F07** (bản mỏng cho demo ngày 09/11/2026; truy vết P4-C3–C5, B-P4-13–28). Owner chính **B**. Reviewer: **A** (nguồn public), **C** (quyền, không lộ dữ liệu lớp). Repo: `roadmap-service`, `memap-frontend`, `docs` (local); nhóm 5 tùy chọn còn chạm `api-gateway`.

## Why

F07 yêu cầu Community theo chủ đề: học sinh đăng câu hỏi trong một chủ đề mà không cần roadmap, giáo viên và học sinh cùng trả lời. Khảo sát mã ngày 07/11/2026: backend chỉ có danh sách roadmap public và nút publish/unpublish (`GET /api/roadmap/public`); chưa có topic, bài viết, câu hỏi hay trả lời. `CommunityPage` chỉ liệt kê roadmap public.

## Quyết định đã chốt (D13, người dùng xác nhận 07/11/2026, cho demo 09/11)

Topic do giáo viên tạo; học sinh và giáo viên đều đăng bài/câu hỏi và trả lời; tác giả sửa/xóa bài của chính mình; khách chưa đăng nhập chỉ đọc; không có duyệt bài. Ghi tại `docs/implementation-plan/DECISIONS.md`.

## What Changes

- **Bổ sung (roadmap-service):** package `com.techmap.learning.community` với ba collection `CommunityTopic`, `CommunityPost` (bài chia sẻ hoặc câu hỏi, nguồn public tùy chọn), `CommunityReply` và API `/api/v1/community`.
- **Bổ sung (memap-frontend):** trang chủ đề `/community/topics/:topicId`, trang bài `/community/posts/:postId`, và tab "Discussions" trong `CommunityPage` (giữ nguyên phần duyệt roadmap public).
- **Nhóm 5 (tùy chọn, cần bạn đồng ý riêng):** cho phép khách đọc bằng cách thêm allow-list GET ở `api-gateway` và `roadmap-service`. Hiện gateway yêu cầu đăng nhập cho mọi đường dẫn ngoài danh sách ngắn, nên ngay cả `GET /roadmap/api/roadmap/public` cũng cần đăng nhập.
- **Tái sử dụng:** `RoadMapRepository.findByIdAndScopeAndIsDeletedFalse` để kiểm nguồn public, `BaseModel`, `PageResponse`, `AuthenticationUtil`, `RoadmapService.getPublicRoadmaps` ở frontend.
- Không đổi API roadmap/comment hiện có, không migration, không lưu bản sao nội dung roadmap.

## Capabilities

### New Capabilities
- `community-discussions`: chủ đề, bài chia sẻ, câu hỏi và trả lời của Community; quyền tác giả; nguồn roadmap public tùy chọn; không lộ dữ liệu riêng tư.

### Modified Capabilities

Không có.

## Impact

- **API mới:** `/roadmap/learning/api/v1/community/*` qua gateway.
- **Dữ liệu:** 3 collection mới, 2 index qua `MongoIndexInitializer`, không migration.
- **Tệp dùng chung bị chạm (tối thiểu):** `MongoIndexInitializer.java`, `AppRoute.tsx`, `CommunityPage.tsx`; nhóm 5 thêm hai `SecurityConfig`.
- **Phụ thuộc:** không chờ A/C. Cần A xem cách kiểm nguồn public và C xem việc không đưa dữ liệu lớp/điểm vào Community.
- **Quyết định:** D13 đã chốt cho demo. D01/D10/D11 không liên quan.

## Ngoài phạm vi

Duyệt/kiểm duyệt bài, vai trò quản lý topic ngoài giáo viên tạo topic, giáo viên xóa bài của người khác, thông báo, reaction/vote, tìm kiếm toàn văn, tệp đính kèm, sửa/xóa topic, định dạng văn bản giàu (nội dung là văn bản thuần), chia sẻ lớp/điểm/bài nộp/ghi chú.
