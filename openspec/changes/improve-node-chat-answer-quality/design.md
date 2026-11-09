# Design

## Context

Luồng CHAT hiện tại (đã đọc mã ngày 05/11/2026):

1. `NodeChatService.chat` kiểm tra session, gọi `NodeChatSourceClient.load` tới `GET /road-map/api/roadmap/{roadmapId}/nodes/{nodeId}/chat-source` bằng JWT người dùng.
2. Endpoint `RoadmapNodeChatSourceController` (roadmap-service, do B thêm ở change trước) đọc cả document `RoadMap` CURRENT, kiểm tra quyền owner/PUBLIC/VIEW/EDIT, trả `{roadmapId,nodeId,revision,plainText}` qua `NodeSourceProjection`.
3. AI gọi `AIChatExecutor.executeMemoryChat` với system prompt = `PromptTemplateFactory.buildNodeSystemPrompt()` + câu bổ sung "Chỉ khẳng định kiến thức được tài liệu node hiện hành hỗ trợ…", kèm advisor từ `NodeChatRagFactory.build`.
4. `NodeChatRagFactory`: `RetrievalAugmentationAdvisor` với query transformer `contextualize` (rewrite bằng `CompressionQueryTransformer` khi có history; lỗi → `NODE_CHAT_UNAVAILABLE`), document retriever lọc roadmap/node/revision (vector hoặc `EmbeddingLiveRetriever` khi flag bật), fallback cắt `plainText` thành đoạn 1 800 ký tự không chồng lấn, xếp theo số từ khóa trùng, lấy 5. **Không cấu hình query augmenter**, nên dùng `ContextualQueryAugmenter` mặc định của `spring-ai-rag` 1.1.0, có template "Given the context information and no prior knowledge… If the answer is not in the context, just say that you don't know."
5. Sau khi có câu trả lời, nạp lại nguồn; khác thì `NODE_CHAT_SOURCE_CHANGED`; rồi mới lưu cặp message.

Test hiện có:
- `roadmap-ai-service`: `NodeChatRagTest`, `NodeChatServiceTest`, `NodeChatSourceClientTest`, `NodeChatTemperatureTest`.
- `roadmap-service`: `NodeChatSourceTest`.

Change `fix-node-chat-source-and-conversational-rag` đã xong task nhưng chưa archive, nên capability `node-conversational-chat` chưa có trong main specs.

## Goals / Non-Goals

**Goals:**
- Câu hỏi giải thích hoặc so sánh cùng chủ đề được trả lời, có ghi rõ phần không lấy từ bài học. Chỉ câu lạc đề mới bị từ chối.
- Model thấy đủ nội dung node ngắn và biết vị trí của node trong roadmap.
- Câu hỏi nối tiếp không trả 503 chỉ vì bước rewrite lỗi.
- Có bộ đánh giá lặp lại được để so sánh trước và sau.

**Non-Goals:**
- Đổi chiến lược embedding, bật retrieval v2, hoặc làm tiếp `automate-node-embedding-sync`.
- Đổi model hay nhiệt độ: `OPENAI_MODEL` vẫn là biến môi trường; `NodeChatTemperatureTest` được giữ nguyên.
- Đổi UI, Published/class/allocation, hoặc sửa editor canvas.
- Trích dẫn nguồn theo từng câu, chấm điểm tự động bằng LLM.

## Decisions

### 1. Thay augmenter mặc định bằng template riêng của node chat

Gắn `queryAugmenter` riêng vào `RetrievalAugmentationAdvisor` (dùng `ContextualQueryAugmenter.builder().promptTemplate(...)` hoặc một `QueryAugmenter` tự viết). Template mới có ba khối:

1. **"NỘI DUNG BÀI HỌC"** — tài liệu đã chọn.
2. **"NGỮ CẢNH ROADMAP"** — tên roadmap, node, node trước/sau. Khối này chỉ để định hướng, không phải bài học.
3. **Chỉ dẫn trả lời**, theo Quyết định 2.

Không còn câu "no prior knowledge". Giữ `allowEmptyContext(false)`, vì node rỗng đã được chặn trước khi gọi model.

Phương án khác đã cân nhắc:
- Chỉ sửa system prompt: không đủ, vì template của augmenter nằm ngay trong user message, sát câu hỏi, và vẫn ra lệnh ngược lại.
- Bỏ advisor, tự ghép prompt: mất chuỗi rewrite/memory đã được test ở change trước.

### 2. Chính sách trả lời ba bậc (người dùng owner B chốt ngày 05/11/2026)

| Bậc | Điều kiện | Cách trả lời |
| --- | --- | --- |
| a | Bài học có thông tin | Trả lời theo bài học |
| b | Cùng chủ đề node/roadmap nhưng bài học không đủ | Trả lời bằng kiến thức nền, kèm một câu ngắn kiểu "Phần này không có trong bài học hiện tại" |
| c | Lạc đề | Từ chối ngắn, gợi ý quay lại bài |

Thay đổi trong prompt:
- Viết lại `buildNodeSystemPrompt()`: thay đoạn "PHẢI TỪ CHỐI bằng đúng câu sau" bằng chính sách trên.
- Thay câu bổ sung trong `NodeChatService` bằng: "lịch sử chỉ giúp hiểu câu hỏi nối tiếp, không phải chứng cứ học liệu".
- Giữ nguyên các quy tắc HTML, cùng ngôn ngữ người hỏi, và không nhắc cơ chế hệ thống.

Prompt này dùng chung với scope NODE ở các mode khác. Kiểm tra lại: `buildNodeSystemPrompt` chỉ được `NodeChatService` gọi, nên không ảnh hưởng GENERATE.

Quan hệ với change trước:
- Scenario "ngoài nguồn giữ chính sách không bịa câu trả lời" vẫn giữ tinh thần, vì bậc b bắt buộc ghi rõ là kiến thức nền, không giả làm bài học.
- Câu "không dùng generic knowledge để giả grounded answer" vẫn đúng.

### 3. Ngân sách ngữ cảnh và đưa cả node

Thêm cấu hình `app.node-chat.full-context-max-chars` (mặc định 12 000, có giới hạn trên 30 000). Retriever xử lý như sau:

- `plainText.length() <= budget`: trả một `Document` chứa toàn bộ `plainText`. Không gọi vector, không gọi embedding cho câu hỏi, nên giảm một lần gọi provider.
- Node dài hơn: giữ đường vector/live hiện có. Fallback chia đoạn có chồng lấn: kích thước 1 800 ký tự, chồng lấn 200 ký tự, cắt ở ranh giới câu hoặc khoảng trắng khi có thể, không cắt đôi cặp surrogate. Chọn đoạn theo điểm từ khóa cho tới khi chạm ngân sách. Đoạn vẫn phải là chuỗi con của `plainText`.

Phương án khác đã cân nhắc: tăng top-k. Cách này không giải quyết được phần node không trùng từ khóa với câu hỏi.

### 4. Ngữ cảnh roadmap qua API chat-source (chỉ thêm trường)

Thêm vào record `Source` của `RoadmapNodeChatSourceController`:

```json
{
  "roadmapId": "r1", "nodeId": "n3", "revision": "current-r12:…", "plainText": "…",
  "roadmapName": "Java Backend: từ OOP đến REST API",
  "nodeLabel": "03. Collections và Stream",
  "neighbors": [
    { "nodeId": "n2", "label": "02. Lập trình hướng đối tượng", "relation": "PREVIOUS", "excerpt": "…≤400 ký tự plain text…" },
    { "nodeId": "n4", "label": "04. Spring Boot", "relation": "NEXT", "excerpt": "…" }
  ]
}
```

Cách lấy dữ liệu:
- `neighbors` lấy từ `root.getEdges()`: `target == nodeId` cho PREVIOUS và `source == nodeId` cho NEXT.
- Giới hạn 3 node mỗi chiều; bỏ edge trỏ tới node không tồn tại.
- `excerpt` dùng `NodeSourceProjection` cho đồng nhất cách làm sạch HTML, cắt 400 ký tự.

Quyền và revision:
- Dữ liệu lấy từ cùng document mà endpoint đã kiểm tra quyền, nên không mở thêm quyền.
- `revision` vẫn tính như cũ (cả roadmap). Sửa node lân cận vốn đã đổi revision, nên kiểm tra `NODE_CHAT_SOURCE_CHANGED` không bị sai thêm.

Phía AI:
- Mở rộng record `NodeChatSourceClient.Source` với các trường nullable.
- RestTemplate từ `RestTemplateBuilder` dùng ObjectMapper của Spring Boot, vốn bỏ qua field lạ. Vì vậy deploy roadmap-service trước hay sau đều không gãy; thiếu trường thì bỏ khối ngữ cảnh roadmap.

Hợp đồng: cập nhật `docs/codex/CONTRACTS.md` mục 7 và `NODE_CHAT_RAG.md`. A review vì đây là dữ liệu roadmap. Không đổi CT-01 đầy đủ (Draft/Published).

### 5. Rewrite lỗi → dùng câu hỏi gốc

Trong `contextualize`, khi bắt `RuntimeException` hoặc kết quả rỗng: log `warn` chỉ với mã `NODE_CHAT_REWRITE_FALLBACK`, không log câu hỏi hay lịch sử, rồi trả `query` gốc. Lỗi của lần gọi sinh câu trả lời vẫn ánh xạ `NODE_CHAT_UNAVAILABLE` như cũ.

Điều này thay cho scenario "model/rewrite lỗi → HTTP error" trong change trước. Nếu change trước được archive trước, task cuối phải chuyển requirement tương ứng thành MODIFIED trước khi archive change này.

### 6. Bộ đánh giá

Lưu tại `roadmap-ai-service/src/test/resources/node-chat-eval/questions.json` gồm khoảng 24 câu trên 3 node demo (`course-2-node-2`, `course-2-node-3`, `course-2-node-4`). Mỗi câu ghi:
- `level`: RECALL / EXPLAIN / APPLY_OR_OUTSIDE / OFF_TOPIC;
- `mustInclude` (từ khóa kỳ vọng);
- `expectOutsideNote` (bool);
- `expectRefusal` (bool).

Test tự động:
- Test với model stub kiểm tra: prompt gửi đi có đủ khối bài học và khối ngữ cảnh, không còn câu "no prior knowledge", và node ngắn được gửi đủ.
- Không test chất lượng thật bằng stub.

Chạy thật:
- Viết script/hướng dẫn trong `docs/codex/NODE_CHAT_RAG.md` để gọi API qua gateway trên stack local với token test.
- Kết quả ghi vào `openspec/changes/improve-node-chat-answer-quality/evaluation.md`.
- Mốc baseline là 3 câu đo ngày 05/11/2026 ghi trong proposal.
- Chạy cả bộ với provider cần người dùng cho phép riêng; chưa chạy thì ghi NOT RUN.

## Risks / Trade-offs

- **Prompt dài hơn → tăng token/chi phí, độ trễ.** Giảm thiểu: có ngân sách cấu hình được; với node ngắn, bỏ bước embedding câu hỏi nên còn giảm một lần gọi.
- **Model lạm dụng kiến thức nền, hoặc trả lời sai mà vẫn tự tin.** Giảm thiểu: bắt buộc ghi rõ phần ngoài bài học; bộ đánh giá có mục OFF_TOPIC và câu nhắc lại để phát hiện lệch; không gắn nhãn kiến thức nền như bài học.
- **Ranh giới "cùng chủ đề" và "lạc đề" do model phán đoán nên không tuyệt đối.** Chấp nhận; đo bằng bộ đánh giá, không hứa phân loại chính xác 100 %.
- **Lộ dữ liệu node lân cận.** Rủi ro thấp: chỉ trong roadmap người dùng đã có quyền đọc toàn bộ; đoạn trích giới hạn 400 ký tự. C review xác nhận.
- **Hai change cùng capability chưa archive.** Thứ tự archive phải đúng, xem Quyết định 5; ghi trong tasks.
- **Rollback.** Đặt `app.node-chat.full-context-max-chars=0` để quay về chỉ truy xuất. Prompt và augmenter cũ có thể khôi phục bằng revert một commit trong roadmap-ai-service. Trường mới của API chỉ thêm, nên không cần rollback phía consumer.
- **Nguồn chat là bản hiện hành (`RoadMap`), không phải Published — chưa xử lý trong change này.** API `chat-source` dùng quyền đọc của reader legacy (owner, PUBLIC, VIEW/EDIT). Người học có quyền VIEW có thể được trả lời dựa trên nội dung giáo viên đang sửa nhưng chưa Publish, trong khi thiết kế của A cho người học đọc Published hiện hành. Việc đổi nguồn theo vai trò hoặc allocation làm thay đổi ngữ nghĩa CT-01 nên cần A quyết định và C xem phần quyền; không tự chọn trong change này. Hướng sửa dự kiến: khi người hỏi không phải owner/editor (hoặc khi hỏi trong lớp/allocation), resolve `plainText`, `revision` và node lân cận từ `RoadmapPublishedCurrent` bằng cùng bộ làm sạch/projection. Tài liệu `NODE_CHAT_RAG.md` đã ghi giới hạn hiện tại (đây là CURRENT source của reader legacy).
- **Chi phí đọc của `chat-source` chưa được tối ưu và chưa đo.** Endpoint nạp **cả document roadmap** (mọi node kèm nội dung) để lấy một node và các node lân cận, và `NodeChatService` gọi nó **hai lần mỗi lượt hỏi** (trước khi trả lời và để kiểm tra nguồn không đổi). Roadmap demo chỉ 8 node nên không đáng kể; roadmap lớn hoặc nhiều người hỏi cùng lúc có thể nặng, và chat phụ thuộc roadmap-service còn sống (lỗi nguồn trả 503). Hướng sửa dự kiến, chỉ làm sau khi có số đo thật: chỉ đọc đúng node và các cạnh cần dùng thay vì cả document; cache ngắn phía AI theo `(roadmapId, nodeId, revision)` nhưng vẫn phải kiểm tra lại quyền và revision trước khi trả lời (không được phục vụ từ cache khi quyền bị thu hồi).
