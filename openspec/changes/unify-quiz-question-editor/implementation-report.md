# Báo cáo triển khai — unify-quiz-question-editor

## Kết quả

Đã triển khai thay đổi ở `memap-frontend` và `roadmap-service` theo ma trận scope đã chốt: Quiz có thể ở ROADMAP/NODE; Assignment và Flashcard mới thuộc ROADMAP; attachment/class placement node cũ tiếp tục được đọc. Luồng tạo Quiz dùng QuestionEditor và chỉ lưu sau khi có câu hỏi hợp lệ. Assignment/Flashcard tạo theo roadmap, không yêu cầu ngày bắt đầu/kết thúc; Flashcard set được lưu cùng các thẻ hợp lệ đầu tiên. Editor có Roadmap Kit riêng, Learning resources tiếp tục dành cho file, và Content Library hỗ trợ gắn, xem chỉ đọc, copy độc lập.

## Khu vực mã chính

### `memap-frontend`

- Quiz: `src/features/learning/components/QuestionEditor.tsx`, `src/features/learning/utils/quiz-question-validation.ts`, `src/features/roadmap/components/quizz/CreateQuizModal.tsx`, `src/pages/QuizQuestionsPage.tsx`.
- Tạo hoạt động và editor: `src/features/learning/components/LearningActivityStartDialog.tsx`, `src/features/roadmap/components/resources/RoadmapKitPanel.tsx`, `src/features/roadmap/components/resources/LearningKitPanel.tsx`, `src/features/roadmap/components/right-panel/content/NodeActivityEditor.tsx`, `src/components/Header/EditorHeader.tsx`, `src/pages/EditorRoadmapPage.tsx`.
- Assignment/Flashcard: `src/pages/assignment/NewRoadmapAssignmentPage.tsx`, `src/pages/flashcard/NewRoadmapFlashcardSetPage.tsx`, các trang workspace tương ứng, `src/service/assignment.service.ts`, `src/service/roadmap.service.ts`.
- Library/Open/Copy và learner: `src/pages/ContentLibraryPage.tsx`, `src/pages/content-library/ContentAssetBody.tsx`, `ContentAssetPreviewPage.tsx`, `ContentCopyEditorPage.tsx`, `src/pages/PublishedRoadmapPreviewPage.tsx`, `src/pages/ViewRoadmapPage.tsx` cùng các adapter/projection và test đi kèm.
- Cập nhật route, DTO và giao diện theme-aware/responsive, focus/hover tại các thành phần được chạm tới.

### `roadmap-service`

- Điều chỉnh ma trận scope, gắn/tạo hoạt động roadmap, class placement, Draft/Published, Assignment và Flashcard trong các service/DTO liên quan.
- Bổ sung/điều chỉnh test service cho tạo/gắn, scope, idempotency và attachment legacy.

## Xác minh

| Kiểm tra | Kết quả |
| --- | --- |
| Frontend test trọng tâm: 12 file, 44 test (Library/editor/learner/Open/Copy/Assignment/Flashcard/Roadmap Kit) | PASS |
| Backend `./mvnw.cmd '-Dtest=RoadmapActivityCreationServiceTest,FlashcardServiceTest' test` | PASS — 21 test |
| Backend `./mvnw.cmd -DskipTests compile` | PASS |
| Frontend `npm.cmd run lint` | PASS — 0 error, 12 warning hook lint ở các file khác/khu vực sẵn có |
| Frontend `npm.cmd run build` | PASS — có cảnh báo asset Keycloak không resolve lúc build và bundle lớn |
| Frontend `npm.cmd run type-check:node` | PASS |
| Frontend `npm.cmd run type-check:app` | FAIL — còn lỗi type hiện hữu trong `src/pages/AIPreviewRoadmapPage.tsx` (2 lỗi NodeResponse/EdgeResponse); không còn chẩn đoán trong các file thuộc change khi lọc theo danh sách file liên quan |
| Frontend full suite `npm.cmd test -- --run` | FAIL — 55/60 file và 215/223 test qua; 8 test lỗi ở `ClassActivityPlacementPanel.test.tsx`, `ContentView.history.test.tsx`, `ResourceProperties.test.tsx`, `ResourceNode.test.tsx`, cùng một lỗi collection `React.createContext is not a function` tại `ContentLibraryPage.test.tsx`. Test trọng tâm Content Library chạy riêng vẫn PASS. |
| Rà soát khác biệt `git diff --check` tại root và frontend | PASS — chỉ có cảnh báo chuyển đổi LF/CRLF |
| Kiểm thử giao diện bằng trình duyệt/ảnh chụp | NOT RUN theo yêu cầu |
| B/C review | NOT RUN theo quyết định chủ dự án |

## Giới hạn và bàn giao

- Full frontend typecheck và full test suite chưa xanh do các lỗi được liệt kê; không che hoặc đánh dấu chúng là đạt. Các test trọng tâm của change và backend test mục tiêu đều qua. Một lần chạy riêng `ClassActivityPlacementPanel.test.tsx` cũng không qua vì fixture cũ truy vấn nhãn `Placement location` không còn trong giao diện hiện tại.
- Không thực hiện UI browser/screenshot QA theo yêu cầu. Giao diện đã được rà mã theo quy tắc theme, responsive, focus và hover.
- Không commit, push, merge hoặc archive OpenSpec change. Không thay đổi các worktree/submodule khác ngoài phạm vi triển khai.
