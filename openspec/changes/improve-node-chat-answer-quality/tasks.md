# Tasks

Owner B; A review API chat-source/ngữ cảnh roadmap, C review quyền. Repo: `roadmap-ai-service`, `roadmap-service`, `docs`. Không Dxx OPEN chặn. Lệnh Maven chạy trong thư mục service tương ứng; không gọi provider thật trong test tự động.

## 1. Bộ đánh giá và baseline

- [x] 1.1 [B] Tạo `roadmap-ai-service/src/test/resources/node-chat-eval/questions.json` (~24 câu trên `course-2-node-2/3/4`, đủ 4 mức RECALL/EXPLAIN/APPLY_OR_OUTSIDE/OFF_TOPIC, có `mustInclude`/`expectOutsideNote`/`expectRefusal`); kiểm tra JSON hợp lệ bằng test đọc file.
- [x] 1.2 [B] Tạo `openspec/changes/improve-node-chat-answer-quality/evaluation.md` ghi baseline 3 câu đã đo ngày 05/11/2026 (model, môi trường, độ trễ) và để phần còn lại NOT RUN.

## 2. Ngữ cảnh roadmap trong API chat-source (roadmap-service)

- [x] 2.1 [B, A review] Thêm `roadmapName`, `nodeLabel`, `neighbors[{nodeId,label,relation,excerpt}]` vào response `RoadmapNodeChatSourceController`; tối đa 3 mỗi chiều, bỏ edge hỏng, excerpt ≤400 ký tự qua `NodeSourceProjection`; giữ nguyên trường cũ và kiểm tra quyền.
- [x] 2.2 [B] Mở rộng `NodeChatSourceTest`: trường cũ không đổi, node không có cạnh, edge trỏ node không tồn tại, excerpt đã làm sạch HTML/entity, không trả gì khi thiếu quyền; chạy `./mvnw.cmd -Dtest=NodeChatSourceTest test`.

## 3. Ghép ngữ cảnh và chính sách trả lời (roadmap-ai-service)

- [x] 3.1 [B] Mở rộng `NodeChatSourceClient.Source` với trường nullable mới; test response cũ (thiếu trường) và mới đều parse được trong `NodeChatSourceClientTest`.
- [x] 3.2 [B] Thêm `app.node-chat.full-context-max-chars` (mặc định 12000, trần 30000, 0 = tắt) và sửa retriever: node trong ngân sách trả toàn văn không gọi vector/embedding; node dài dùng đường hiện có, fallback chia đoạn 1800/200 chồng lấn, dừng theo ngân sách, đoạn vẫn là chuỗi con nguồn; test trong `NodeChatRagTest` (ngắn, dài, rỗng, surrogate, không lẫn revision/node khác).
- [x] 3.3 [B] Gắn query augmenter riêng với template ba khối (bài học / ngữ cảnh roadmap / chỉ dẫn), không còn "no prior knowledge"; test bằng model stub rằng prompt gửi đi chứa đủ khối, nhãn khối roadmap là "không phải bài học", và khối roadmap vắng mặt khi API thiếu trường.
- [x] 3.4 [B] Viết lại `buildNodeSystemPrompt()` và câu bổ sung trong `NodeChatService` theo chính sách ba bậc (bài học → kiến thức nền có ghi rõ → từ chối lạc đề), giữ quy tắc HTML/ngôn ngữ/chào hỏi; xác nhận chỉ `NodeChatService` dùng prompt này; cập nhật assertion liên quan trong `NodeChatServiceTest`.
- [x] 3.5 [B] Đổi `contextualize`: rewrite lỗi/rỗng dùng câu hỏi gốc, log `warn` chỉ mã `NODE_CHAT_REWRITE_FALLBACK`; lỗi sinh câu trả lời vẫn `NODE_CHAT_UNAVAILABLE` và không lưu message; cập nhật test đang kỳ vọng 503 khi rewrite lỗi.
- [x] 3.6 [B] Chạy `./mvnw.cmd -Dtest="NodeChat*Test,Embedding*Test" test` rồi `./mvnw.cmd test`; ghi PASS/FAIL/NOT RUN, tách lỗi baseline (`AiserviceApplicationTests.contextLoads` cần Postgres) khỏi lỗi mới.

## 4. Tài liệu và hợp đồng

- [x] 4.1 [B] Cập nhật `docs/codex/NODE_CHAT_RAG.md` (chính sách ba bậc, ngân sách cấu hình, fallback rewrite, cách chạy bộ đánh giá trên stack local với tài khoản test) và mục 7 `docs/codex/CONTRACTS.md` (trường mới, tương thích, reviewer A/C chưa xác nhận).

## 5. Kiểm chứng trên stack local

- [x] 5.1 [B] Rebuild/recreate `roadmap-service` và `roadmap-ai-service` trên stack local; gọi lại 3 câu baseline qua gateway với tài khoản test; ghi kết quả vào `evaluation.md`. Bước gọi provider thật chỉ chạy khi người dùng cho phép.
- [x] 5.2 [B] Khi được người dùng cho phép chi phí provider, chạy đủ bộ câu hỏi 1.1 cho bản sau thay đổi, ghi đạt/không đạt, độ trễ, model; câu chưa chạy ghi NOT RUN.

## 6. Bàn giao và thứ tự archive

- [ ] 6.1 [B] Gửi A review API chat-source/ngữ cảnh roadmap và C review quyền; ghi trạng thái review thực tế, không ghi giả đã review.
- [ ] 6.2 [B] Trước khi archive: nếu `fix-node-chat-source-and-conversational-rag` đã archive vào main specs, đối chiếu và chuyển requirement/scenario bị thay thế (rewrite lỗi → HTTP error; từ chối mọi câu ngoài nguồn) sang MODIFIED trong delta này rồi `openspec validate improve-node-chat-answer-quality --strict --no-interactive`.
