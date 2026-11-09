# Proposal

## Why

Chatbot hỏi đáp trong node chỉ trả lời được câu hỏi lặp lại nguyên văn nội dung node. Thử trên stack local ngày 05/11/2026 (tài khoản `teacher-test`, node `local-accounts-v1-d32b463f-course-2-node-3` "03. Collections và Stream", provider thật qua gateway):

| Câu hỏi | Kết quả |
| --- | --- |
| "Map lưu dữ liệu như thế nào?" (có nguyên văn trong node) | Trả lời đúng, ~4,3 s |
| "Giữa List và Set, cái nào phù hợp để lưu danh sách email, vì sao?" (node nêu chủ đề "So sánh List, Set, Map" nhưng không giải thích; câu trả lời nằm ở node liền trước "02. Lập trình hướng đối tượng") | Từ chối bằng câu mẫu, ~6,2 s |
| "Nên chọn HashMap, LinkedHashMap hay TreeMap…, độ phức tạp get/put?" (kiến thức nền cùng chủ đề) | Từ chối bằng câu mẫu, ~6,5 s |

Đọc mã `roadmap-ai-service` cho thấy ba nguyên nhân chồng nhau:

1. `NodeChatRagFactory` dùng `RetrievalAugmentationAdvisor` với `ContextualQueryAugmenter` mặc định của Spring AI 1.1. Template mặc định yêu cầu model trả lời "given the context information and **no prior knowledge**" và "if the answer is not in the context, just say that you don't know". Lớp này đè lên phần "được phép mở rộng nhẹ" của system prompt.
2. System prompt node và câu bổ sung trong `NodeChatService` bắt buộc từ chối bằng một câu cố định khi ngữ cảnh "không đủ", không phân biệt câu lạc đề với câu cùng chủ đề cần giải thích thêm.
3. Ngữ cảnh chỉ gồm văn bản của đúng một node; model không biết tên roadmap, tên node, node trước/sau, nên không nối được kiến thức liền kề.

Ngoài ra, khi bước viết lại câu hỏi nối tiếp lỗi, người dùng nhận lỗi 503 dù có thể trả lời bằng câu gốc.

Đây là cải tiến chất lượng cho node learning (hỗ trợ B1, không đóng B1/F03), tiếp nối change `fix-node-chat-source-and-conversational-rag`.

## What Changes

- **Thứ tự ưu tiên khi trả lời.** Chatbot ưu tiên nội dung node. Câu hỏi cùng chủ đề roadmap mà node chưa đủ thì được trả lời bằng kiến thức nền, kèm câu ghi rõ phần đó không có trong bài học. Chỉ từ chối câu hỏi lạc đề hẳn khỏi roadmap. Người dùng (owner B) đã đồng ý chính sách này ngày 05/11/2026. Chính sách này thay cho chính sách "ngoài nguồn thì từ chối" trong change trước, và vẫn giữ nguyên tắc không bịa và không giả làm nội dung bài học.
- **Thay template mặc định của Spring AI.** Dùng template ngữ cảnh riêng thay `ContextualQueryAugmenter` mặc định. Template này tách khối "nội dung bài học" khỏi "ngữ cảnh roadmap" và bỏ hẳn chỉ dẫn "no prior knowledge".
- **Đưa cả node vào prompt.** Node có độ dài trong ngân sách cấu hình được đưa nguyên vào prompt. Chỉ node dài hơn mới qua bước truy xuất; khi đó chia đoạn có chồng lấn. Bộ lọc roadmap/node/revision và kiểm tra đoạn là chuỗi con của nguồn được giữ nguyên.
- **Mở rộng API chat-source theo kiểu chỉ thêm trường.** Thêm tên roadmap, tên node, và node trước/sau (gồm id, tên, đoạn trích ngắn). Không bỏ hay đổi trường cũ, quyền đọc giữ như hiện tại.
- **Không trả 503 khi bước viết lại câu hỏi lỗi.** Dùng câu hỏi gốc làm query truy xuất và ghi log mã lỗi an toàn.
- **Bộ đánh giá.** Thêm bộ câu hỏi đánh giá 3 mức (nhắc lại, giải thích/so sánh, vận dụng/ngoài node) trên dữ liệu demo local. Test tự động chỉ dùng model stub. Phần chạy provider thật để so sánh trước/sau là thao tác thủ công, cần người dùng cho phép riêng.

**Ngoài phạm vi:**
- Embedding và đồng bộ vector (`automate-node-embedding-sync`, đang tạm dừng ở 8/20).
- Đọc tài liệu đính kèm hoặc crawl link.
- Chat trên toàn roadmap.
- Đổi model hoặc nhà cung cấp.
- UI chat.
- Published/class/allocation.
- Lỗi editor canvas không render node (thuộc A, báo riêng).

## Capabilities

### New Capabilities
- `node-conversational-chat`: hành vi hỏi đáp trong node, gồm cách ghép ngữ cảnh, chính sách trả lời bằng kiến thức nền, và xử lý lỗi bước viết lại câu hỏi. Capability này đã được change `fix-node-chat-source-and-conversational-rag` khai báo nhưng chưa archive, nên chưa có trong `openspec/specs/`. Change này dùng lại đúng đường dẫn đó và chỉ ADD requirement mới. Phần mâu thuẫn với change trước được ghi trong design.

### Modified Capabilities
- (không có — main specs hiện chưa có capability chat)

## Impact

- **Owner:** B. **Reviewer:** A (thay đổi response chat-source; dữ liệu roadmap/node; liên quan CT-01) và C (giữ nguyên quyền đọc, không lộ dữ liệu node ngoài quyền).
- **`roadmap-ai-service`:**
  - Sửa `service/nodechat/NodeChatRagFactory`, `NodeChatService`, `NodeChatSourceClient` và `service/impl/PromptTemplateFactoryImpl` (prompt node).
  - Thêm cấu hình ngân sách ngữ cảnh, kèm test.
- **`roadmap-service`:** sửa `controller/RoadmapNodeChatSourceController`, chỉ thêm trường vào response; kèm test.
- **`docs`:** cập nhật `docs/codex/NODE_CHAT_RAG.md` và mục 7 của `docs/codex/CONTRACTS.md`.
- **Phụ thuộc:**
  - Change `fix-node-chat-source-and-conversational-rag` (tasks xong, chưa archive) nên archive trước. Nếu không, khi archive change này phải đối chiếu lại các scenario bị thay thế.
  - Không phụ thuộc Dxx nào còn OPEN.
- **Chi phí và độ trễ:** prompt dài hơn khi gửi cả node và thêm ngữ cảnh roadmap. Ngân sách ký tự cấu hình được và có giới hạn trên.
