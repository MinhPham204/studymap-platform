# Evidence — add-learning-materials-workspace

27/10/2026; owner B/B1/F03, reviewer A/C chưa review. User cho phép artifacts + apply trong yêu cầu; không dừng ở proposal. Đã đọc root/frontend/service AGENTS, DESIGN/SKILL và kế thừa context B1.

## Thay đổi
- memap-frontend: /materials teacher route + menu desktop/mobile; trang nguồn roadmap/node/Published, danh sách và filter quiz/thẻ; trình biên soạn tái sử dụng B1 với allowedTypes, dirty/busy/unload guard. Hai luồng generate độc lập; regenerate thay đúng bộ. Mixed cũ sửa đủ nhóm; không tự publish assessment.
- Node entry chuyển thành link tab mới có owner/hash gate; không chứa editor AI inline, không làm mất soạn bài tab gốc.
- roadmap-service GET /drafts chỉ đọc theo exact source/owner/ACTIVE, bảo vệ teacher/roadmap ownership, không schema/write/migration mới. Client dùng shared axios. Source/version checks giữ ở backend trước mỗi thao tác.
- docs/codex/LEARNING_MATERIALS.md và CONTRACTS mô tả API, giới hạn danh sách theo nguồn hiện tại, cách thử và rebuild đúng compose.

## Kiểm chứng
PASS Java21/Maven unit mocks: KnowledgeCheckRuntimeTest (10), KnowledgeCheckDraftServiceTest (20), KnowledgeCheckAiTransportTest (4): tổng34, 0 failure/error/skipped. Log roadmap-service/target/materials-verification.log; XML target/materials-verification/surefire-reports. POM tạm chỉ đổi build output đã xóa, pom gốc giữ nguyên.

PASS frontend: npm.cmd test -- --run src/pages/LearningMaterialsPage.test.tsx src/features/learning/knowledge-check: 9 files,46 tests. Log memap-frontend/materials-complete-tests.log. Bao gồm quiz-only/flashcard-only payload, tạo mới không regenerate, mixed save giữ hai nhóm, dirty đổi nguồn bị hủy, list failure không giả empty, pin Published, node link hash gate và owner denial, regression panel errors/replacement/save. Stub ban đầu trả trùng ID gây React warning đã sửa fixture dùng ID riêng, lần cuối không warning đó.

PASS ESLint các file thay đổi; PASS type-check:node. FAIL type-check:app còn82 diagnostic baseline ở source hiện hữu, không lỗi LearningMaterials/KnowledgeCheck. Lần đầu có thêm1 lỗi delete thừa đối số, đã sửa và chạy lại còn82; không giảm strictness. Log materials-typecheck-final.log. Không nhận full build hay full suite ứng dụng đã pass.

PASS git diff --check hai service (chỉ warning CRLF file có sẵn), OpenSpec strict validate. Lệnh npm test gọi nhầm root đầu tiên failed Missing script test, đã chạy lại đúng frontend; ghi nhận chứ không coi lần sai là pass.

NOT RUN browser visual/dark/responsive/keyboard E2E, HTTP JWT/gateway thật, DB/provider runtime. Không chạy seed/migration, DB read/write runtime, provider, restart/deploy, commit/push/archive. Dữ liệu demo thêm ở phiên trước không được nạp lại. Không chứng nhận toàn B1 hoặc F03 hoàn tất; B1 task DB/E2E cũ vẫn mở.

Giới hạn: library theo node/source đang chọn, không mọi roadmap tự động; không superseded/stale history, không B2, số lượng câu, sinh lại từng item hay multi-node. Link SPA và unload có guard; browser Back/Forward SPA chưa được kiểm chứng/chặn. API danh sách hiện trả toàn bộ bản ACTIVE theo node, chưa pagination.
