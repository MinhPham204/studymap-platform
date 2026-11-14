# Design
## Context
B1 source/owner/CAS/transaction đã có. Quiz/Flashcard learner là model riêng. D02 CONFIRMED, D03 CONFIRMED27/10. B2 scope standalone roadmap access, không allocation.
## Decisions
Approval insert-only theo draftId/editRevision chứa snapshot/owner/reviewedAt. Publish require teacher owner/source current, approval khớp toàn snapshot/revision, title và default required cho từng bộ; source fence, insert Quiz+Question+FlashcardSet+publication receipt cùng transaction hiện hữu. Idempotent key UUID từ draftId/revision; request cùng key nhưng metadata khác conflict. Snapshot giữ approval/source/time. ID câu/options/thẻ remap theo publication để không trùng hay sửa lịch sử. Không auto publish khi generate/save, không ghi learner collections khi approve.
Published marker trên Quiz/FlashcardSet nullable cho legacy; chặn content mutation kể cả khi hide, cho visibility hide/show; chặn xóa AI published để giữ lịch sử learner, legacy soft delete giữ nguyên. Learner access AI quiz kiểm tra roadmap current permission trước start/resume/submit/result; flashcard reuse access hiện có. Không tạo quyền từ TEACHER toàn cục hoặc đọc DB chéo. Snapshot bất biến khi draft bị sửa/replace/delete; publication list theo owner/roadmap/node không phụ thuộc source revision hiện tại.
UI English: saved draft review có Approve saved draft, form Publish (title/duration/attempts/default required), publish explicit; dirty không approve, source/revision mismatch conflict. Published list/link quiz/questions và flashcard page, learner dùng entry legacy. Errors giữ editor không báo publish sai. D03 đã chốt: cho phép SA, trim+equalsIgnoreCase theo code hiện hữu, không pending grading/AI chấm mới.
## Risks / Verification
Mongo replica set cần transaction. Unit mocks chỉ chứng minh boundary/query/rollback marker, không server atomicity. Không DB/provider thật. Full B2 baseline có lỗi cũ; không đánh dấu toàn phase complete.

D03 CONFIRMED trong phiên27/10: cho phép publish SA, chấm trim + equalsIgnoreCase theo code hiện hữu. Bỏ nhánh chặn SA tạm trước xác nhận; không AI grading/pending policy mới.

## Listing correction 27/10

DB read-only đối chiếu Bài tập1: learner Quiz tồn tại visible=true/deleted=false đúngnode và student-test VIEW. Lỗi teacher gọi by-node STUDENT-only rồi catch thànhempty; cache không invalidation. Sửa FE teacher dùng my-quizzes theo roadmap/node (đọc đủ pages), student giữ by-node, load mới mỗi mở/chuyểntab/publicationcallback. Success đưa về Quizzes/Flashcards và chọn bộ mới; AI Published chỉ audit. Không sửaAPIrolebackend hay dữ liệu.
