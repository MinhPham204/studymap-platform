# Evidence

- PASS: Vitest `CreateQuizModal`, `KnowledgeCheckDraftPanel`, `LearningMaterialsPage`, `TeacherFlashcardsPage`: 48 test.
- PASS: Vitest `QuizDraftWizard` và `KnowledgeCheckPublishActions`: 5 test; xác minh giới hạn, lưu, bảo vệ draft khi tạo lại lỗi, xác nhận xuất bản và link quiz qua stub.
- PASS: `CreationDialog.test.tsx`: 1 test kiểm tra modal và focus.
- PASS: ESLint các file frontend thay đổi; `npm.cmd run type-check:node`; `openspec validate redesign-create-quiz-modal --strict --no-interactive`.
- FAIL: `npm.cmd run type-check:app` còn 82 lỗi TypeScript, bằng baseline trước task; lọc các file chính thay đổi không thấy lỗi. Không coi toàn bộ frontend đã type-check đạt.
- NOT RUN: test giao diện trên trình duyệt thật, AI provider thật, DB và E2E. Unit test dùng fixture/stub; chưa có bằng chứng review bởi A/C.
- Thay đổi tập trung vào frontend và artifacts OpenSpec, không commit/push, không thay đổi DB hoặc API.
- B3: PASS `npm.cmd test -- --run src/features/roadmap/components/quizz/CreateQuizModal.test.tsx src/features/learning/knowledge-check/CreationDialog.test.tsx` (5 test), ESLint các file liên quan. Test xác nhận hai mode dùng chung container và mở lại ở Manual; chưa đo kích thước bằng trình duyệt thật.
