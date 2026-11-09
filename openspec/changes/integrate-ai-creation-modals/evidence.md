# Evidence — integrate-ai-creation-modals

27/10/2026; B/B1/F03, reviewer A/C chưa review. Đã đọc frontend AGENTS, DESIGN/SKILL, apply instructions. Người dùng cho phép lập artifacts và triển khai cùng yêu cầu. Chỉ thay frontend/docs/OpenSpec, giữ mọi thay đổi trước đó.

## Kết quả
CreateQuizModal có lựa chọn manual/AI khi có node source; source roadmap/node khóa theo node, gate HTML Draft trước list/generate/save; flashcard Create set thành modal có lựa chọn manual/AI và nguồn riêng. Embedded workspace dùng local params, không thay URL trang cha. Tạo mới chỉ quiz types hoặc FLASHCARD; mixed và empty drafts cũ vẫn mở được. Private B1 không tự thành legacy Quiz/FlashcardSet; manual fields ẩn ở AI để không nhận đã lưu metadata mà backend chưa hỗ trợ. Không gọi legacy create trước/sau AI nên không tạo quiz rỗng khi AI thất bại. Modal rộng/scroll, shared focus trap/Escape/return-focus/body scroll lock; dirty/busy confirmation cùng luồng đóng/đổi mode. Bỏ navbar desktop/mobile Học liệu và node link render, /materials giữ tương thích. Không đổi API/storage/schema/backend.

## Kiểm tra
PASS npm.cmd test -- --run src/features/roadmap/components/quizz/CreateQuizModal.test.tsx src/pages/flashcard/TeacherFlashcardsPage.test.tsx src/pages/LearningMaterialsPage.test.tsx src/features/learning/knowledge-check: 12 files /54 tests, 0 failures. Sau thêm test unsaved HTML và ẩn publish source trong embedded, chạy lại LearningMaterialsPage.test.tsx:7/7 PASS (trước6), tổng55 test riêng biệt đã pass qua hai lượt, không nói55 chạy cùng một invocation. Logs memap-frontend/modal-final-tests.log, modal-source-tests.log.

Tests mới kiểm tra manual quiz/set giữ callback/API và visible=false; mở AI không gọi manual create; fixed quiz node, flashcard-only create; giữ empty và mixed; dirty confirm/Escape; source HTML mismatch chặn trước list/generate; focus Tab/Escape/scroll/return-focus. Các kiểm tra B1 source/CRUD/error vẫn chạy regression. Không gọi provider/network thật.

PASS ESLint file đổi và test; 0 error,3 warning hook đã có trong TeacherFlashcardsPage (loadRoadmaps/loadSets/searchParams/selectedSet). Không sửa hook ngoài phạm vi để che baseline. PASS type-check:node. FAIL type-check:app82 diagnostic baseline; không diagnostic ở CreateQuizModal/CreationDialog/TeacherFlashcards/LearningMaterials/ContentView. Lệnh npm.cmd run type-check:app -- --pretty false, log modal-typecheck-final.log. Không giảm strictness.

PASS git diff --check frontend (warning CRLF AGENTS cũ), OpenSpec strict validate. Backend unit NOT RUN vì không sửa backend. Full app build, browser visual/responsive/dark/keyboard E2E/JWT/gateway/DB/provider runtime NOT RUN. Test dialog là jsdom, không khẳng định đã nghiệm thu keyboard trên browser.

Không DB read/write/seed/migration/provider thật, Docker restart/rebuild/deploy, commit/push/archive. /materials cũ vẫn tồn tại; tài liệu mới docs/codex/AI_CREATION_MODALS.md thay cách vào ở các tài liệu lịch sử. Giới hạn B1 DB/E2E trước đó giữ nguyên; không nhận B2 approve/publish hay conversion metadata đã hoàn tất.

## UX correction 27/10 — kết quả bổ sung

Đã đổi English UI (không dịch nội dung học liệu), tách Generate new/Saved drafts, auto mở settings với primary CTA; review Save changes/Done sticky và dirty/save-failure guard. Node Quizzes/Flashcards có AI drafts entry. Không expose hash. Source Published lesson phân biệt với private AI draft, chưa mở rộng B2 publish. Shared dialog z400 sửa lỗi panel node z300 che modal đã thấy qua browser. Editor key dùng counter thay Date.now để không trùng khi chuyển loại nhanh. Không thay backend/schema/DB.

Browser Chrome tại ứng dụng local: chỉ mở Create quiz/AI mode, Saved drafts, Review draft cũ, Done, Quizzes/AI drafts; không gọi sinh/lưu/xóa/publish. Xác nhận Generate và Save/Done hiển thị, entry library hoạt động. Lưu ảnh trong docs/codex/evidence/ai-quiz-{generate,review,library}.png. Không nhận browser E2E ghi dữ liệu đã đạt, chưa responsive/dark test. Computer use qua browser API chỉ thao tác quan sát.

Test lượt cuối 12 files/57 tests PASS (ai-ux-verified-tests.log). Các failure ở lượt trước do kỳ vọng copy cũ, selectors UI cũ và key Date.now trùng; đã cập nhật assertions theo hành vi mới, giữ nguyên kiểm tra quyền/error/data. Test Done mới kiểm tra dirty disable, save fail giữ editor và retry thành công mới Done. Lint0 error/3warning baseline hooks Flashcards. Type-check test phát hiện1 lỗi mới options exact trong Testing Library, đã sửa và chạy lại. Kết quả cuối typecheck bổ sung sau. Không DB/provider thật, seed/migration/restart/commit/push/archive.

Kết quả chốt UX: 12 files/58 tests PASS trong ai-ux-final-suite.log, bao gồm thêm test source Published giữ Saved drafts. Type-check:app FAIL đúng82 lỗi baseline (ai-ux-typecheck-complete.log), không lỗi mới trong vùng sửa; node PASS. ESLint0 lỗi/3warning baseline; source workspace/test lint cuối PASS. OpenSpec strict validate PASS. Browser desktop read-only đã xem và lưu3ảnh; không Generate/Save/Delete/Publish thật, không data writes/provider thật/commit/push.
