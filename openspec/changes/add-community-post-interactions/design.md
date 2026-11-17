# Design

## Context

Xem proposal.md. Hiện trạng ảnh hưởng tới cách làm:

- Community nằm trong `roadmap-service`, gói `com.techmap.learning.community`: `CommunityPost` (topic, author, type, title, body + `body_format`, `source_roadmap_id`, `reply_count`, soft delete), `CommunityReply` (post, author, body văn bản thuần, soft delete), `CommunityService` dùng `MongoTemplate` cho cập nhật nguyên tử (`reply_count` qua `$inc`), lỗi qua `AppException` + handler cục bộ trong `CommunityController`, quyền qua `AuthenticationUtil.hasRole("STUDENT"/"TEACHER")` và kiểm tra tác giả.
- `CommunityHtmlSanitizer` (jsoup) đang lọc HTML của bài với danh sách cho phép gồm cả `img`; frontend có `sanitizeCommunityHtml` (DOMPurify) và TipTap trong `PostComposer`.
- Index Community khai báo trong `MongoIndexInitializer`. API admin của service dùng `@PreAuthorize("hasRole('ADMIN')")` dưới `/api/admin/...`; audit qua `AdminAuditOutboxWriter.write(eventId, actor, targetId, action, ...)`.
- Gateway cho phép GET `/roadmap/learning/api/v1/community/**` không cần đăng nhập (đã gọi thử: 200), nên liên kết chia sẻ mở được với khách.
- `memap-admin-frontend` (Next.js) gọi gateway với token Keycloak theo mẫu `adminOperationsMetricsService.ts`, thông báo bằng tiếng Việt; mỗi màn là một thư mục trong `app/(protected)/admin/`.

## Goals / Non-Goals

**Goals:** mọi trường và tham số mới là tùy chọn, dữ liệu cũ đọc được không migration; số đếm không sai khi thao tác lặp; nội dung chưa duyệt hoặc bị ẩn không lộ cho người khác; bản đã duyệt không bị thay khi tác giả sửa; audit đầy đủ cho thao tác admin.

**Non-Goals:** tối ưu feed hiện có, thông báo khi duyệt/từ chối, duyệt trả lời hoặc topic, kiểm duyệt bởi giáo viên, lịch sử nhiều phiên bản bài, xóa vĩnh viễn nội dung bị báo cáo.

## Decisions

### D0. Duyệt bài (mở rộng D13)
**Trạng thái trên bài.** `CommunityPost` thêm `moderation_status` (PENDING|APPROVED|REJECTED), `submitted_at`, `reviewed_by`, `reviewed_at`, `rejection_reason`. Document cũ thiếu `moderation_status` được coi là APPROVED: mọi truy vấn công khai dùng điều kiện `moderation_status ∈ {APPROVED, null/missing}` (`$in [APPROVED, null]` khớp cả trường thiếu), nên không migration.

**Bản sửa chờ duyệt.** Trường nhúng `pending_revision` {`title`, `body`, `body_format`, `source_roadmap_id`, `submitted_at`, `status` PENDING|REJECTED, `rejection_reason`, `reviewed_by`, `reviewed_at`}. Quy tắc `updatePost`:
- Bài PENDING/REJECTED → ghi thẳng vào các trường chính, `moderation_status=PENDING`, `submitted_at=now`, xóa `rejection_reason`.
- Bài APPROVED → chỉ ghi `pending_revision` (thay bản cũ nếu có), `status=PENDING`; các trường chính giữ nguyên nên feed và trang chi tiết của người khác không đổi.
Các trường khác (`like_count`, `reply_count`, `accepted_reply_id`, `hidden`) không nằm trong bản sửa nên được giữ khi duyệt. API sửa bài hiện tại không đổi `type` hay `topic_id`, nên bản sửa không chứa hai trường này.

**Hiển thị.** Feed, số liệu, topic và trang chi tiết công khai chỉ lấy bài đã duyệt, chưa xóa, chưa ẩn. `GET /posts/{id}`: tác giả nhận bài ở mọi trạng thái kèm `moderationStatus`, `rejectionReason`, `pendingRevision` (chỉ cho tác giả); người khác nhận 404 nếu bài chưa duyệt. API mới `GET /posts/mine?status=PENDING|REJECTED|APPROVED&page&size` cho danh sách bài của tôi. Trả lời, thích, trích dẫn, chấp nhận, báo cáo trên bài chưa duyệt trả 404 (như bài không tồn tại với người khác; với tác giả cũng chặn để giữ bất biến "chưa duyệt thì chưa có tương tác"). Tạo topic giữ nguyên, không duyệt.

**API admin** (cùng controller D8): `GET /api/admin/community/submissions?page&size` trả các mục {`postId`, `kind` NEW|REVISION, `submittedAt`, topic, tác giả, `authorRole`, nội dung đề xuất đã lọc, nội dung đang hiển thị nếu REVISION}, sắp `submitted_at` tăng; `POST /posts/{id}/approve {submittedAt}` và `POST /posts/{id}/reject {submittedAt, reason}` (reason 1–500 ký tự, văn bản thuần). `submittedAt` là dấu phiên bản: cập nhật có điều kiện theo `submitted_at` của bài hoặc của `pending_revision`; không khớp → mã lỗi mới `COMMUNITY_SUBMISSION_STALE` (409). Duyệt REVISION chép các trường của bản sửa vào trường chính, đặt `updated_at`, xóa `pending_revision`. Từ chối REVISION giữ `pending_revision` với `status=REJECTED` và lý do để tác giả thấy và sửa tiếp. Audit `COMMUNITY_POST_APPROVE`, `COMMUNITY_POST_REJECT` kèm `kind`.

**Index.** (`moderation_status`,`submitted_at`) và (`pending_revision.status`,`pending_revision.submitted_at`) cho hàng chờ; (`author_id`,`moderation_status`,`created_at`) cho bài của tôi.

- Thay thế đã cân nhắc: collection phiên bản riêng (lịch sử đầy đủ nhưng phức tạp hơn nhu cầu "tối đa một bản chờ"); ẩn bài khi đang sửa (trái quyết định "bản cũ vẫn hiện").

### D1. Lượt thích là bản ghi riêng, số đếm lưu kèm nội dung
Collection `CommunityReaction` {`target_type` POST|REPLY, `target_id`, `post_id`, `user_id`, `created_at`} với index duy nhất (`target_type`,`target_id`,`user_id`). Thích = insert; nếu insert thành công thì `$inc like_count +1` trên bài/trả lời; trùng khóa thì bỏ qua (idempotent). Bỏ thích = delete; chỉ khi xóa được 1 bản ghi mới `$inc -1`. `likedByMe` lấy bằng một truy vấn theo lô cho các id trong trang. API: `PUT|DELETE /posts/{id}/like`, `PUT|DELETE /replies/{id}/like`, trả `{likeCount, likedByMe}`.
- Thay thế đã cân nhắc: mảng `likedBy` trong document (document phình to, khó phân trang) và chỉ đếm khi đọc (tốn truy vấn mỗi trang).

### D2. Trích dẫn lưu id, nội dung trích tính khi đọc
Trả lời có `quoted_reply_id` (kiểm tra cùng bài, chưa xóa/ẩn khi tạo). `ReplyView.quote` = {`replyId`, `authorName`, `excerpt` (jsoup `text()`, tối đa 200 ký tự), `available`} lấy bằng một truy vấn theo lô cho các trích dẫn trong trang, nên trả lời gốc bị xóa/ẩn sau đó sẽ hiện `available=false` và không lộ đoạn trích cũ.

### D3. Trả lời có định dạng giới hạn
`CommunityReply.body_format` (PLAIN|HTML), `ReplyRequest.bodyFormat` tùy chọn, mặc định PLAIN (client cũ không đổi hành vi). Sanitizer thêm chính sách cho trả lời: `p, br, strong, em, u, ul, ol, li, blockquote, pre, code, a` (không `img`), link chỉ `http/https`, giới hạn văn bản hiển thị 5000 ký tự. Frontend: một editor TipTap gọn (StarterKit, không ảnh, không emoji picker) dùng cho ô trả lời và khi sửa trả lời; hiển thị qua `CommunityBody` với sanitizer riêng cho trả lời.

### D4. Sắp xếp trả lời ở server
`GET /posts/{id}/replies?sort=oldest|newest|liked`: oldest = `created_at` tăng, newest = giảm, liked = `like_count` giảm rồi `created_at` tăng, luôn thêm `_id` để phân trang ổn định. Index mới (`post_id`,`deleted`,`like_count`,`created_at`).

### D5. Câu trả lời được chấp nhận
`CommunityPost.accepted_reply_id`. `PUT /posts/{id}/accepted-reply {replyId}` và `DELETE /posts/{id}/accepted-reply`: chỉ tác giả bài, chỉ bài QUESTION, câu trả lời phải thuộc bài và còn hiển thị. Khi trả lời bị xóa hoặc bị ẩn, cập nhật có điều kiện `accepted_reply_id == replyId → unset`. `PostView` thêm `acceptedReplyId` và `solved`; API chi tiết bài trả thêm `acceptedReply` (ReplyView) để trang hiện khối "Accepted answer" mà không phải tìm trong các trang trả lời.

### D6. Vai trò người viết lưu khi ghi
`author_role` (TEACHER|STUDENT) trên bài và trả lời, đặt từ token phía server khi tạo (`AuthenticationUtil.hasRole`), không nhận từ request. Dữ liệu cũ thiếu trường thì không có nhãn. Không gọi `profile-service`.

### D7. Báo cáo
Collection `CommunityReport` {`target_type`, `target_id`, `post_id`, `reporter_id`, `reason`, `note`, `status` OPEN|RESOLVED_HIDDEN|RESOLVED_KEPT, `created_at`, `resolved_by`, `resolved_at`, `resolution_note`}, index duy nhất (`target_type`,`target_id`,`reporter_id`) và index (`reporter_id`,`created_at`) để đếm tần suất. `POST /posts/{id}/report`, `POST /replies/{id}/report` với `{reason, note}`. Trùng khóa → mã lỗi mới `COMMUNITY_REPORT_DUPLICATE` (409); tự báo cáo → FORBIDDEN (403); quá 10 báo cáo/giờ/người → mã mới `TOO_MANY_REQUESTS` (429). Ghi chú lưu văn bản thuần, chỉ admin đọc.

### D8. API kiểm duyệt cho admin
Controller mới `AdminCommunityModerationController` dưới `/api/admin/community`, `@PreAuthorize("hasRole('ADMIN')")`:
- `GET /reports?status=OPEN|RESOLVED&page&size`: aggregation gom theo (`target_type`,`target_id`), trả số báo cáo, các lý do + ghi chú, lần báo cáo gần nhất, đoạn trích nội dung, tác giả, `postId`, trạng thái ẩn/xóa hiện tại.
- `POST /reports/{targetType}/{targetId}/resolve {action: HIDE|KEEP, note}`: cập nhật nội dung (nếu HIDE) và đóng mọi báo cáo OPEN của nội dung đó.
- `POST /content/{targetType}/{targetId}/restore`.
- Các endpoint duyệt bài ở D0.
Mỗi thao tác gọi `AdminAuditOutboxWriter.write` với actor, target và action (`COMMUNITY_POST_APPROVE`, `COMMUNITY_POST_REJECT`, `COMMUNITY_HIDE`, `COMMUNITY_KEEP`, `COMMUNITY_RESTORE`). Báo cáo chỉ nhận cho bài đã duyệt; khi một bài đã duyệt có bản sửa chờ, báo cáo và hàng chờ báo cáo dùng nội dung đang hiển thị.

### D9. Ẩn nội dung
Trường `hidden`, `hidden_at`, `hidden_by` trên bài và trả lời. Feed thêm điều kiện `hidden != true` (document cũ thiếu trường vẫn hiện). Đọc bài bị ẩn: tác giả nhận bài kèm `hidden=true`; người khác nhận 404 như bài đã xóa. Danh sách trả lời vẫn trả vị trí của trả lời bị ẩn nhưng xóa `body`, `authorName`, `authorId`, `quote` với người không phải tác giả. Ẩn trả lời → `reply_count -1`, bỏ lời giải nếu đang được chấp nhận; khôi phục → `reply_count +1` (chỉ khi chưa bị tác giả xóa). Mọi thao tác thích/trả lời/trích dẫn/chấp nhận/báo cáo lên nội dung bị ẩn trả 404.

### D10. Chia sẻ chỉ ở frontend
URL bài = `${window.location.origin}/community/posts/{id}`. Copy link dùng `navigator.clipboard.writeText`; thất bại thì hiện ô liên kết chỉ đọc đã chọn sẵn. Facebook `https://www.facebook.com/sharer/sharer.php?u=`, X `https://twitter.com/intent/tweet?url=&text=`, LinkedIn `https://www.linkedin.com/sharing/share-offsite/?url=`, mở với `noopener,noreferrer`. Không thêm tham số theo dõi. Bài bị ẩn/xóa không hiện menu chia sẻ.

### D11. Bố trí trên trang chi tiết
- Bài: thanh hành động dưới bài gồm Like (số), Share, Report; tác giả có Edit/Delete như hiện tại.
- Trả lời: Like, Reply (mở ô trả lời kèm khối trích dẫn có nút bỏ trích dẫn), Accept (chỉ tác giả câu hỏi), Report; tác giả có Edit/Delete.
- Phần "Replies" có chọn sắp xếp (Oldest / Newest / Most liked) và khối "Accepted answer" ở đầu khi có lời giải.
- Hộp thoại báo cáo: danh sách lý do dạng radio, ô ghi chú (bắt buộc khi chọn "Other"), nút gửi; xử lý các lỗi 409/429.
- Card danh sách: nhãn "Solved" thay cho "Needs an answer" khi câu hỏi có lời giải; nhãn "Teacher" cạnh tên.
- Trạng thái duyệt: sau khi gửi bài, composer đóng và báo "Submitted for review — an admin will check it soon", điều hướng tới trang bài của tác giả. Trang chi tiết với tác giả hiện banner "Waiting for review" (PENDING), "Rejected: {lý do}" kèm nút Edit (REJECTED), hoặc "Your edit is waiting for review"/"Your edit was rejected: {lý do}" (bản sửa); bài chưa duyệt không có thanh hành động và ô trả lời. Form sửa nạp `pendingRevision` nếu có.
- Feed: khối "Your posts" (chỉ khi đăng nhập và có bài PENDING/REJECTED hoặc bản sửa chờ) ở cột phải, liệt kê tiêu đề + nhãn trạng thái, gọi `GET /posts/mine`.

### D12. Màn quản trị (B phụ trách)
`app/services/adminCommunityModerationService.ts` theo mẫu service hiện có (token Keycloak, thông báo tiếng Việt, xử lý 401/403) và hai màn:
- `app/(protected)/admin/community-submissions/page.tsx` — "Duyệt bài Community": hàng chờ cũ nhất trước, nhãn Bài mới / Bản sửa, xem nội dung (render HTML đã lọc qua DOMPurify), bản sửa hiển thị cạnh nội dung đang hiển thị, nút Duyệt và Từ chối (hộp thoại bắt buộc lý do); 409 → báo "Tác giả vừa gửi bản mới, tải lại hàng chờ".
- `app/(protected)/admin/community-reports/page.tsx` — "Báo cáo Community": tab Đang mở / Đã xử lý, xem nội dung và lý do, nút Ẩn / Giữ / Khôi phục có xác nhận.
Thêm mục điều hướng theo cách các màn admin khác đang làm; lỗi API giữ nguyên dòng, không báo thành công.

## Risks / Trade-offs

- [Số lượt thích lệch nếu tiến trình dừng giữa insert và `$inc`] → thao tác lặp vẫn idempotent; thêm hàm đối soát số đếm từ `CommunityReaction` dùng khi kiểm thử, không chạy tự động trên dữ liệu thật.
- [Aggregation hàng chờ chậm khi nhiều báo cáo] → index (`status`,`target_type`,`target_id`); phân trang ở server.
- [Bài mới không hiện ngay làm hỏng kịch bản demo/thử hiện có] → kịch bản kiểm tích hợp có bước duyệt bằng tài khoản ADMIN local; bài cũ vẫn là APPROVED. Nếu chưa có tài khoản ADMIN local thì báo thiếu, không tự tạo vào Keycloak dùng chung.
- [Hàng chờ ứ đọng khiến người học chờ lâu] → hiển thị rõ trạng thái cho tác giả; hàng chờ cũ nhất trước; thông báo tự động để change sau.
- [Admin duyệt nội dung khác bản đã xem] → dấu phiên bản `submittedAt`, 409 khi lệch.
- [Lộ bản sửa chờ duyệt] → `pendingRevision`, `rejectionReason` chỉ trả cho tác giả và API admin; test cho người khác/khách.
- [Hai luồng cập nhật cùng bài (sửa, duyệt, ẩn, chấp nhận lời giải)] → mọi cập nhật dùng `MongoTemplate` có điều kiện trên trường liên quan, không đọc–sửa–ghi cả document.
- [Ghi chú báo cáo có thể chứa thông tin cá nhân] → chỉ admin đọc được, không trả về cho người báo cáo khác hay tác giả.
- [Lạm dụng thích] → mỗi người một lượt, cần đăng nhập; không giới hạn tần suất thích ở bản này.
- [Định dạng trả lời tăng bề mặt XSS] → lọc hai lớp như bài viết, không cho ảnh; test các payload độc hại ở cả backend và frontend.

## Migration Plan

Không migration; bài thiếu `moderation_status` được coi là APPROVED. Index mới tạo khi khởi động qua `MongoIndexInitializer`. Thứ tự triển khai: backend, rồi trang quản trị (để có người duyệt), rồi frontend người dùng; client cũ vẫn tạo bài (vào PENDING) và trả lời văn bản thuần. Rollback frontend độc lập. Rollback backend: bài PENDING/REJECTED tạo trong lúc chạy bản mới sẽ hiện công khai với bản cũ (bản cũ không biết trạng thái) và `pending_revision` bị bỏ qua — nếu cần rollback, trước đó duyệt hoặc xóa mềm các bài chưa duyệt.

## Open Questions

- Không có câu hỏi chặn. Thông báo cho tác giả khi duyệt/từ chối để change sau (notification-serice).
