# Design

## Context

Xem proposal.md. Hiện trạng (khảo sát ngày 16/11/2026):

- `roadmap-service` đã có `NotificationStreamPublisher` ghi vào Redis stream `notification_stream` các trường `template_key`, `origin_service`, `receiver_user_id`, `reference_type`, `reference_id`, `metadata` (JSON). `ClassAnnouncementService` của C đang dùng đường này.
- `notification-serice` (`NotificationStreamConsumer`) kiểm `template_key` theo enum `NotificationEventType` (giá trị lạ bị bỏ qua), lấy mẫu nội dung từ collection template hoặc dùng nội dung cố định (trường hợp `CLASS_ANNOUNCEMENT` để không lưu nội dung lớp), chống trùng theo `stream message id`, hoặc theo `metadata.eventId` cho `CLASS_ANNOUNCEMENT`/`ROADMAP_UPDATED`; lưu Mongo và đẩy SSE.
- Frontend `Notification.tsx` điều hướng theo `referenceType` (`ROADMAP`, `CLASS`), không có Community.

## Goals / Non-Goals

**Goals:** dùng đúng đường thông báo hiện có; nội dung cố định không lộ dữ liệu; chống trùng theo sự kiện nghiệp vụ; lỗi thông báo không làm hỏng thao tác chính.

**Non-Goals:** outbox bảo đảm giao (chấp nhận mất thông báo khi Redis lỗi), cấu hình theo người dùng, gom thông báo.

## Decisions

### D1. Năm `template_key` và người nhận
| template_key | Phát khi | Người nhận | eventId (chống trùng) |
| --- | --- | --- | --- |
| `COMMUNITY_REPLY_ON_POST` | tạo trả lời | tác giả bài (≠ người trả lời, và ≠ tác giả trả lời được trích dẫn) | `community-reply:{replyId}:post` |
| `COMMUNITY_REPLY_TO_REPLY` | tạo trả lời có `quotedReplyId` | tác giả trả lời được trích dẫn (≠ người trả lời) | `community-reply:{replyId}:quote` |
| `COMMUNITY_POST_APPROVED` | admin duyệt bài mới/bản sửa | tác giả bài | `community-review:{postId}:{submittedAt}` |
| `COMMUNITY_POST_REJECTED` | admin từ chối bài mới/bản sửa | tác giả bài | `community-review:{postId}:{submittedAt}` |
| `COMMUNITY_REPLY_ACCEPTED` | chấp nhận lời giải | tác giả trả lời (≠ người chấp nhận) | `community-accept:{postId}:{replyId}` |

`reference_type=COMMUNITY_POST`, `reference_id=postId`. `metadata`: `eventId`, `actorName`, `postTitle` (tối đa 80 ký tự), `kind` (`NEW`/`REVISION` cho duyệt). Trả lời trên bài chưa duyệt bị chặn từ trước nên không phát sự kiện cho bài chưa duyệt.

### D2. Phát sau khi ghi thành công, lỗi chỉ ghi log
Gọi publisher sau khi lệnh ghi Mongo thành công, bọc try/catch: lỗi Redis/serialize ghi `warn` và bỏ qua. Không dùng transaction hay outbox.
- Thay thế: outbox như `AdminAuditOutboxWriter` (bảo đảm giao nhưng thêm worker; audit outbox hiện đang kẹt `PENDING`, chưa rõ nguyên nhân, nên chưa tin để dùng lại).

### D3. Nội dung cố định ở notification-serice
Thêm 5 giá trị vào `NotificationEventType` và `NotificationType.COMMUNITY`. Consumer dựng tiêu đề/nội dung cố định bằng tiếng Anh từ `actorName`, `postTitle` (giống cách xử lý `CLASS_ANNOUNCEMENT`, không đọc template DB), ví dụ tiêu đề "New reply on your post", nội dung "{actorName} replied to “{postTitle}”." Chuỗi được cắt và không render HTML. Chống trùng dùng `metadata.eventId` cho mọi `COMMUNITY_*` (mở rộng điều kiện hiện có).
- Thay thế: thêm template vào collection DB (cần seed dữ liệu trên mỗi môi trường).

### D4. Frontend
`getNavigationRoute`: `COMMUNITY_POST` → `/community/posts/{id}`. Biểu tượng/kiểu riêng cho `eventType` bắt đầu bằng `COMMUNITY_` (`COMMUNITY_POST_REJECTED` dùng kiểu cảnh báo). Không đổi luồng SSE/đánh dấu đã đọc.

## Risks / Trade-offs

- [Mất thông báo khi Redis lỗi] → chấp nhận; ghi log để đối soát; outbox để change sau nếu cần.
- [Bài nhiều trả lời gây nhiều thông báo cho tác giả] → chấp nhận ở bản này; gom thông báo ngoài phạm vi.
- [Tiêu đề bài trong thông báo còn lại sau khi bài bị ẩn/xóa] → tiêu đề vốn công khai khi đã duyệt, và với bài chưa duyệt người nhận là chính tác giả; mở bài sẽ thấy trạng thái không khả dụng.
- [Sửa service dùng chung ảnh hưởng C] → chỉ thêm giá trị enum và nhánh xử lý mới; test hồi quy `CLASS_ANNOUNCEMENT`; C review.

## Migration Plan

Không migration. Thứ tự triển khai: `notification-serice` trước (để không bỏ qua `template_key` mới), rồi `roadmap-service`, rồi frontend. Rollback `roadmap-service` chỉ ngừng phát; rollback `notification-serice` trước sẽ làm sự kiện mới bị bỏ qua (ghi log `Invalid template_key`), không lỗi.
