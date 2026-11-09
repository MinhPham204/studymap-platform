# Design

## Context

Xem `proposal.md` và spec `my-learning-saved-items`. Hiện trạng đã đối chiếu mã ngày 06/11/2026:

- `RoadmapNote` (`roadmap/entity/RoadmapNote.java`): một note trên `roadmapId + userId`. API `/api/roadmap/{roadmapId}/notes`; frontend ở `pages/ViewRoadmapPage.tsx`. `GET /notes/all` đã bị xóa (B-P3-05).
- Học sinh trong lớp mở `/roadmap/:id?classId=&allocationId=` và có thể không có quyền trực tiếp trên roadmap, nên `@CheckRoadmapAccess` không dùng được cho họ. `ClassRoadmapAllocationService.requireLearnerAllocationForRoadmap(allocationId, roadmapId, userId)` là kiểm tra chuẩn và ném `com.techmap.shared.exception.AppException` khi từ chối.
- `RoadmapVersionService.getCurrent(roadmapId)` trả `RoadmapPublishedResponse` (`publishEventId`, `name`, `nodes: List<Node>`), ném `ROADMAP_VERSION_NOT_FOUND` nếu chưa có bản Published. `Node` có `nodeId`, `label`, `resources: List<ResourceNode>`; `ResourceNode` chỉ có `title`, `url`, **không có id**.
- `spring.data.mongodb.auto-index-creation` không bật: `@CompoundIndex` không tự áp dụng. `MongoIndexInitializer.ensure` chỉ tạo index thường và nuốt lỗi, nên **không được dựa vào unique index**.
- `ContentView.tsx` đọc `roadmapId` từ store (`state.roadmap.view.roadmapId`) và `allocationId` từ query. Tài nguyên node hiện chỉ vẽ trên canvas (`nodes/ResourceNode.tsx`), không có trong panel.
- `ViewRoadmapPage` không hỗ trợ tham số mở thẳng node.

## Goals / Non-Goals

**Goals:** một mô hình dữ liệu cá nhân gọn, riêng tư theo mặc định; hoạt động cho chủ roadmap, người được chia sẻ, roadmap PUBLIC và học sinh theo allocation; có trạng thái nguồn.

**Non-Goals:** không thêm service mới, không đổi `RoadmapNote`, không đổi canvas, không lưu nội dung bài học, không tính hoàn thành.

## Decisions

**D1. Một collection `MyLearningItem`, ba dấu trên cùng document.** Một vị trí (người, roadmap, node, tài nguyên nếu có, allocation nếu có) là một document, nên danh sách, lọc và tìm kiếm chỉ cần một truy vấn. *Loại:* ba collection bookmark/review/note, vì phải gộp khi phân trang.

Trường (`extends com.techmap.learning.entity.BaseModel`, đặt tên `@Field` kiểu snake_case như `FlashcardStudySession`): `user_id`, `roadmap_id`, `node_id`, `target_type` (`NODE`|`RESOURCE`), `resource_url`, `resource_title`, `allocation_id`, `class_id`, `bookmarked`, `needs_review`, `note` (tối đa 50000 ký tự, như `RoadmapNote`), `roadmap_name`, `node_label`, `source_publish_event_id`. Không dùng `deleted`: xem D4.

**D2. `_id` xác định: SHA-256 hex của `userId|roadmapId|nodeId|targetType|resourceUrlChuẩnHóa|allocationIdHoặcRỗng`.** Bảo đảm duy nhất mà không cần unique index. Cập nhật dùng `mongoTemplate.findAndModify` với `upsert` và `returnNew`, chỉ `$set` các trường được gửi, nên hai lần bật dấu đồng thời không làm mất nhau; đặt `updated_at` tường minh và `$setOnInsert` cho `created_at` vì audit không chạy trên upsert. Chuẩn hóa URL: chỉ `trim()`. *Loại:* đọc rồi `save`, vì mất cập nhật khi chạy đồng thời.

**D3. Định danh resource theo URL, do server đối chiếu với `Node.resources` của bản Published hiện hành cho mọi item, gồm self-study và allocation**; tiêu đề lấy từ server. *Loại:* sửa `ResourceNode` để có id, vì đó là dữ liệu của A. Khi URL đổi mà node còn, item cũ báo `CHANGED`; nêu cho A.

**D4. Xóa thật, không xóa mềm.** Sau khi cập nhật, nếu `!bookmarked && !needsReview && note rỗng` thì xóa document. Đây là dữ liệu cá nhân người dùng chủ động bỏ, và `_id` xác định sẽ tái sử dụng được.

**D5. Quyền (`MyLearningAccess`).** Có `allocationId`: gọi `requireLearnerAllocationForRoadmap` trước khi đọc nội dung và lấy `classId` từ allocation; sau đó dùng `versions.getCurrent(roadmapId)` như luồng lớp hiện tại. Allocation mới có `roadmapVersionId=null`, không có code gán lại; `getPublished` của lớp luôn đọc Current. Không có: `RoadMapRepository.findByIdAndIsDeletedFalse`, cho qua nếu là chủ, có entry trong `permissions` với quyền `VIEW` hoặc `EDIT`, hoặc `scope == EAccessStatusRoadmap.PUBLIC` (cùng logic `CheckRoadmapAccessAspect`, lưu ý aspect dùng `findById`). Người không phải `ownerId` nhưng có entry `OWNER` vẫn bị từ chối (người dùng xác nhận 07/11/2026); không suy ra quyền chủ từ entry. Từ chối: `com.techmap.shared.exception.AppException` với `ErrorCode.CANNOT_ACCESS_RESOURCE`. Không dùng `RoadmapNoteService.getAccessibleRoadmap` vì nó không cho PUBLIC. Không dùng `@CheckRoadmapAccess` vì chặn học sinh theo allocation.

**D6. API** (`@RequestMapping({"/api/v1/my-learning", "/learning/api/v1/my-learning"})`, `@PreAuthorize("hasAnyRole('STUDENT','TEACHER')")`, user từ `AuthenticationUtil.getUserIdFromToken()`, envelope `com.techmap.shared.dto.ApiResponse` như `RoadmapNoteController`):

| Phương thức | Đường dẫn | Ghi chú |
| --- | --- | --- |
| PUT | `/items` | Body `{roadmapId, nodeId, resourceUrl?, allocationId?, bookmarked?, needsReview?, note?}`. Trường `null` là không đổi; `note` rỗng là xóa ghi chú. Trả item, hoặc `result: null` nếu item bị xóa theo D4 |
| GET | `/items?filter=ALL\|BOOKMARKED\|NEEDS_REVIEW\|NOTES&q=&page=1&size=20` | `PageResponse<MyLearningItemResponse>` (`com.techmap.roadmap.dto.response.PageResponse`), `page` từ 1, `size` tối đa 50, `q` tối đa 100 ký tự, sắp `updated_at` giảm |
| GET | `/node-state?roadmapId=&nodeId=&allocationId=` | Item của node, cùng danh sách tài nguyên của node `{title, url, bookmarked}` từ bản Published; kiểm quyền và node như PUT |
| DELETE | `/items/{id}` | Tìm theo `_id` **và** `user_id`; không thấy thì `RESOURCE_NOT_FOUND` |
| GET | `/legacy-notes?page=&size=` | Note roadmap của chính người gọi, chỉ đọc, thêm `findAllByUserIdAndIsDeletedFalse(String, Pageable)` vào `RoadmapNoteRepository` |

`MyLearningItemResponse`: `id`, `targetType`, `roadmapId`, `roadmapName`, `nodeId`, `nodeLabel`, `resourceUrl`, `resourceTitle`, `classId`, `allocationId`, `bookmarked`, `needsReview`, `note`, `updatedAt`, `sourceStatus`. Không có `userId`, không có nội dung bài học.

**D7. Tìm kiếm:** `Criteria` luôn có `user_id`, thêm `orOperator` regex `Pattern.quote(q)` không phân biệt hoa thường trên `note`, `node_label`, `roadmap_name`, `resource_title`. Giới hạn: tìm phân biệt dấu tiếng Việt.

**D8. `sourceStatus` tính khi đọc,** cho từng `roadmapId + allocationId` khác nhau trong trang (cache trong request, trang tối đa 50): `AVAILABLE`, `CHANGED` (publishEventId của Published hiện hành khác giá trị đã lưu và node còn, áp dụng cả self-study lẫn allocation), `NODE_REMOVED`, `ACCESS_LOST`, `ROADMAP_UNAVAILABLE` (roadmap xóa hoặc chưa có Published). Kiểm quyền trước. `AppException` trong bước này được bắt và đổi thành trạng thái, không làm hỏng cả danh sách. Item `RESOURCE` có URL không còn trong node dùng `CHANGED`. `roadmapName`, `nodeLabel`, `resourceTitle` là bản lưu lúc người dùng tạo item và vẫn trả khi `ACCESS_LOST`: đây là tên họ đã thấy, không phải nội dung bài học, và ẩn đi sẽ làm tìm kiếm lộ gián tiếp. **C cần xác nhận khi review.**

**D11. Controller tự xử lý lỗi.** Cả hai `GlobalExceptionHandler` (`learning` và `shared`) giới hạn bằng `assignableTypes` theo danh sách controller, nên controller mới **không được bao phủ** và `AppException` sẽ thành 500. `MyLearningController` PHẢI có `@ExceptionHandler` cục bộ theo mẫu `KnowledgeCheckController`: `com.techmap.shared.exception.AppException` → `ResponseEntity.status(errorCode.getStatusCode())` với `ApiResponse{code: errorCode.getCode(), message: errorCode.getMessage()}`; `AccessDeniedException` → 403; `MethodArgumentNotValidException` và `HttpMessageNotReadableException` → 400. Không thêm controller vào `assignableTypes` của handler dùng chung.

**D9. Lỗi:** dùng `com.techmap.shared.exception.AppException`/`ErrorCode` sẵn có (`CANNOT_ACCESS_RESOURCE`, `RESOURCE_NOT_FOUND`, `ROADMAP_NOT_EXISTED`). **Không thêm mã mới:** `shared/ErrorCode` đang có mã trùng số.

**D10. Frontend.** `src/types/dto/my-learning.ts`, `src/service/my-learning.service.ts` (theo `flashcard.service.ts`, base `/roadmap/learning/api/v1/my-learning`); `src/pages/MyLearningPage.tsx`; `src/features/learning/my-learning/NodeSavedActions.tsx` nhận `roadmapId`, `nodeId`, `allocationId`. Render nút Saved trên toolbar cạnh Comments/Quizzes/Chat AI; portal popover vào document.body để không bị overflow panel cắt; căn mép phải và giới hạn trong panel (min400px/panel trừ lề), dưới Saved, cuộn nội bộ. Toolbar thứ tự Pending/Comments/Quizzes/Chat AI/Saved, giữ Create Quiz sẵn có cho teacher, thu gọn trên desktop. Một lớp card, flags icon bookmark/cờ, privacy lock, note/Save note/Note saved, resources chỉ khi có, divider/link cuối; loading skeleton, lỗi tải ẩn phần điều khiển có Reload. Tải state ngay khi node mở, giữ draft khi đóng/mở cùng node, reset theo roadmapId:nodeId:allocationId; Escape trả focus, click ngoài đóng. Render trong nhánh không chỉ đọc của `ContentView.tsx`, ẩn khi `readOnly`, `contentReadOnly` hoặc `historyReadOnly`, thêm tối thiểu một dòng import và một dòng JSX. Tài nguyên hiển thị trong `NodeSavedActions` từ `/node-state`, không sửa `nodes/ResourceNode.tsx`. Nút mở: `/roadmap/{roadmapId}` kèm `?classId=&allocationId=` khi có. Chữ giao diện bằng tiếng Anh như các màn lân cận, dùng semantic token, có trạng thái loading/empty/error và không báo đã lưu khi lỗi.

**D13. Vai trò ở frontend (08/11/2026).** Navbar ẩn My Learning và `ContentView` ẩn nút Saved (`NodeSavedActions`) cho TEACHER; route `/my-learning` dùng `requiredRoles=[STUDENT]` kèm `forbiddenRoles=[TEACHER]` (`ProtectedRoute` kiểm `forbiddenRoles` trước `requiredRoles`, token có cả hai role vẫn bị từ chối, chuyển `/forbidden`). `forbiddenRoles` là tùy chọn, không đổi route khác. Đây chỉ là giao diện/route guard: API `/my-learning` ở D6 vẫn `hasAnyRole('STUDENT','TEACHER')` và dữ liệu vẫn thuộc riêng người tạo.

## Risks / Trade-offs

- [Đổi URL tài nguyên làm mất liên kết với item] → Item vẫn giữ, báo `CHANGED`; không tự gắn lại.
- [N truy vấn khi tính trạng thái] → Giới hạn 50 item và cache theo roadmap trong request.
- [Tìm kiếm regex không có index] → Luôn lọc `user_id` trước, thêm index thường `user_id + updated_at`; dữ liệu mỗi người nhỏ.
- [Item lưu trong ngữ cảnh tự học và lớp là hai item] → Đúng yêu cầu tách lớp. UI chỉ hiển thị nhãn "Class" cho item có `classId`; hiển thị tên lớp nằm ngoài phạm vi.
- [`ContentView` là tệp dùng chung] → Chỉ thêm một component, không đổi logic hiện có.

## Migration Plan

Không migration. Collection tạo khi ghi lần đầu; thêm `ensure(MyLearningItem.class, "idx_my_learning_user_updated", new Document("user_id", 1).append("updated_at", -1))`. Khôi phục: bỏ route, menu và component; dữ liệu nằm riêng, có thể giữ hoặc xóa trên môi trường thử.

## Open Questions

- C xác nhận việc giữ tên đã lưu khi mất quyền (D8).
- A xác nhận định danh resource theo URL (D3), hoặc cung cấp id ổn định sau này.


## Giới hạn tương lai: ghim phiên bản theo lớp

Nếu sau này có tính năng ghim phiên bản theo lớp, phải xem lại MyLearningAccess và xác nhận ánh xạ version sang publishEventId với A (nguồn/version) và C (allocation). Đây là rủi ro tương lai, không phải lỗi hoặc blocker hiện tại; không thay CT-01/03/04/05 trong lượt này.

Hiện mọi item kiểm node/resource và sourceStatus trên Published hiện hành sau kiểm quyền. source_publish_event_id của item cũ là snapshot event Current đúng với hành vi này; không coi là dữ liệu sai, không migration hoặc sửa dữ liệu.

### Bổ sung UI My Learning — 08/11/2026

Trang dùng Noto Serif/Nunito và semantic tokens có sẵn, search debounce300ms/100ký tự và note50000 giữ nguyên. Card có icon node/resource, tên/flags/sourceStatus, roadmapName/Class/Updated tương đối (communityDate hiểu offsetless UTC), note clamp3 dòng đo overflow thực, Open roadmap giữ class/allocation. Nguồn không khả dụng chỉ xóa, note/tên roadmap vẫn rõ; NODE_REMOVED mới gạch tiêu đề. Edit note inline, lỗi trong đúng card. Delete dialog có Cancel/Delete/Escape/focus trap/return focus, lỗi giữ dialog, xóa cuối trang lùi một. Pager số rút gọn/ẩn một trang; phân biệt initial-empty/filter-empty/load-error/Retry. Legacy roadmap notes chỉ note+Updated, không gọi API tên. Primary dùng token primary500 (light #0ea5e9), chữ primary-fg; tương phản light trắng khoảng2.8:1 theo lựa chọn demo, không đổi nút toàn app. Không thêm highlight/D06 hay lọc tiến độ.
