# Báo cáo triển khai

## Phạm vi đã xử lý

- Owner B/B2; F03; repo tổng `studymap` cùng `roadmap-service` và `memap-frontend`.
- Thêm `POST /api/v1/knowledge-check/quiz-preview`, tái sử dụng kiểm tra quyền/source/version và AI generation hiện có nhưng không ghi `DraftStore`.
- Từ Quiz AI ở node, Content Library và trang Learning Materials, chuyển câu hỏi/metadata sang `/quizzes/new/questions`. Câu hỏi nằm trong route state đến khi Save; Discard dùng blocker và dialog hiện có.
- Giữ nguyên Quiz draft API/dữ liệu cũ và luồng AI Flashcard. Quiz AI draft cũ vẫn đọc được từ các màn hình tương thích cũ; luồng tạo Quiz AI mới không có tab Saved AI drafts hoặc Approve & Publish.
- Ghi xác nhận người dùng ngày 24/11/2026 thành D18 trong `docs/implementation-plan/DECISIONS.md`.

## Repository và file thay đổi do task

**`roadmap-service`**

- `src/main/java/com/techmap/learning/knowledgecheck/KnowledgeCheckDraftService.java`
- `src/main/java/com/techmap/learning/knowledgecheck/KnowledgeCheckController.java`
- `src/test/java/com/techmap/learning/knowledgecheck/KnowledgeCheckDraftServiceTest.java`
- `src/test/java/com/techmap/learning/knowledgecheck/KnowledgeCheckRuntimeTest.java`

**`memap-frontend`**

- `src/features/learning/knowledge-check/KnowledgeCheckDraftPanel.tsx`
- `src/features/learning/knowledge-check/knowledge-check-api.ts` và `knowledge-check-api.test.ts`
- Thêm `src/features/learning/knowledge-check/knowledge-check-quiz-adapter.ts` và bài test tương ứng.
- `src/features/roadmap/components/quizz/CreateQuizModal.tsx` và test.
- `src/features/roadmap/components/right-panel/content/ContentView.tsx`
- `src/pages/LearningMaterialsPage.tsx` và test.
- `src/pages/content-library/ContentLibraryGroup.tsx` và test.
- `src/pages/QuizQuestionsPage.test.tsx` kiểm tra tạo khi Save và không tạo khi Discard; không sửa logic trang vì đã có route-state editor/Save/Discard phù hợp.

**Repo tổng**

- `docs/implementation-plan/DECISIONS.md`
- Các artifacts của change `ai-quiz-editor-save-flow`, gồm proposal, specs, design, tasks và báo cáo này.

Các thay đổi ngoài task đã được giữ nguyên. Trong `memap-frontend`, status cuối còn các thay đổi không thuộc task ở `package-lock.json`, `src/pages/assignment/TeacherAssignmentsWorkspacePage.tsx`, `src/routes/AppRoute.tsx`, `src/types/dto/roadmap.dto.ts`, `src/pages/PublishedRoadmapPreviewPage.test.tsx`, cùng hai file test chưa track `src/pages/AIPreviewRoadmapPage.test.tsx` và `src/pages/EditorRoadmapPage.test.tsx`. Trong `roadmap-service`, giữ các thay đổi sẵn có ở `RoadmapService.java`, `RoadmapServiceTest.java` và file test AI import chưa track. Repo tổng cũng có các thay đổi local sẵn có ngoài OpenSpec change này; không chỉnh sửa hoặc loại bỏ chúng.

## Tái sử dụng và ảnh hưởng

- Backend tái sử dụng `KnowledgeCheckDraftService.generated(...)`, source authorization/version fence, validator và `GenerationPort`; endpoint preview không gọi `DraftStore.insert`.
- Frontend tái sử dụng `KnowledgeCheckDraftPanel` với chế độ preview opt-in, `knowledgeCheckApi`/axios hiện có, `pendingQuizCreation` + `copyQuizQuestions`, và Save/Discard/blocker của `QuizQuestionsPage`.
- NODE tiếp tục lưu/gắn qua `RoadmapService.createAndAttachDraftActivity`; LIBRARY dùng `ContentLibraryService.createQuizWithQuestions`.
- Adapter ánh xạ MCQ/True-False/Short Answer, bao gồm đáp án đúng từ option id AI sang option text của Quiz. Không thay schema Quiz/Question.
- Shared component `CreateQuizModal` nhận prop callback mới có tính opt-in. Các callers khác không truyền prop vẫn giữ hành vi cũ. Luồng Flashcard và draft API cũ không đổi.
- Callers bị tác động trực tiếp: `ContentView` node, Quiz AI trong `ContentLibraryGroup`, và `MaterialsWorkspace`/`KnowledgeCheckDraftPanel` trong các entry này. Route `QuizQuestionsPage` không thay đổi code và nhận payload đúng contract đã có.

## Kiểm chứng

| Kiểm tra | Kết quả |
| --- | --- |
| `roadmap-service`: `KnowledgeCheckDraftServiceTest` và `KnowledgeCheckRuntimeTest#httpOwnerGetsQuizPreviewWithoutDraftWrite` | PASS — 25 tests, 0 failures/errors; Maven BUILD SUCCESS. |
| Frontend targeted Vitest: knowledge-check API/adapter, LearningMaterialsPage, CreateQuizModal, ContentLibraryGroup, QuizQuestionsPage | PASS — 6 files, 42 tests. |
| `npm run type-check` | FAIL — frontend đã có nhiều lỗi TypeScript tại các module khác (DashboardQuiz, QuizForm, MenuBar, generation hooks, v.v.); không có chẩn đoán trong các file task mới/sửa. |
| Lần chạy toàn bộ `KnowledgeCheckRuntimeTest` | FAIL ở ba bài kiểm tra HTTP 403, gồm hai case có sẵn và case access; các lỗi thuộc MockMvc exception handling hiện có. Bài thành công endpoint mới được chạy riêng và PASS; quyền/source được kiểm tra trong service tests. |
| `git diff --check` trên các repo bị tác động | PASS. |
| `openspec validate ai-quiz-editor-save-flow` | PASS — change hợp lệ sau khi cập nhật artifacts. |
| Build frontend, E2E, DB/provider thật | NOT RUN. |

## Rủi ro còn lại

- Quiz draft AI cũ vẫn tồn tại trong store và tương thích ở màn hình cũ; không xóa hoặc migrate dữ liệu.
- Câu hỏi tạm sống trong route state của browser; reload giữa Generate và Save làm mất session như các thay đổi chưa lưu khác trong editor. Blocker hiện có cảnh báo rời trang.
- Frontend type-check toàn repo hiện chưa xanh do lỗi baseline ngoài phạm vi task; script dừng ở app type-check nên node type-check không chạy.
- Chưa chạy E2E hoặc backend integration với DB/provider thật.

## Quyết định và việc tiếp theo

- Không còn quyết định nghiệp vụ cần chốt cho phạm vi này; D18 đã ghi nhận xác nhận.
- Change đã được triển khai và kiểm chứng trong phạm vi trên. Chưa archive OpenSpec change; chỉ archive khi người dùng yêu cầu.
