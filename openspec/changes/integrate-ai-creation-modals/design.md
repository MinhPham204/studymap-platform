# Design
## Context
Frontend AGENTS/DESIGN/SKILL đã đọc, dùng shared axios và semantic theme. Owner B, reviewer A/C chưa review. Quiz modal hiện onCreate tạo legacy quiz; flashcard createSet tương tự; API B1 private draft khác storage.
## Goals / Non-Goals
Entry AI trong modal có nguồn/loại/độ khó/review/list, manual giữ hành vi. Không gọi legacy create trước/sau generate, không pretend lịch/title legacy đã lưu vào private draft. AI mode ẩn trường manual và giải thích bản cần duyệt.
## Decisions
Tái sử dụng MaterialsWorkspace ở embedded mode, local source state không sửa URL trình duyệt. Quiz cố định roadmap/node và kiểm tra HTML hash local khi Draft, Published giữ pin. Flashcard chọn nguồn tại modal, chỉ FLASHCARD. Giữ Mixed cũ đủ nhóm; thêm /materials compatibility route không menu. Cảnh báo dirty/busy khi đổi mode/đóng, focus trap/Escape/return focus qua shell dùng chung. Bản AI có thể mở lại qua cùng modal AI sau reload, không giả đã nằm trong collection Quiz/FlashcardSet truyền thống.
## Risks / Verification
Chỉ một nguồn/node mỗi lần; không thêm metadata B1, B2/publish. Test React/HTTP mocks, lint/typecheck baseline82. Browser visual/DB/provider NOT RUN; không data writes.

## UX correction 27/10

Modal mặc định vào thiết lập Generate mới, không cần bấm thêm nút mở form. Danh sách tách Saved drafts; Quizzes/Flashcards có entry AI drafts riêng. English UI, ẩn hash/ID kỹ thuật khỏi tóm tắt. Source version ghi Lesson source version, không phải publication của question. B1 chưa có publish assessment; thông báo rõ, không tự triển khai B2. Footer review Save changes/Done, không đóng khi dirty hoặc lỗi. Đọc draft không bắt local HTML phải khớp, nhưng generate/save vẫn hash gate.
