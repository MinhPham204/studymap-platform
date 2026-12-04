# Design

## Context

Preview hiện chỉ đọc public Published; workspace `/roadmap/:id` dùng `loadRoadmapView` nhưng ghép tracking qua graph legacy. Tracking, resource evidence và MyLearningAccess đã có nhánh personal và allocation. Nhiều file liên quan có thay đổi local đang thực hiện; mọi thay đổi phải bảo toàn diff hiện có.

## Goals / Non-Goals

**Goals:** Tích hợp workspace hiện hữu, xác thực Published và context ở server, giữ progress khi đổi visibility và revision. **Non-Goals:** PUBLIC scope riêng, role mới, workspace mới, class grading workflow, kích hoạt lại content/PDF tracker.

## Decisions

- MVP bổ sung scope allocation vào marker tối thiểu, nhưng danh sách class lấy từ allocation hiện có theo learner/audience và start date, không tạo marker khi giao. Khi mở workspace allocation với tư cách learner, ghi marker theo user/roadmap/allocation; teacher quản lý lớp không ghi.
- Trang MVP có Personal Learning và Class Roadmaps, không hiển thị saved items, không xóa implementation hoặc dữ liệu cũ; không yêu cầu progress, tìm kiếm, resume mới hoặc migration. Các task mở rộng còn lại vẫn để riêng và không đánh dấu hoàn thành thay.

- Dùng định danh personal user + roadmap, allocation riêng. Tránh dùng public visibility như scope vì visibility có thể thay đổi. Cần một marker start idempotent bền vững kể cả roadmap rỗng; khảo sát cấu trúc hiện hữu trước khi chọn nơi lưu, không suy đoán progress PENDING từ preview là đã học.
- `PersonalLearningRoadmap` lưu marker tối thiểu user/roadmap/start time bằng `_id` xác định; không lưu nội dung hoặc tạo node progress. Collection này cần thiết vì graph có thể rỗng và legacy GET đã tạo PENDING trước khi người dùng thật sự bắt đầu, nên không thể suy ra Start đáng tin cậy từ `NodeProgressTracking`. `GET /api/v1/my-learning/roadmaps/{id}/started`, `POST .../{id}/start` và `GET /api/v1/my-learning/roadmaps` thuộc MyLearningController hiện hữu, kiểm tra role và truy cập Published ở server. Mất quyền chỉ trả marker ẩn danh trong danh sách, giữ evidence; start dùng upsert theo `_id` để chống trùng.
- Preview chỉ đọc; Start tạo marker sau xác thực, Continue đọc marker. Viewer tái sử dụng Published và tracking riêng; kiểm tra mọi đường nhập Published, không ghép node từ graph legacy. Clone giữ contract quyền hiện tại.
- Khi mất quyền giữ marker/evidence; danh sách trả availability và metadata tối thiểu được phép. Validate quyền/membership tại server cho mọi thao tác và file/media, không chỉ ẩn UI.
- Node AI chat phải lấy node/neighbor context từ Published hiện hành trong learning scope. Giữ endpoint `chat-source` legacy mặc định; thêm selector `published=true` tương thích ngược cho NodeChat client hiện hữu, authorize STUDENT/TEACHER và tải qua `MyLearningAccess`. Không dùng AI service's copied roadmap DB hoặc Draft làm lesson source.
- Nút Complete gửi xác nhận server cho Content/PDF hiện hành; revision được resolve phía server. Video tiếp tục policy hiện hành. Node completion hợp nhất Published required activities với evidence theo scope, không áp dụng class placement cho personal.
- Mở rộng DTO/endpoint hiện hữu tương thích ngược; kiểm tra callers và tests trước sửa shared service. Quiz, assignment, flashcard và AI dùng contract hiện tại; không suy đoán quyền tác giả hoặc tạo nghĩa vụ lớp.

## Risks / Trade-offs

- [Local changes và class work đang tiếp diễn] → chỉ sửa tối thiểu, kiểm tra diff và regression riêng từng repo.
- [Revocation/file authorization và revision dễ rò dữ liệu] → kiểm tra server ở mọi đường, test direct ID và sau đổi visibility.
- [Marker và dữ liệu legacy] → không gán người học giả hoặc xóa dữ liệu; test idempotence/race và empty graph.

## Migration Plan

Không chạy migration hay seed dữ liệu thật. Các field bổ sung phải đọc tương thích legacy; kiểm thử trên môi trường cô lập. Rollback code không xóa evidence, Published hay dữ liệu lớp.
