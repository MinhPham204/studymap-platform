# Tasks

## 1. Sinh Quiz tạm ở backend

- [x] 1.1 [B/B2; F03; `roadmap-service`] Thêm endpoint sinh Quiz AI tạm tái sử dụng kiểm tra teacher/source/owner, version fence, validator và GenerationPort, không gọi `DraftStore.insert`; kiểm thử service/controller cho thành công không ghi store, nguồn đổi/rỗng, mất quyền, AI lỗi và giữ nguyên API draft hiện có.

## 2. Handoff sang QuizQuestionsPage

- [x] 2.1 [B/B2; F03; `memap-frontend`] Tạo adapter MCQ/True-False/Short Answer từ AI item sang question route DTO và chuyển metadata/context NODE, ROADMAP, LIBRARY tới `/quizzes/new/questions`; kiểm thử mapping đáp án đúng, câu hỏi tạm và route context.
- [x] 2.2 [B/B2; F03; `memap-frontend`] Dùng transient generation và Save/Discard/blocker của `QuizQuestionsPage` từ các entry Quiz AI ở node và Content Library; kiểm thử Save gọi đúng flow/scope, lỗi giữ nội dung, xác nhận bỏ không tạo Quiz/draft/attachment, hủy bỏ tiếp tục editor.
- [x] 2.3 [B/B2; F03; `memap-frontend`] Bỏ Approve & Publish/AI saved-draft step khỏi Quiz generation mới nhưng giữ AI Flashcard và compatibility cho draft Quiz cũ; kiểm thử UI không còn bước phát hành cho session mới và regression Flashcard/legacy read.

## 3. Xác minh và bàn giao

- [x] 3.1 [B/B2; F03] Ghi quyết định đã xác nhận vào `docs/implementation-plan/DECISIONS.md`, tạo `implementation-report.md` và chạy test/typecheck phù hợp trong từng repo bị tác động; ghi PASS/FAIL/NOT RUN cùng rủi ro, không chạy DB/provider thật.
