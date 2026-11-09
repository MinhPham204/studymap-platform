# Proposal
## Why
Người dùng chọn tích hợp AI ngay trong Create quiz/Create set thay vì menu Học liệu và link riêng trong node.
## What Changes
- B/B1/F03, reviewer A/C. Hai modal chọn Thủ công/AI hỗ trợ; quiz lấy node hiện tại, flashcard chọn roadmap/node/phiên bản.
- Dùng API/editor B1, giữ danh sách private draft và bản mixed cũ; không tạo legacy quiz/thẻ rỗng trước AI.
- Bỏ menu Học liệu và entry AI node; giữ /materials như đường tương thích cho dữ liệu/bản cũ.
## Capabilities
### New Capabilities
- ai-creation-modals: lựa chọn tạo AI trong các modal hiện hữu.
### Modified Capabilities
Không đổi main specs; thay entry UI của change workspace trước đó, giữ API/storage.
## Impact
Chỉ memap-frontend, docs, OpenSpec. Không đổi backend/schema/DB, gọi provider thật hay commit/push. Phụ thuộc B1 và workspace. D02/D09 giữ nguyên; D03 OPEN ngoài phạm vi. Không chuyển tự động private B1 thành published/legacy quiz, không B2.
