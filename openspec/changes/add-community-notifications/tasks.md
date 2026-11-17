# Tasks

Owner **B** (B5/F07). `notification-serice` là service dùng chung (C đang dùng): chỉ thêm, không đổi luồng cũ; C review. Không commit/push/deploy. Chỉ tick sau khi kiểm chứng.

## 1. notification-serice

- [x] 1.1 [B/B5] Thêm 5 giá trị `COMMUNITY_*` vào `NotificationEventType` và `NotificationType.COMMUNITY`. Kiểm chứng: test `NotificationEventType.from` cho giá trị mới và giá trị lạ; `./mvnw.cmd test` lớp liên quan PASS.
- [x] 1.2 [B/B5] Consumer: nội dung cố định theo D3 (cắt chuỗi, không HTML), chống trùng theo `metadata.eventId` cho `COMMUNITY_*`. Kiểm chứng: test mỗi loại tạo đúng tiêu đề/nội dung/receiver/reference, sự kiện lặp chỉ tạo một bản ghi, thiếu metadata vẫn tạo nội dung an toàn, test `CLASS_ANNOUNCEMENT` hiện có vẫn PASS.

## 2. roadmap-service

- [x] 2.1 [B/B5] Lớp phát sự kiện Community dùng `NotificationStreamPublisher`, bọc lỗi chỉ ghi log (D2). Kiểm chứng: test publisher lỗi không làm hỏng thao tác; test PASS.
- [x] 2.2 [B/B5] Tạo trả lời phát `COMMUNITY_REPLY_ON_POST` / `COMMUNITY_REPLY_TO_REPLY` theo bảng D1 (bỏ người tự thực hiện, một thông báo khi tác giả bài bị trích dẫn). Kiểm chứng: test các trường hợp người khác trả lời, tự trả lời, trích dẫn người khác, trích dẫn tác giả bài, tự trích dẫn mình; test PASS.
- [x] 2.3 [B/B5] Duyệt/từ chối bài mới và bản sửa phát `COMMUNITY_POST_APPROVED` / `COMMUNITY_POST_REJECTED` không kèm lý do. Kiểm chứng: test bốn nhánh NEW/REVISION × duyệt/từ chối, 409 phiên bản cũ không phát; test PASS.
- [x] 2.4 [B/B5] Chấp nhận lời giải phát `COMMUNITY_REPLY_ACCEPTED` (không cho chính mình, bỏ chấp nhận không phát, eventId theo cặp bài–trả lời). Kiểm chứng: test PASS.

## 3. memap-frontend

- [x] 3.1 [B/B5] `Notification.tsx`: điều hướng `COMMUNITY_POST`, biểu tượng/kiểu cho `COMMUNITY_*`. Kiểm chứng: test bấm thông báo mở `/community/posts/{id}` và đánh dấu đã đọc, kiểu cảnh báo cho bài bị từ chối, thông báo `ROADMAP`/`CLASS` cũ không đổi; test PASS.

## 4. Kiểm tích hợp và bàn giao

- [x] 4.1 [B/B5] Trên stack local (build lại `notification-serice`, `roadmap-service`): học sinh trả lời, trích dẫn, admin duyệt/từ chối, chấp nhận lời giải; kiểm thông báo xuất hiện qua SSE ở đúng người, không trùng, không tự báo mình, bấm mở đúng bài; dừng Redis tạm thời không thử trên môi trường dùng chung. Kiểm chứng: báo cáo + ảnh trong thư mục change; dọn dữ liệu thử.
- [x] 4.2 [B/B5] `./mvnw.cmd test` (roadmap-service, notification-serice), `npm.cmd test -- --run`, `npm.cmd run type-check`, `npm.cmd run build`; ghi PASS/FAIL/NOT RUN, tách lỗi nền; cập nhật `docs/codex/CONTRACTS.md` (template_key mới). Kiểm chứng: báo cáo bàn giao, nêu phần C cần review.
