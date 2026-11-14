# Design

## Context

Xem `proposal.md` và spec `community-discussions`. Hiện trạng đã đối chiếu mã ngày 07/11/2026:

- Backend: không có entity hay API cho topic, bài, trả lời. Có `GET /api/roadmap/public`, `GET /api/roadmap/public/{id}` (`RoadMapController`, cho phép ẩn danh ở `roadmap-service` qua `PUBLIC_ENDPOINTS`) và `RoadMapRepository.findByIdAndScopeAndIsDeletedFalse(id, EAccessStatusRoadmap.PUBLIC)`.
- **Gateway chặn ẩn danh:** `api-gateway/.../SecurityConfig.java` có `.anyRequest().authenticated()` và `PUBLIC_ENDPOINTS` chỉ gồm vài đường dẫn của profile/storage/payment; `/roadmap/api/roadmap/public` không nằm trong đó. Vì vậy khách chỉ đọc được khi sửa cả hai `SecurityConfig` (nhóm 5).
- **Xử lý lỗi:** `learning.exception.GlobalExceptionHandler` và `shared.exception.GlobalExceptionHandler` đều giới hạn bằng `assignableTypes`; controller mới không được bao phủ nên phải có `@ExceptionHandler` cục bộ (mẫu: `KnowledgeCheckController`).
- Mẫu entity: `learning/entity/FlashcardSet` và `Quiz` kế thừa `learning/entity/BaseModel` (`id`, `created_at`, `updated_at`, `deleted`, `deleted_at`, `deleted_by`), `@Document`, `@Field` snake_case; `@EnableMongoAuditing` đã bật. `MongoIndexInitializer.ensure(...)` là nơi tạo index (auto-index tắt, lỗi bị nuốt).
- Người dùng: `AuthenticationUtil.getUserIdFromToken()`, `getUserNameFromToken()`, `hasRole("TEACHER")` (`shared/utils/AuthenticationUtil.java`).
- Frontend: `CommunityPage.tsx` (258 dòng) liệt kê roadmap public, không có route nào bảo vệ; `/community/:id` mở `ViewRoadmapPage`. API gọi qua `axiosInstance`, phần learning có tiền tố `/roadmap/learning/api/v1/...`.

## Goals / Non-Goals

**Goals:** bản mỏng nhưng chạy ổn: tạo chủ đề, đăng bài/câu hỏi, trả lời, sửa/xóa của tác giả, nguồn public tùy chọn, khách đọc.

**Non-Goals:** xem mục Ngoài phạm vi trong proposal.

## Decisions

**D1. Ba collection, gói `com.techmap.learning.community`** (mọi entity `extends com.techmap.learning.entity.BaseModel`):
- `CommunityTopic` (`@Document("CommunityTopic")`): `name`, `description`, `created_by`.
- `CommunityPost`: `topic_id`, `author_id`, `author_name`, `post_type` (`POST`|`QUESTION`), `title`, `body`, `source_roadmap_id` (null được), `reply_count`.
- `CommunityReply`: `post_id`, `author_id`, `author_name`, `body`.
`author_name` là bản chụp tại lúc đăng (`getUserNameFromToken()`); chấp nhận lỗi thời nếu đổi tên. *Loại:* gộp reply nhúng trong post, vì cần phân trang và sửa/xóa theo ID.

**D2. Xóa mềm** bằng `deleted`/`deleted_at`/`deleted_by` của `BaseModel`. Xóa bài ẩn bài; đọc trả lời của bài đã xóa trả `RESOURCE_NOT_FOUND`. Xóa trả lời giảm `reply_count`.

**D3. `reply_count` cập nhật nguyên tử** bằng `mongoTemplate.updateFirst(... new Update().inc("reply_count", ±1))` khi tạo hoặc xóa trả lời, không đọc-rồi-ghi.

**D4. Nguồn public lưu theo ID, giải quyết khi đọc.** Khi đăng hoặc khi sửa sang một `sourceRoadmapId` khác nguồn đang lưu: nếu có giá trị mới, gọi `RoadMapRepository.findByIdAndScopeAndIsDeletedFalse(id, EAccessStatusRoadmap.PUBLIC)`; không có thì `ROADMAP_NOT_EXISTED`. Khi đọc: tra lại cùng cách, trả `source = {roadmapId, status: AVAILABLE, name, description}` hoặc `{roadmapId, status: UNAVAILABLE}` (không `name`, không `description`). Không lưu bản sao tên hay mô tả nên không có cache cũ để rò rỉ. Chỉ đọc hai trường `name`, `description`; không trả node, tài nguyên hay dữ liệu lớp.

**D5. Quyền** (kiểm bằng `@PreAuthorize` và so sánh `author_id`; không dùng `@CheckRoadmapAccess`):

| Hành động | Quyền |
| --- | --- |
| Đọc topic/bài/trả lời | Đã đăng nhập; khách nếu bật nhóm 5 |
| Tạo topic | `hasRole('TEACHER')` |
| Tạo bài, trả lời | `hasAnyRole('STUDENT','TEACHER')` |
| Sửa/xóa bài, trả lời | Chỉ `author_id == userId` (bất kể vai trò) |

Từ chối: `com.techmap.shared.exception.AppException` với `ErrorCode.FORBIDDEN`; không thấy hoặc đã xóa: `ErrorCode.RESOURCE_NOT_FOUND`. Không thêm mã lỗi mới (`shared/ErrorCode` đã có mã trùng số). Người không phải tác giả nhận `FORBIDDEN` khi bài tồn tại.

**D6. API** (`@RequestMapping({"/api/v1/community", "/learning/api/v1/community"})`, envelope `com.techmap.shared.dto.ApiResponse`, phân trang `com.techmap.roadmap.dto.response.PageResponse`):

| Phương thức | Đường dẫn | Ghi chú |
| --- | --- | --- |
| GET | `/topics` | Danh sách, sắp theo `name` |
| POST | `/topics` | TEACHER; `{name ≤100, description ≤500}` |
| GET | `/topics/{topicId}/posts?type=&page=1&size=20` | Mới nhất trước, `size` tối đa 50 (cắt, không lỗi), `type` `POST`/`QUESTION` tùy chọn |
| POST | `/topics/{topicId}/posts` | `{postType, title ≤200, body ≤10000, sourceRoadmapId?}` |
| GET | `/posts/{postId}` | Bài và `source` theo D4 |
| PUT | `/posts/{postId}` | Tác giả; `{title, body, sourceRoadmapId?}`; không đổi `postType`, `topicId` |
| DELETE | `/posts/{postId}` | Tác giả; xóa mềm |
| GET | `/posts/{postId}/replies?page=1&size=20` | Cũ nhất trước |
| POST | `/posts/{postId}/replies` | `{body ≤5000}` |
| PUT | `/replies/{replyId}` | Tác giả; `{body}` |
| DELETE | `/replies/{replyId}` | Tác giả; xóa mềm, giảm `reply_count` |

Phản hồi bài: `id`, `topicId`, `postType`, `title`, `body`, `authorId`, `authorName`, `replyCount`, `createdAt`, `updatedAt`, `source?`, `mine` (đúng khi người gọi là tác giả; luôn false với khách). Không có trường nào khác về người dùng.

PUT bài theo D6: `sourceRoadmapId` vắng hoặc null giữ nguyên nguồn; chuỗi rỗng `""` gỡ nguồn; giá trị khác thay nguồn và chỉ kiểm public khi khác ID đang lưu. Sửa tiêu đề/nội dung giữ nguồn đã chuyển private vẫn được; khi đọc nguồn đó trả UNAVAILABLE. Frontend bỏ trường khi không đổi và gửi `""` khi chủ động gỡ. Sửa/xóa bài dùng updateFirst chỉ set trường liên quan, tuyệt đối không ghi reply_count.

**D7. Controller tự xử lý lỗi** như My Learning D11: `@ExceptionHandler` cục bộ cho `shared AppException` (status và `code` từ `ErrorCode`), `AccessDeniedException` (403), `MethodArgumentNotValidException` và `HttpMessageNotReadableException` (400). Không thêm controller vào `assignableTypes` của handler dùng chung.

**D8. Văn bản thuần.** Backend không sanitize HTML (không phải HTML); chặn bằng cách frontend chỉ render dưới dạng text (`white-space: pre-wrap`), cấm `dangerouslySetInnerHTML`. Backend `trim()` và từ chối chuỗi trống.

**D9. Index** (thêm vào `MongoIndexInitializer`): `CommunityPost {topic_id:1, deleted:1, created_at:-1}`, `CommunityReply {post_id:1, deleted:1, created_at:1}`. Không dựa vào unique index.

**D10. Frontend.** Thêm `src/types/dto/community.ts`, `src/service/community.service.ts` (theo `flashcard.service.ts`, gốc `/roadmap/learning/api/v1/community`), `src/pages/community/CommunityTopicPage.tsx`, `CommunityPostPage.tsx` và thành phần dùng chung ở `src/features/community/components/` (`PostComposer`, `PostCard`, `ReplyList`, `SourceChip`). `CommunityPage.tsx` thêm tab "Roadmaps | Discussions"; phần duyệt roadmap giữ nguyên. Route công khai (không `ProtectedRoute`) `/community/topics/:topicId` và `/community/posts/:postId`, thêm vào `AppRoute.tsx` cạnh `/community`. Nút "New topic" chỉ hiện khi `profile.role === USER_ROLES.TEACHER`; composer chỉ hiện khi đã đăng nhập; nút sửa/xóa chỉ hiện khi `mine`. Chọn nguồn: ô tìm roadmap public bằng `RoadmapService.getPublicRoadmaps`. Chữ bằng tiếng Anh như các màn lân cận, dùng semantic token, có loading/empty/error, lỗi lưu không báo thành công.

**D11 (nhóm 5, cần đồng ý riêng). Khách đọc.** Thêm allow-list **chỉ GET**: `api-gateway` `.requestMatchers(HttpMethod.GET, "/roadmap/learning/api/v1/community/**").permitAll()` đặt trước `.anyRequest().authenticated()`; `roadmap-service` `SecurityConfig` thêm `HttpMethod.GET` cho `"/learning/api/v1/community/**"` và `"/api/v1/community/**"`. Việc này sửa cấu hình bảo mật của hai service nên cần A review và không được làm khi chưa có sự đồng ý của người dùng. Với khách, các GET không được gọi `getUserIdFromToken()` bắt buộc (dùng kiểm tra có xác thực thật, không phải `anonymousUser`) và `mine` luôn false.

## Risks / Trade-offs

- [Tên tác giả lỗi thời] → Bản chụp tại lúc đăng; chấp nhận cho bản mỏng.
- [Không kiểm duyệt nên có thể có nội dung xấu] → D13 đã chốt không duyệt; tác giả tự xóa; ghi vào bàn giao.
- [Khách đọc cần sửa bảo mật gateway] → Tách nhóm 5, chỉ GET và chỉ Community, kèm test từ chối POST và đường dẫn khác.
- [Tab Discussions làm đổi `CommunityPage` dùng chung] → Chỉ thêm tab bọc ngoài, không đổi logic duyệt roadmap.
- [Hai tác giả cùng lúc tăng `reply_count`] → `$inc` nguyên tử.

## Migration Plan

Không migration. Collection tạo khi ghi lần đầu; thêm hai `ensure(...)` theo D9. Khôi phục: bỏ route/tab/component và controller; dữ liệu nằm riêng nên giữ hoặc xóa tùy ý trên môi trường thử.

## Open Questions

- A xác nhận cách kiểm nguồn public (D4).
- C xác nhận Community không chứa dữ liệu lớp (đã có test, chờ review).
