# Evidence — node source API / conversational RAG

## Regression sau người dùng rebuild — temperature 0.7 gây 503 (26/10/2026)

Log hiện có của request người dùng: OpenAI-compatible provider trả HTTP 400 unsupported temperature 0.7, chỉ hỗ trợ giá trị default 1. NodeChatService/RAG map thành 503/4014. Source API đã qua, không còn là Node not found trong các request này. Không suy 503 từ UI là DB lỗi. Agent chỉ đọc log đã có, lọc secret/không in prompt và không gửi request tới provider.

Đã kiểm tra bytecode local Spring AI 1.1.0 OpenAiChatProperties: DEFAULT_TEMPERATURE=0.7; CompressionQueryTransformer không tự ghi đè sampling. Không có env temperature override trong container hiện tại. Đặt YAML `spring.ai.openai.chat.options.temperature: 1.0`, giữ model/key và các thay đổi application.yaml có sẵn. Không thay `.env`, DB, frontend, roadmap-service hoặc Docker runtime trong lượt sửa này.

Test mới NodeChatTemperatureTest: bind YAML production vào properties; dùng OpenAiChatModel và AIConfig/ChatClient thật, InMemoryChatMemoryRepository, VectorStore mock và MockRestServiceServer. Assert wire temperature=1 cho đúng ba fake HTTP requests (answer đầu, rewrite, answer nối tiếp); dùng model/key giả. Đây là regression cấu hình/protocol SDK, không provider integration.

PASS 32/32 AI tests (1 regression temperature + 31 tests chatbot/B1 trước), fail/error/skip 0. Lệnh tại roadmap-ai-service: `./mvnw.cmd -f .node-chat-temperature.pom.xml -Dtest=NodeChatTemperatureTest,NodeChatRagTest,NodeChatServiceTest,NodeChatSourceClientTest,KnowledgeCheckGeneratorTest,KnowledgeCheckInternalControllerTest test`. Descriptor tạm chỉ đổi build output sang target/node-chat-temperature, đã xóa; reports target/node-chat-temperature/surefire-reports, log target/node-chat-temperature.log. Không sửa pom/dependencies. Strict OpenSpec/whitespace kiểm tra cuối phiên. Roadmap/frontend tests 47 ở mục lịch sử không cộng lại thành tests mới của lượt này.

NOT RUN: provider thật, runtime retry chat, DB writes/schema/memory cleanup, rebuild/restart container, commit/push/deploy. Code/config đã sửa; để áp dụng cần rebuild roadmap-ai-service riêng. Không bảo đảm mọi lỗi provider khác đều biến mất; lỗi đã xác minh ở log là unsupported temperature 0.7. Không xóa volume/DB hoặc tắt RAG/memory để né lỗi.

---

Ngày 26/10/2026; owner B, reviewer dự kiến A nguồn và C quyền. Người dùng yêu cầu triển khai OpenSpec, kiểm thử AI stub, không provider thật/DB writes/commit/push. Không có review A/C thực tế. Repo bị sửa: roadmap-service, roadmap-ai-service, memap-frontend (timeout riêng), docs và OpenSpec root. Giữ các thay đổi B1/plan-limits/.env/application.yaml/AIChatPanel có sẵn; không stage/commit/push/deploy/archive.

## Kết quả code

- RoadmapNodeChatSourceController: GET `/api/roadmap/{roadmapId}/nodes/{nodeId}/chat-source` trong context `/road-map`, chỉ đọc repository; authenticated owner/VIEW/EDIT/PUBLIC theo legacy reader, không teacher toàn quyền, soft-deleted/missing 404. Plain text + revision counter/hash, không detail tracking writes, assessment hoặc notes.
- NodeChatSourceClient: fixed configurable roadmap-service base URL, forward JWT, schema/ID/revision/budget validation, timeout/safe error codes. Không đọc/copy Mongo AI làm fallback.
- NodeScopeHandler CHAT chuyển sang NodeChatService; GENERATE/summary/ingest legacy không thay. Validate owner/scope NODE/contextId/ACTIVE của session trước API/model/message writes. Không save prompt sớm khi source/provider lỗi. Source/quyền được đọc lại sau generation, đổi nguồn 409, không persist chat pair hoặc trả answer như nguồn mới.
- NodeChatRagFactory: real Spring AI 1.1 CompressionQueryTransformer + RetrievalAugmentationAdvisor; initial question skip rewrite, follow-up dùng recent memory viết standalone query, original question giữ cho answer. Rewrite client không memory/RAG để tránh recursion/default shared memory. Vector query AND roadmap/node/sourceRevision; validate returned metadata/text against API snapshot. Legacy/stale/foreign vector không dùng, read-only fallback tối đa 5 API chunks 1800 ký tự, không add/reindex vector.
- AIChatExecutor giữ UUID overload cũ và thêm String memory context key. Key domain node-chat-v1 + user/roadmap/node/session/revision được SHA-256 lấy 128 bit biểu diễn UUID 36 ký tự. Đã đọc schema JDBC trong local dependency: conversation_id VARCHAR(36); test độ dài/UUID và isolation, không cần migration. Giữ memory window 10 message, không auto import legacy history thiếu binding. Không sửa/xóa DB history.
- Bỏ log raw ChatSessionResponse trong luồng liên quan; không thêm log prompt/answer/token. Giữ AIResponse/NodeChatResponse cho frontend. AIService.process chỉ tăng timeout NODE+CHAT lên 120s để đủ rewrite/retrieval/answer; mode khác/payload/shared axios auth giữ nguyên. Không sửa AIChatPanel có sẵn.

## Kiểm tra đã chạy

| Repo / kiểm tra | Kết quả |
| --- | --- |
| roadmap-service JDK21: `./mvnw.cmd -f .node-chat-verification.pom.xml -Dtest=NodeChatSourceTest,KnowledgeCheckRuntimeTest test` | PASS 11 (3 source mới + 8 B1 regression), fail/error/skip 0 |
| roadmap-ai-service JDK21: `./mvnw.cmd -f .node-chat-verification.pom.xml -Dtest=NodeChatSourceClientTest,NodeChatServiceTest,NodeChatRagTest,KnowledgeCheckGeneratorTest,KnowledgeCheckInternalControllerTest test` | PASS 31 (14 chatbot + 17 B1 regression), fail/error/skip 0 |
| frontend: `npm.cmd test -- --run src/service/ai.service.test.ts src/features/roadmap/components/right-panel/content/AIChatPanel.test.tsx --pool forks --poolOptions.forks.singleFork` | PASS 5; 2 client mới + 3 session tests có sẵn; negative case có console error dự kiến từ mock |
| frontend: chạy lại ai.service.test.ts sau sửa type callback hook | PASS 2, không cộng lặp vào tổng |
| ESLint ai.service.ts + ai.service.test.ts | PASS |
| `tsc --noEmit --incremental false -p tsconfig.app.json --pretty false` | FAIL 82 diagnostics ngoài files vừa sửa, số lượng khớp baseline trước; không giảm strictness hoặc sửa unrelated source |
| `openspec validate fix-node-chat-source-and-conversational-rag --strict` | PASS |
| git diff --check các repo liên quan / kiểm tra liên kết tài liệu | PASS (đối chiếu cuối phiên) |
| DB/Mongo/Postgres/Redis thật, provider/embedding thật, container restart, browser UI E2E, full suite | NOT RUN theo phạm vi; không coi mock/schema file là integration |

**47 tests PASS**, không đếm lại test chạy lặp. Unit/controller/HTTP fake, ChatModel và VectorStore mock, ChatMemory in-memory; không SpringBootTest hoặc DB context. Test hội thoại thật của Spring AI advisor chain gọi model stub: “HashMap là gì?” → “Cho ví dụ về cái đó”, asserts rewrite history/standalone vector query, original question và previous messages vẫn có trong prompt; context mới không rewrite theo history cũ. Ngoài nguồn dùng model stub kiểm tra grounding instruction/context và trả refusal giả định, không chứng minh chất lượng/khả năng từ chối của provider thật.

Negative coverage: missing JWT/forbidden source/session, wrong scope/node/inactive session, deleted/missing source, wrong response ID, HTTP lỗi/timeout/malformed URL, source quá lớn, vector absent/stale/foreign/unversioned/store failure, rewrite/provider failure, source đổi/mất quyền trước persist. Chỉ mock repositories nhận save trong successful runtime path, không ghi DB thật.

Các lượt trung gian gặp lỗi fixture Mockito (stubbing method đã cấu hình throw; verifyNoInteractions tính cả đọc default model options), đã sửa đúng kỳ vọng rồi chạy lại; giữ nguyên assertions LLM/retrieval. Type-check phát hiện hook trả VitestUtils, đã đổi callback void rồi chạy lại, trở về 82 baseline ngoài scope. Một lệnh npm ban đầu chạy nhầm repo tổng không có script test; đã chạy đúng frontend, không bỏ test. Không dùng test skip hoặc thay dependency để làm xanh.

Maven descriptor tạm copy pom gốc, chỉ đổi output sang `target/node-chat-verification` để tránh output IDE, xóa sau chạy. Pom/dependencies gốc không đổi. Reports mỗi service ở target/node-chat-verification/surefire-reports; log target/node-chat-verification.log. Warnings Mockito agent/MapStruct/deprecation có sẵn không làm test fail.

## Giới hạn và bàn giao

Contract/config/manual steps: [NODE_CHAT_RAG](../../../docs/codex/NODE_CHAT_RAG.md), [CONTRACTS](../../../docs/codex/CONTRACTS.md#7-node-chatbot-source--conversational-rag--26102026).

- Chỉ nguồn CURRENT legacy; không khẳng định Published/version/allocation reader đã hoàn tất. Không xóa RoadMap trong AI DB hoặc thay legacy ingestion/GENERATE/summary.
- Legacy vector thiếu sourceRevision sẽ fallback API tới khi nâng cấp ingestion riêng. Không background reindex trong task.
- Memory mới không auto backfill UUID/history UI trước deploy. Bắt đầu câu đầu rõ chủ đề sau rebuild, các follow-up cùng user/node/session/revision dùng recent memory tối đa 10 message. Root counter thay đổi do metadata/node khác cũng có thể tách context. DB history cũ giữ nguyên.
- SDK memory advisor có persistence lifecycle riêng với chat_messages; test không chứng minh rollback/atomicity liên DB hoặc concurrency. Nguồn đổi khiến key revision cũ không dùng cho nguồn mới; không báo DB E2E hoặc toàn bộ history UI luôn được nạp.
- Để thử app thật sau bước triển khai được giao riêng: rebuild roadmap-service + roadmap-ai-service, refresh/rebuild frontend tùy môi trường; base URL AI mặc định http://roadmap-service:8083/road-map hoặc APP_NODE_CHAT_ROADMAP_BASE_URL. Source API dùng JWT, không cần key riêng B1. Chưa chạy các bước đó trong phiên này.
- Không gọi provider, thay dữ liệu DB/seed/migration, commit/push/deploy/archive. B1 change 18/21 giữ nguyên; change này không đóng các kiểm chứng B1 còn lại.
