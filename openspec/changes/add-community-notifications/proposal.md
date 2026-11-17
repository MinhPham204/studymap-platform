# Proposal

Task nhóm **B5 / F07** (Community, Phase 4). Owner chính **B**. Reviewer: **A** (review B), **C** (cùng dùng notification-serice cho thông báo lớp/hạn nộp, cần xác nhận không ảnh hưởng luồng của C). Repo: `roadmap-service`, `notification-serice`, `memap-frontend`, `docs` khi apply.

## Why

Từ change `add-community-post-interactions`, mọi bài phải chờ admin duyệt và người hỏi chấp nhận lời giải, nhưng tác giả không được báo gì: phải tự mở lại bài để biết bài đã duyệt hay bị từ chối, có ai trả lời hay chưa. Change đó để thông báo cho change sau. Người dùng chốt ngày 16/11/2026 bốn loại thông báo cần có.

## What Changes

- `roadmap-service` phát sự kiện Community lên luồng thông báo hiện có (Redis stream `notification_stream`, `NotificationStreamPublisher`) cho đúng người nhận:
  1. **Có trả lời mới trên bài của tôi** → tác giả bài.
  2. **Có người trả lời (trích dẫn) bình luận của tôi** → tác giả câu trả lời được trích dẫn.
  3. **Bài được duyệt / bị từ chối** (bài mới và bản sửa) → tác giả bài.
  4. **Câu trả lời của tôi được chấp nhận làm lời giải** → tác giả câu trả lời.
- Không gửi cho chính người thực hiện; một hành động không tạo hai thông báo trùng cho cùng người.
- `notification-serice` nhận các loại sự kiện mới, tạo nội dung cố định không chứa nội dung bài/trả lời, chống trùng theo mã sự kiện, đẩy qua SSE như các thông báo khác.
- Chuông thông báo ở `memap-frontend` mở đúng bài khi bấm (`/community/posts/{id}`), có biểu tượng/kiểu riêng cho Community.

### Ngoài phạm vi

Email/push ngoài ứng dụng; tùy chọn bật/tắt từng loại; gom nhiều trả lời thành một thông báo; thông báo khi nội dung bị ẩn/khôi phục, khi có người thích, @mention, theo dõi bài/topic; thông báo cho admin khi có bài chờ duyệt.

## Capabilities

### New Capabilities

- `community-notifications`: sự kiện Community nào tạo thông báo, cho ai, nội dung được phép lộ, chống trùng và điều hướng.

### Modified Capabilities

Không có (chưa có capability thông báo hay Community trong main specs).

## Impact

- **`roadmap-service`**: `CommunityService` (tạo trả lời, chấp nhận lời giải), `CommunityModerationService` (duyệt/từ chối bài và bản sửa) gọi publisher sau khi ghi thành công.
- **`notification-serice`**: `NotificationEventType` thêm 5 giá trị `COMMUNITY_*`, `NotificationType.COMMUNITY`, nội dung cố định và chống trùng trong `NotificationStreamConsumer`. Đây là service dùng chung; C đang dùng cho thông báo lớp.
- **`memap-frontend`**: `components/Notification/Notification.tsx` (điều hướng, biểu tượng).
- **Hợp đồng**: thêm `template_key` mới trên Redis stream; định dạng message không đổi. Ghi vào `docs/codex/CONTRACTS.md` khi apply.
- **Phụ thuộc**: `add-community-post-interactions` (trích dẫn, chấp nhận, duyệt). Không phụ thuộc Dxx OPEN. D12 (thông báo của C) không áp dụng.
