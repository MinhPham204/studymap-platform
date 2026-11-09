# Proposal
## Why
B1 chỉ lưu private draft, học sinh chưa thể làm quiz/học flashcard từ kết quả AI đã kiểm tra. Cần duyệt đúng revision và tạo learner artifacts bất biến.
## What Changes
- Owner B/B2/F03, B-P2-05/07/08/09 phần standalone; reviewer A, C review quyền. Approve revision đã lưu, publish với cấu hình teacher chọn, receipt/idempotency và danh sách Published.
- Tái sử dụng Quiz/Question/FlashcardSet và attempt/session hiện hữu. Chỉ ghi khi API được người dùng gọi; phiên triển khai không chạy DB/provider.
- Snapshot/source/provenance, ID riêng mỗi publication; chặn mutation nội dung AI published qua API legacy; giữ draft/legacy.
## Capabilities
### New Capabilities
- ai-assessment-publication: approve và publish AI draft vào learning hiện hữu.
### Modified Capabilities
Không main specs liên quan đã archive.
## Impact
roadmap-service, memap-frontend, docs. Không migrations/seed, DB thật/provider/commit/push. D03 CONFIRMED27/10: SA dùng trim+equalsIgnoreCase hiện hữu, không AI grading. D01/D08/D14 và CT03 không tự chốt. Không triển khai cả B2/allocation/lớp/deadline/completion.
