# Proposal

## Why

Quiz tạo bằng AI hiện được lưu thành AI draft riêng rồi đi qua editor và bước Approve & Publish; quiz tạo thủ công lại được chỉnh trong `QuizQuestionsPage` và chỉ tạo asset khi Save. Người dùng xác nhận ngày 24/11/2026 muốn bỏ AI draft riêng để quiz AI dùng cùng trang chỉnh sửa và cùng quy tắc Save/Discard với quiz thủ công.

## What Changes

- Thêm đường sinh câu hỏi Quiz tạm thời, vẫn xác thực teacher, quyền sở hữu và phiên bản nguồn như hiện tại nhưng không ghi AI draft vào store.
- Chuyển kết quả sinh AI cùng metadata/ngữ cảnh NODE, ROADMAP hoặc LIBRARY từ các entry node, Content Library và Learning Materials sang `QuizQuestionsPage` dưới dạng câu hỏi tạm.
- Dùng Save hiện có để tạo Quiz và gắn đúng scope; rời trang rồi xác nhận bỏ thì không tạo Quiz hoặc lưu câu hỏi.
- Bỏ Approve & Publish khỏi luồng tạo Quiz AI mới. Không thay đổi luồng AI Flashcard.
- Giữ dữ liệu AI Quiz draft cũ ở chế độ tương thích; không tự xóa hay chuyển đổi dữ liệu đã lưu.

## Capabilities

### New Capabilities

- `ai-quiz-editor`: Sinh câu hỏi Quiz từ bài học và bàn giao vào editor Quiz hiện có mà không lưu draft AI.

### Modified Capabilities

- `reusable-learning-content`: Quiz tạo bằng AI chỉ trở thành asset có thể dùng lại sau khi Save trên editor chung.

## Impact

- Owner chính: B (AI knowledge check/assessment); reviewer chính: A.
- Repo bị tác động: `roadmap-service` và submodule `memap-frontend`; dùng lại AI generator, source authorization, `KnowledgeCheckDraftPanel` ở chế độ tạo mới, `CreateQuizModal`, route state `pendingQuizCreation`/`copyQuizQuestions` và Save hiện có trong `QuizQuestionsPage`.
- Endpoint sinh AI hiện tại ghi `KnowledgeCheckDraft` qua `KnowledgeCheckDraftService.generate`; endpoint tạm mới phải không gọi `DraftStore.insert`. API sinh/lưu AI draft cũ tiếp tục phục vụ dữ liệu legacy/Flashcard cho tới khi được gỡ trong task riêng.
- Không đổi schema Quiz/Question; dùng `QuizContentSaveRequest` và `RoadmapService.createAndAttachDraftActivity` / `ContentLibraryService.createQuizWithQuestions` hiện có. D03 còn OPEN và không bị quyết định này thay đổi.
- Thay đổi này chủ động thay luồng Quiz AI trong các change đã hoàn tất `publish-reviewed-ai-knowledge-check` và `integrate-ai-creation-modals`; không archive hoặc sửa lại lịch sử các change đó.
