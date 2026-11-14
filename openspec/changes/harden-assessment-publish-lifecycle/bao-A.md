# Báo A — phát hiện từ B (06/11/2026)

Gửi A. Đây là các việc B gặp khi làm change `harden-assessment-publish-lifecycle` (B2a) và khi demo AI trên stack local. B **chưa sửa** các mục 1–3 vì thuộc phần của A; mục 4–5 cần A xác nhận để B đóng các mục Phase 2 còn mở. Chưa có thay đổi nào của B được commit hay push; khi có sẽ gửi nhánh/PR riêng cho A review (A review B).

## 1. Lỗi: chỉnh sửa realtime không ghi xuống Mongo (ưu tiên cao)

**Triệu chứng.** Tạo roadmap mới trên UI, thêm một node và nhập nội dung. Hocuspocus đẩy `DOCUMENT_UPDATED` (1 node) lên Redis Stream, nhưng Mongo `RoadmapDraft` và `RoadMap` vẫn `nodes=0`. Log roadmap-service lặp lại:

```
Failed to process stream message …: Missing trusted Redis stream id
java.lang.IllegalArgumentException: Missing trusted Redis stream id
```

**Nguyên nhân (đã đối chiếu mã).** `RoadmapDocumentSyncService` (dòng 87) bắt buộc event có `_streamId` khớp `[0-9]+-[0-9]+`. Nhưng `RedisStreamConsumerConfig.processAndAcknowledge` (dòng 107) chỉ copy các giá trị của message vào `eventData`, không thêm `message.getId()`. Chỉ `EmbeddingPendingStreamRecovery` (dòng 59) có `event.put("_streamId", record.getId().getValue())`. Mã trên `origin/main` giống vậy.

**Gợi ý.** Thêm `_streamId` từ `message.getId().getValue()` trong `processAndAcknowledge` (và kiểm tra đường `recoverAbandonedPendingMessages` dùng chung hàm này). B chưa kiểm xem cách này có đủ không.

**Hệ quả.** Mọi chỉnh sửa trong editor không đến được Mongo, nên Create quiz AI (đọc nguồn đã lưu trên server) không có nguồn cho node tạo qua UI. Để demo, B phải ghi tay node vào `RoadMap` trên Mongo local.

**Liên quan.** Roadmap seed (không có Yjs doc) mở ở `/roadmap/edt/<id>` ra tiêu đề "Untitled Roadmap" + "Saving Draft…" và hộp thoại baseline. B không dám để nó lưu và đã rời editor ngay; chưa xác định có ghi đè Draft hay không. Dữ liệu seed local cũng thiếu `RoadmapPublishedCurrent` (B đã bổ sung tay cho 4 roadmap demo; trang xem báo "Roadmap has not been published yet" nếu thiếu).

## 2. Mã lỗi trùng số trong `shared/ErrorCode` (cần A hoặc C quyết định)

| Mã | Dùng cho |
| --- | --- |
| 1031 | `KNOWLEDGE_CHECK_FAILED`, `CLASS_NOT_FOUND` |
| 1032 | `ROADMAP_WRITE_CONFLICT`, `CLASS_INVITATION_NOT_FOUND` |
| 1033 | `PAYMENT_PLAN_LIMITS_UNAVAILABLE`, `CLASS_GROUP_NOT_FOUND` |
| 1034 | `CHAT_SOURCE_NOT_FOUND`, `CLASS_GROUP_INVALID_MEMBER` |
| 1041 | `PLACEMENT_RECONCILIATION_REQUIRED`, `LEARNING_ASSET_IMMUTABLE` (cùng HTTP 409) |

Ngoài ra cùng điều kiện "asset bất biến" có hai mã: Quiz, Flashcard, Question dùng `com.techmap.learning.exception.ErrorCode.LEARNING_ASSET_IMMUTABLE` (3620), còn Assignment dùng bản của `shared` (1041). Frontend không thể coi 1041 là "bất biến" chỉ theo mã, vì lỗi placement của Draft publish cũng 1041; B đã nhận diện 1041 theo thông điệp ("learning asset"). **Đề nghị:** cấp mã riêng cho từng lỗi trong `shared` và cho Assignment dùng cùng mã 3620 (hoặc ngược lại). B không tự đổi vì đây là hợp đồng lỗi dùng chung.

## 3. Route `/materials`

`docs/codex/LEARNING_MATERIALS.md` ghi route `/materials` được giữ để tương thích, nhưng `src/routes/AppRoute.tsx` không còn route này (vào `/materials` bị chuyển về trang chủ). `AppRoute.tsx` là điểm dùng chung, nên báo A trước khi B sửa tài liệu hay thêm lại route. Cần quyết: gỡ hẳn và sửa tài liệu, hay thêm lại.

## 4. Cần A xác nhận: tham chiếu assessment đã xuất bản (compare/restore)

B cung cấp **chỉ đọc**: `GET /roadmap/api/v1/knowledge-check/publications?roadmapId=<id>&nodeId=<id>[&versionId=<id>]`, kết quả mới nhất trước, chỉ chủ roadmap đọc (student 403, không token 401). Mỗi mục có: `id` (publicationId, xác định từ `draftId` + `editRevision`, idempotent), `ownerId`, `draftId`, `editRevision`, `source{roadmapId, nodeId, kind: DRAFT|PUBLISHED, revision, versionId}`, `quizId` (`<publicationId>:quiz`), `flashcardSetId` (`<publicationId>:cards`), `reviewedAt`, `publishedAt`, `settings{title, durationMinutes, maxAttempts, quizRequired, flashcardRequired}` và `snapshot` (bản nháp đã duyệt, gồm đáp án). Publication và approval **chỉ insert**: sửa Draft, tạo bản nháp mới, xuất bản lại hoặc restore không đổi publication cũ. `versionId` không tồn tại, hoặc node không có trong phiên bản, trả 404. Publication nguồn Draft có `versionId = null`, nên không khớp bộ lọc.

**Câu hỏi cho A:**
1. `source.versionId` hiện là id snapshot Published **thủ công của B1** (D09, collection `RoadmapPublishedVersion`, insert-only). Mô hình của A là `RoadmapPublishedCurrent` + publish event. A muốn compare/restore dùng id nào, và B có cần ánh xạ sang id của A không?
2. Restore phía A phải tạo nội dung mới và không sửa receipt cũ; A xác nhận?
3. Quyền đọc đang là chủ roadmap. Có cần mở cho teacher được chia sẻ (EDIT) không?
4. Hiện roadmap của người khác trả 403 còn roadmap không tồn tại trả 404, nên sự tồn tại có thể suy ra. Có cần đồng nhất không?

Chưa có A xác nhận nên B chưa tick các mục B-P2-02, 07, 10 trong checklist Phase 2.

## 5. Thay đổi B đã làm trong phần dùng chung (để A biết khi review)

- `RoadmapAssetMutationGuard` (định nghĩa "bất biến": asset nằm trong `RoadmapPublishedCurrent.attachments` hoặc `ClassActivityPlacement` còn hoạt động) giờ cũng được `QuestionServiceImpl` kiểm cho 5 đường ghi câu hỏi. Trước đây chỉ Quiz, Assignment, Flashcard kiểm ở tầng asset, nên quiz thủ công đang nằm trong Published vẫn bị sửa câu hỏi trực tiếp.
- `QuizServiceImpl.duplicateQuiz` trước đây chỉ chép câu hỏi dạng nhúng, không tạo bản ghi `Question`, nên bản sao rỗng khi mở trong editor và mọi lần ghi sẽ ghi đè danh sách nhúng bằng rỗng. Đã sửa; bản sao tạo **trước** bản sửa vẫn thiếu `Question` (không migration).
- Build-fix đã đẩy lên nhánh `improve-node-chat-answer-quality` của roadmap-service: sửa `ErrorCode.java` (`;` thừa làm enum hỏng) và thêm mock `RoadmapDuplicationService` cho `RoadmapServiceTest` (file của roadmap).
- Chat-source (từ trước, chờ A review): `GET /api/roadmap/{id}/nodes/{nodeId}/chat-source` thêm `roadmapName`, `nodeLabel`, `neighbors[]`; vẫn đọc `RoadMap` hiện tại, chưa đọc bản Published.

## Kiểm chứng

roadmap-service module learning: 245 test, 0 FAIL, 29 skipped (tích hợp cần Mongo). Stack Docker local qua gateway: quiz bất biến bị 409/3620 cho cả 6 đường ghi và nội dung không đổi; `publications?versionId=` đúng; nhân bản rồi sửa trên bản sao chạy đúng. Chưa chạy: teacher không phải chủ, rollback khi nguồn đổi đồng thời, chuỗi Yjs → Mongo (vướng mục 1). Chi tiết từng ca ở `openspec/changes/harden-assessment-publish-lifecycle/tasks.md` (cuối file).

## 6. Bổ sung 06/11/2026: đã xóa `GET /api/roadmap/{roadmapId}/notes/all`

Endpoint này cho owner/editor đọc ghi chú riêng của người khác (trái quy tắc "note thuộc người tạo"), không có nơi nào gọi (frontend không dùng). B đã xóa theo yêu cầu (fix nhanh B-P3-05): controller, `RoadmapNoteService.getAllNotesOnRoadmap`, mục interface và helper `isOwnerOrEditor`, kèm `RoadmapNoteControllerTest`. Endpoint nằm ở phần roadmap của A, nên báo A; cần A xác nhận không có client ngoài repo nào dùng.
