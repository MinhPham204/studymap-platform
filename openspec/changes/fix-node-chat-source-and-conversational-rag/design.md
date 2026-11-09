# Design

## Context

Xem proposal. Spring AI 1.1.0 có MessageChatMemoryAdvisor (10 message) chạy trước RetrievalAugmentationAdvisor; vector retriever chỉ dùng Query.text. Node CHAT hiện đọc Mongo AI và save prompt trước kiểm tra nguồn/session owner.

## Goals / Non-Goals

Goals: quyền nguồn và session, nguồn API hiện hành, contextual query rewrite, revision-aware retrieval/fallback, tests không network/DB/provider. Non-goals: Published/class allocation future, thay GENERATE/summary/ingest Mongo legacy, full reindex/background events, migration/history backfill, frontend redesign, deploy.

## Decisions

1. Read-only GET `/api/roadmap/{roadmapId}/nodes/{nodeId}/chat-source`, trong context `/road-map`; shared ApiResponse result. JWT required; quyền owner, explicit VIEW/EDIT hoặc PUBLIC như legacy reader, soft-deleted từ chối. Không dùng detail endpoint vốn seed tracking, không role teacher toàn quyền. Trả roadmapId/nodeId/revision/plainText. Revision gồm root counter nullable legacy và hash raw HTML; plain text bỏ active HTML/tag, decode entities. Không cung cấp assessment/private notes. Đây là nguồn CURRENT legacy, không chứng nhận Published/allocation.
2. AI SourceClient forward JWT, fixed configurable roadmap base URL; không nhận URL/owner/text từ UI. Connect/read timeouts, safe mapped 401/403/404/409/503; không fallback DB AI. NodeChatService validate active session owner/scope NODE/contextId=node trước source/model/message writes. Sau model đọc lại nguồn/quyền, mismatch 409 và không lưu chat pair. Không raw prompt/answer logging mới.
3. Memory key gồm user/roadmap/node/session/revision, SHA-256 lấy 128 bit biểu diễn UUID 36 ký tự tương thích schema JDBC VARCHAR(36), không thêm migration. Reuse executor + advisor JDBC memory (10 message), UUID overload cũ giữ compatibility. Không nhập chat_messages/memory cũ vào key mới vì lịch sử cũ không có binding roadmap/revision đáng tin. Sau cập nhật node sẽ dùng memory khác; cuộc hội thoại mới vẫn persist qua memory repository hiện hữu. Không migration/delete dữ liệu cũ hoặc đổi maxMessages ngầm.
4. CHAT RAG factory riêng, giữ factory/ingest legacy cho các luồng khác. CompressionQueryTransformer dùng ChatClient không memory/RAG để tránh recursion/default conversation; chỉ rewrite khi có user turn trước, bỏ current user trùng khỏi history, tối đa 10 message. RetrievalAugmentationAdvisor order 0 sau memory. Câu rewritten chỉ dùng truy xuất, câu user gốc tiếp tục gửi model. Lịch sử giúp xác định chủ đề, không là chứng cứ nội dung; prompt yêu cầu dựa nguồn node và hỏi lại khi đại từ mơ hồ.
5. Vector query filter AND roadmapId,nodeId,sourceRevision; kiểm tra metadata kết quả lần nữa. Legacy vector thiếu revision không được tin. Không reindex trong request. Khi không có vector hiện hành hoặc store lỗi, dùng chunks plainText từ source API vừa cấp quyền, chia tối đa 1800 ký tự/chunk, xếp theo từ khóa câu rewritten, lấy 5 đoạn. Source quá dài >120000 ký tự báo lỗi rõ thay vì cắt lặng lẽ. Không embedding/write fallback, không lấy node khác hoặc nới scope. Ngưỡng vector giữ 0.3/topK5 kỹ thuật hiện hữu, không thay policy nghiệp vụ.
6. Giữ schema AIResponse/NodeChatResponse để frontend không đổi endpoint. Source rỗng trả lời rõ không gọi model. Provider/rewrite failure lỗi 503 an toàn; câu ngoài nguồn vẫn từ chối theo prompt và context, không allowEmptyContext để che lỗi retrieval. Không tự coi câu trả lời AI trước là tài liệu thật.

## Risks / Trade-offs

- Follow-up rewrite thêm một model call runtime; test dùng stub, không gọi thật. Initial question không cần rewrite.
- Memory cũ vẫn hiển thị trong UI nhưng không tự import vào key mới; cần bắt đầu câu hỏi rõ chủ đề sau deploy. Không xóa lịch sử; actor/node/revision khác không chia memory.
- Legacy vectors chưa có revision nên fallback API cho đến khi ingestion được nâng cấp riêng. RAG fallback bounded lexical không đồng nghĩa semantic embedding toàn corpus.
- Một request có thể provider thành công nhưng nguồn đổi ở recheck: trả 409, không persist chat pair; memory key revision cũ không được dùng cho nguồn mới.

## Migration Plan

Không migration/config secret mới/DB writes trong phiên. Deploy roadmap source API trước AI service ở bước riêng; APP_NODE_CHAT_ROADMAP_BASE_URL override URL (gồm /road-map). Không cần key B1, quyền theo JWT người gọi. Rollback code không xóa dữ liệu; chưa chạy Docker/provider/DB integration.

## Transport frontend bổ sung trong cùng bugfix

Follow-up có thêm rewrite/model round trip nên AIService.process dùng timeout 120s riêng khi scope NODE + mode CHAT. Payload/URL/auth refresh/response giữ nguyên, các mode khác dùng timeout client cũ. Test axios mock xác minh không đổi body hoặc timeout các mode khác; không mở UI/provider. Không redesign hoặc sửa các thay đổi AIChatPanel có sẵn.

## Runtime regression sau rebuild — temperature

Log provider cho thấy HTTP 400 unsupported temperature 0.7, được map thành NODE_CHAT_UNAVAILABLE/503. Spring AI 1.1.0 OpenAiChatProperties mặc định 0.7, source YAML chưa override; CompressionQueryTransformer không tự đổi temperature, nên cả answer và rewrite dùng default model đó. Bổ sung spring.ai.openai.chat.options.temperature=1.0 tương thích model hiện hành (provider báo chỉ hỗ trợ default 1). Vẫn cho override qua Spring configuration khi dùng model khác; không thay model/key hoặc retry provider. Test dùng YAML production binding và OpenAiChatModel thật với MockRestServiceServer, assertions wire temperature=1 cho first answer/rewrite/follow-up answer, không network/provider thật.
