# Tasks

Owner B, reviewer A nguồn và C quyền. Repo roadmap-service/roadmap-ai-service/memap-frontend/docs. Hỗ trợ B1 node learning/CT-01, không đóng B1 hoặc Dxx; không DB/provider/deploy/commit/push.

## 1. Nguồn có quyền
- [x] 1.1 [B/CT-01] API chat-source read-only kiểm tra JWT/owner/share/public/deleted, revision/plain text; unit/MockMvc xác minh không ghi repository và lỗi 401/403/404, docs hợp đồng.

## 2. Chatbot và RAG
- [x] 2.1 [B/node-chat] Source HTTP client/JWT/error mapping; Node CHAT kiểm tra session/source/recheck, memory key scope và tránh early writes; HTTP/model/repository stub tests cho nguồn mới, lỗi/quyền/cross-session/đổi nguồn; docs config và giới hạn legacy history.
- [x] 2.2 [B/node-chat] History-aware standalone query trước vector, filter revision và fallback bounded API chunks; test bằng ChatModel/VectorStore/ChatMemory in-memory cho hai lượt liên tiếp, stale/missing vectors, không dùng foreign metadata, lỗi rewrite và câu ngoài nguồn; không provider thật/reindex DB.

- [x] 2.3 [B/node-chat] Timeout riêng NODE+CHAT 120s để đáp ứng rewrite + answer, giữ mode khác/payload/auth; axios mock tests và lint/type-check phù hợp, docs transport.

- [x] 2.4 [B/node-chat] Sửa default temperature tương thích model (1.0 thay SDK default 0.7), thêm regression production YAML + HTTP mock OpenAiChatModel cho answer/rewrite, ghi evidence và yêu cầu rebuild riêng; không gọi provider thật hoặc sửa DB.

## 3. Kiểm chứng và bàn giao
- [x] 3.1 [B/node-chat] Chạy selected unit/contract/regression hai service và strict OpenSpec, ghi evidence/tests/baseline/runtime NOT RUN và cách thử UI sau rebuild riêng; không tự restart container/archive.
