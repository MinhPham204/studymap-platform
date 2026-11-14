# Báo cáo triển khai

## Change

- Change: `content-library-open-copy-actions`
- Schema: `spec-driven`
- Owner trong change: A/A4
- Phạm vi repo: `roadmap-service`, `memap-frontend`, OpenSpec root

## Hành vi đã hoàn thành

- `Open` mở preview chỉ đọc cho Quiz, Assignment và Flashcard. API preview kiểm tra giáo viên sở hữu asset trước khi trả nội dung; preview không gọi mutation API.
- `Copy` mở working copy ở client và lưu bản nháp trong IndexedDB theo loại và source ID. Nội dung nguồn vẫn nguyên vẹn.
- Giáo viên có thể sửa tiêu đề, mô tả, trường riêng của Assignment, câu hỏi/đáp án Quiz hoặc thẻ Flashcard. Kiểm tra dữ liệu trước Save copy.
- `Save copy` gửi một request idempotent đến `roadmap-service`. Server kiểm tra ownership, tạo asset mới đã liệt kê trong thư viện và không sao chép placement, attachment, bài nộp, evidence hay kết quả.
- Draft được giữ khi Save lỗi. Khi rời trang trong ứng dụng, navigation blocker cho phép Save copy, Discard hoặc Continue editing. Reload/đóng tab dùng cảnh báo native; bản nháp được ghi cục bộ và có thể Resume hoặc Discard khi quay lại.
- Sau khi lưu thành công, trang báo đã lưu và đưa ra `Replace usage…` như một thao tác riêng. Chỉ thao tác này mới tải usage và đi vào luồng chọn, xem trước, xác nhận và redo đang có.
- Duplicate API cũ được giữ cho các consumer khác.
- Giao diện dùng màu, khoảng cách, bo góc và typography của project; có hover, focus-visible, trạng thái loading/disabled/error/empty và bố cục responsive.

## File thay đổi

### `roadmap-service`

- `src/main/java/com/techmap/learning/controller/ContentLibraryController.java`
- `src/main/java/com/techmap/learning/dto/request/SaveContentCopyRequest.java`
- `src/main/java/com/techmap/learning/entity/LearningAssetDuplicateRequest.java`
- `src/main/java/com/techmap/learning/service/AssetDuplicateRequestService.java`
- `src/test/java/com/techmap/learning/controller/ContentLibraryControllerTest.java`
- `src/test/java/com/techmap/learning/service/AssetDuplicateRequestServiceTest.java`
- `docs/CONTENT_LIBRARY_SAVE_COPY_API.md`

### `memap-frontend`

- `src/main.tsx`, `src/routes/AppRoute.tsx`
- `src/pages/ContentLibraryPage.tsx`
- `src/pages/content-library/ContentLibraryGroup.tsx`
- `src/pages/content-library/ContentAssetPreviewPage.tsx`
- `src/pages/content-library/ContentCopyEditorPage.tsx`
- `src/pages/content-library/copy-working-copy.ts`
- `src/pages/content-library/copy-working-copy.test.ts`
- `src/service/content-library.service.ts`
- `src/types/dto/quiz.ts`

### OpenSpec root

- `openspec/changes/content-library-open-copy-actions/tasks.md`
- `openspec/changes/content-library-open-copy-actions/implementation-report.md`

## Xác minh

| Lệnh / kiểm tra | Kết quả |
|---|---|
| `npm run type-check` tại `memap-frontend` | PASS |
| `npx vitest run src/pages/content-library/copy-working-copy.test.ts` | PASS, 9/9 test logic |
| `npm run build` tại `memap-frontend` | PASS; Vite còn cảnh báo asset Keycloak không tìm thấy tại build time và một số chunk lớn hơn 500 kB |
| Biên dịch riêng DTO/controller bằng `javac --release 21` với classpath Maven | PASS |
| Biên dịch riêng hai test class bằng `javac --release 21` và `mvnw surefire:test -Dtest=ContentLibraryControllerTest,AssetDuplicateRequestServiceTest` | PASS, 17/17 test |
| `mvnw -Dtest=ContentLibraryControllerTest,AssetDuplicateRequestServiceTest test` (toàn lifecycle Maven) | FAIL do hai lỗi compile sẵn trong `src/main/java/com/techmap/learning/service/FlashcardService.java:126,494`: `RoadmapPublishedResponse` không tương thích với `RoadmapPublishedCurrent`. File này đã có thay đổi ngoài phạm vi và được giữ nguyên. |
| UI test / browser walkthrough | NOT RUN theo yêu cầu |
| B/C review | Không yêu cầu theo yêu cầu của chủ dự án |

## Giới hạn và bàn giao

- Trình duyệt chỉ cho cảnh báo native khi reload/đóng tab/đóng trình duyệt; không có custom dialog hoặc bảo đảm gửi request Save lúc đóng. Draft IndexedDB được cập nhật trong lúc chỉnh sửa để hỗ trợ khôi phục.
- Không tìm thấy các tài liệu `docs/codex/README.md`, `docs/TEAM_PLANS.md`, `docs/codex/TEAM_A.md`, `docs/codex/CONTRACTS.md` và `docs/codex/VERIFICATION.md` trong workspace. Hướng dẫn Content Library riêng cũng không có; contract API đã được ghi trong `roadmap-service/docs/CONTENT_LIBRARY_SAVE_COPY_API.md`.
- Không có quyết định nghiệp vụ còn mở trong phạm vi thay đổi này.
- Các thay đổi chưa được commit, push, archive hoặc deploy.
