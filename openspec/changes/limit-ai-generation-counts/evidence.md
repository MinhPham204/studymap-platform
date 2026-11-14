# Evidence — limit-ai-generation-counts

- Owner B; A review nguồn/revision, C review quyền: chưa xác nhận là đã review.
- PASS: roadmap-service `./mvnw.cmd '-Dtest=KnowledgeCheckDraftServiceTest,KnowledgeCheckAiTransportTest,KnowledgeCheckRuntimeTest' test`: 36 test, source/store mock, không DB/provider. Kiểm tra 10/11, giá trị không hợp lệ, truyền counts và bảo toàn draft khi tạo lại lỗi.
- PASS: roadmap-ai-service `./mvnw.cmd '-Dtest=KnowledgeCheckGeneratorTest,KnowledgeCheckInternalControllerTest' test`: 19 test; AI executor stub.
- PASS: frontend `npm.cmd test -- --run src/features/learning/knowledge-check/KnowledgeCheckDraftPanel.test.tsx src/features/learning/knowledge-check/dev/memory-client.test.ts src/features/learning/knowledge-check/knowledge-check-api.test.ts`: 38 test.
- PASS: frontend `npm.cmd test -- --run src/features/roadmap/components/quizz/CreateQuizModal.test.tsx src/pages/flashcard/TeacherFlashcardsPage.test.tsx`: 7 test.
- PASS: ESLint các file frontend liên quan; `npm.cmd run type-check:node`; `openspec validate limit-ai-generation-counts --strict --no-interactive`.
- FAIL: `npm.cmd run type-check`: app có 82 lỗi TypeScript, trùng số lượng baseline đã ghi trước đó; kiểm tra lại không thấy lỗi trong các đường dẫn knowledge-check. Node được chạy và đạt riêng.
- NOT RUN: provider thật, ghi DB, tích hợp/E2E trên môi trường thật, commit/push/deploy. Đây không phải bằng chứng E2E hay chất lượng nội dung provider thật.
