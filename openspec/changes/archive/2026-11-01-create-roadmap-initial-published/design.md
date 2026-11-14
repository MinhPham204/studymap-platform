# Design

## Context

`RoadmapService.create` lưu `RoadMap` dưới `@Transactional`, sau đó publish thông báo chia sẻ. `RoadmapDraftService.getOrInitialize` tạo Draft lười khi editor đọc; `RoadmapVersionService.getCurrent` trả 1039 nếu chưa có `RoadmapPublishedCurrent`. Frontend `CreateRoadmapForm` chuyển vào editor; `EditorHeader` preflight Publish đọc Published nên lần đầu bị chặn. Xem proposal và delta spec. `MongoConfig` có `mongoTransactionManager`; cần môi trường Mongo replica set để giao dịch hoạt động.

## Goals / Non-Goals

**Goals:** Create thủ công trả thành công khi RoadMap, Published hiện hành và Draft có cùng identity, metadata/graph nhất quán; không công bố nửa chừng; Publish checkpoint sau đó hoạt động; quyền và reload đúng.

**Non-Goals:** Không tự Publish mỗi autosave, không tạo full graph version history, không chuyển đổi dữ liệu legacy/D15, không mở rộng Create từ AI hay duplication trong change này.

## Decisions

1. `RoadmapService.create` điều phối ba bản ghi trong giao dịch Mongo hiện hữu, dùng `MongoTemplate`/service nội bộ có cùng transaction manager. Tạo Published từ `RoadMap` đã lưu với `publishEventId` mới, `publishedBy/At`, graph rỗng, attachments rỗng, metadata/category đã chuẩn hóa. Tạo Draft cùng dữ liệu và `basePublishEventId` bằng identity của Published, sequence 0. Dùng insert để lỗi trùng ID rollback. Chọn tạo trực tiếp tại backend thay vì gọi REST Publish vì Publish thông thường đòi checkpoint realtime chưa tồn tại lúc Create.
2. Snapshot Published ban đầu là baseline khởi tạo, không phát notification `ROADMAP_PUBLISHED` tới allocation; Create không có allocation bị tác động. Thông báo `ROADMAP_SHARED` cho thành viên được gửi sau commit, hoặc qua cơ chế sau commit/outbox phù hợp; không phát trước khi ba bản ghi chắc chắn tồn tại. Không tạo publish event/diff thông thường cho baseline trống. Published lưu một marker INITIAL_BASELINE nội bộ không có outbox ID và đã SENT, giữ publish event identity để `patchedAttachmentIdsSince` nhận diện baseline khi Draft cũ gặp Published đã patch; marker không được dispatch hoặc ghi thành event.
3. Giữ hợp đồng `POST /api/roadmap` và `GET /api/roadmap/{id}/published`; response Create vẫn mang ID hiện hữu. Không đổi quyền Draft/Published. Frontend không cần mở quyền mới; preflight Publish nhận Published ban đầu. Kiểm tra frontend mở lại và báo lỗi tạo nếu backend rollback.
4. D09 nói Publish thủ công. Theo quyết định mới của người dùng, snapshot khởi tạo khi Create là ngoại lệ duy nhất; mọi thay đổi sau Create vẫn theo D09/D16 từ checkpoint bền vững. Cập nhật `docs/implementation-plan/DECISIONS.md` và hợp đồng tương ứng khi apply; D15 migration vẫn OPEN, không chặn roadmap tạo mới.

## Risks / Trade-offs

- Giao dịch Mongo không chạy nếu môi trường thử không có replica set → xác định cấu hình thử trước, trả lỗi rõ và không ghi một phần.
- Thông báo ngoài DB không rollback cùng Mongo → đưa qua after-commit/outbox và kiểm tra failure, không coi lỗi dispatch là dữ liệu tạo thiếu.
- Metadata giữa RoadMap/Draft/Published lệch khi khởi tạo → dùng cùng nguồn dữ liệu đã lưu, đối chiếu tên, category, graph và identity.
- Roadmap trống có thể hiển thị cho learner theo quyền đã cấp → chủ dự án chấp nhận; kiểm tra không lộ Draft hoặc dữ liệu riêng tư.

## Migration Plan

Triển khai trên môi trường thử có Mongo replica set; Create mới dùng quy tắc mới. Không tự backfill roadmap cũ thiếu Published; kiểm tra chúng riêng dưới D15. Rollback code về luồng Create cũ chỉ sau khi xử lý những roadmap mới đã có Published baseline để tránh hành vi đọc không nhất quán.

