# Evidence — add-node-knowledge-check-draft

## Thêm fixture local teacher-test theo yêu cầu riêng — 23/10/2026

Người dùng yêu cầu thêm dữ liệu cho teacher-test để thử sinh câu hỏi trên MeMap. Yêu cầu này cho phép ghi **fixture mới cụ thể**, không mở rộng thành migration/seed lại toàn DB, thay role/plan hoặc gọi provider. Không commit/push.

Đã đối chiếu profile username teacher-test, role TEACHER/status active; Mongo writable replica set rs0. Đã thêm đúng 1 roadmap GROUP/private, owner teacher-test, category Backend hiện hữu, 8 node/7 edge (6 nguồn văn bản Java, 2 nguồn rỗng), sourceRevision 0. Roadmap count của teacher-test 1→2, active categories vẫn 3. Không tạo quiz/flashcard/version/result, không sửa roadmap cũ hoặc dữ liệu student.

PASS: wrapper dry-run, apply insert-only, apply lần hai trả preservedExisting/không tạo trùng, truy vấn kiểm chứng owner/private/6 nguồn/2 rỗng/counter. Câu kiểm tra inline đầu tiên gặp TypeError; đã thay bằng truy vấn stdin chỉ đọc và xác minh đầy đủ PASS, không sửa dữ liệu để làm kiểm tra đạt. Script nạp là scripts/seed-teacher-ai-demo.ps1/.js; không gọi script student cũ vốn có profile/permission writes.

Hướng dẫn và manifest tại [B1-TEACHER-TEST-DATA](../../../docs/implementation-plan/member-b/B1-TEACHER-TEST-DATA.md). Script chỉ thêm fixture mới; không đổi code tính năng trong lượt này. OpenSpec B1 vẫn 18/21, các kiểm chứng runtime/DB transaction/AI/gateway/E2E ở lượt trước vẫn NOT RUN; việc insert fixture và hello replica set không thay điều kiện đó. Provider/AI generate không chạy.

---

## Lượt Published/realtime sau xác nhận D09 — 23/10/2026

**Owner B; reviewer dự kiến A, C review quyền.** Người dùng yêu cầu apply tiếp bốn task, không chờ A/C; sau đó xác nhận “Chốt D09: Xuất bản roadmap thủ công”. Không có review A/C thực tế, không chạy DB/provider thật, seed/migration/integration/E2E, commit/push/deploy/archive.

### Đã triển khai và kiểm chứng độc lập

- Roadmap revision: thêm sourceRevision, fragment save/saveAll CAS tương thích legacy null/missing (không migration), tạo mới 0, stale write không ghi đè; shared handler HTTP 409/code 1032. Spring Data repository factory test dispatch tới fragment bằng Mongo mock, không Spring context/DB.
- Realtime: consumer chuyển Redis entry ID tin cậy vào processor/event; sync service so cặp số millis/sequence, chỉ targeted update mới tăng sourceRevision; duplicate/out-of-order không ghi nodes/edges hoặc tăng revision. Giữ producer/Yjs/Redis và quyền/writer hiện hữu.
- Published: owner POST versions tạo snapshot insert-only riêng `RoadmapPublishedVersion` với node/edge/resource inline, UUID/counter/UTC. GET versions/source/latest theo version; Published đọc snapshot, không đọc nội dung node Draft. Mongo converter roundtrip trong bộ nhớ chứng minh tách bản HTML với Draft ở mức serialization; chưa là DB roundtrip thật. Không đổi PUBLIC, mở learner reader hoặc publish assessment.
- Nhất quán source/write: runtime wrapper chạy source fence và family/snapshot write cùng Mongo transaction, rollbackOnly khi family CAS false, exception khi fence không khớp; không giữ transaction trong lúc gọi AI. Mock tests kiểm tra query/transaction marker và đường ghi, chưa chứng minh rollback/concurrency server. Cần Mongo hỗ trợ transaction; standalone không fallback ghi không nguyên tử. Chưa cấu hình/chuyển/khởi động DB.
- Frontend: nguồn Draft/Published và chọn version, xác nhận xuất bản roadmap đã lưu, API versions/source/latest; so SHA-256 raw HTML node local với server trước tạo/lưu/xuất bản Draft, lỗi hướng dẫn lưu/chờ/tải lại; Published không so với Draft local. Giữ editor/CRUD/regenerate và bản cần duyệt riêng tư. Gate này không flush/ACK toàn graph Yjs; xuất bản chỉ lấy dữ liệu đã lưu server.
- Demo `knowledge-check-demo.html`: entry React riêng, memory fixture không import app bootstrap/Keycloak/axios; chọn/pin Published giả, mô phỏng Draft đổi/lỗi, bốn loại/sửa/lưu/tải/xóa/sinh lại. DEV-only; reload xóa dữ liệu. Không phải DB/E2E.

### Lệnh và kết quả

| Kiểm tra | Kết quả |
| --- | --- |
| roadmap-service JDK21: `./mvnw.cmd -f .b1-isolated-verification.pom.xml -Dtest=KnowledgeCheckDraftServiceTest,KnowledgeCheckRuntimeTest,KnowledgeCheckAiTransportTest,KnowledgeCheckSourceVersionTest test` | PASS 41, failures/errors/skipped 0; báo cáo `target/b1-isolated-verification/surefire-reports`, log `target/b1-source-verification.log` |
| frontend: `npm.cmd test -- --run src/features/learning/knowledge-check --pool forks --poolOptions.forks.singleFork` | PASS 45/45, 8 files, gồm Published/publish, node hash gate, memory client/demo |
| frontend: ESLint thư mục knowledge-check + QuestionEditor.tsx + ContentView.tsx | PASS |
| `npm.cmd run type-check:node` | PASS |
| TypeScript app `node ./node_modules/typescript/bin/tsc --noEmit --incremental false -p tsconfig.app.json --pretty false` | FAIL baseline 82 sau sửa lỗi callback mới trong test; không lỗi knowledge-check/ContentView, 2 lỗi legacy QuestionEditor `res.result` ở dòng 383/474 vẫn giữ |
| Vite dev localhost 5178: GET demo HTML, dev main module, Demo component | PASS HTTP 200/200/200, module transform; không browser visual QA hoặc E2E |
| `openspec validate add-node-knowledge-check-draft --strict` | PASS |
| AI service | NOT RUN lại lượt này vì code không đổi; 17 PASS ở lượt trước chỉ là bằng chứng lịch sử, không cộng thành test chạy mới |
| Mongo roundtrip/transaction/rollback/concurrency, JWT/gateway, Yjs→Redis→Mongo, app backend E2E | NOT RUN theo ràng buộc không DB; chưa có môi trường thử riêng |
| Provider thật, seed/migration, DB đang dùng | NOT RUN |

**86 unit/component tests PASS trong lượt này** (41 Java + 45 frontend), không tính AI tests lịch sử hoặc lần chạy lại một test vào tổng. Maven descriptor tạm chỉ đổi build.directory sang target riêng để tránh output IDE, giữ pom/dependency gốc, đã xóa descriptor sau kiểm tra. Có lần sandbox không truy cập được Maven cache và các lượt compile/test trung gian lỗi: chữ ký generic fragment, assertion transaction-manager mock, text matcher heading demo, callback afterEach trả VitestUtils. Đã sửa đúng nguyên nhân rồi chạy lại; không bỏ test hoặc giảm strictness. Type-check app baseline không được coi xanh.

### Checklist và việc còn lại

Task 5.1 đã đánh dấu sau code + unit/mock/converter; OpenSpec hiện **18/21**. Task **5.2, 5.3, 5.4 giữ mở**, vì còn điều kiện DB roundtrip/transaction thật, demo backend/DB và JWT/gateway/realtime/E2E. Phần code của các task này đã bổ sung, không thay tiêu chí nghiệm thu bằng demo memory. B-P1 checklist chỉ tick các đầu ra code/tài liệu có bằng chứng; B-P1-15/22/23/24/26 giữ phần chưa đủ.

Đã cập nhật DECISIONS D09, CONTRACTS mục 5, hợp đồng nháp mục 7, phase B và proposal/design/spec/tasks. Hướng dẫn thử tại [B1-UI-TEST](../../../docs/implementation-plan/member-b/B1-UI-TEST.md).

Bàn giao kỹ thuật: Mongo replica set/cluster transaction, dữ liệu/tài khoản/môi trường thử và AI stub ở runtime để chạy kiểm chứng thực; không cần A/C phê duyệt để code tiếp. CT-03/allocation, file retention/restore/learner Published reader và D03/B2 vẫn ngoài phạm vi này. Không tự thay compose DB thật để làm test xanh.

---

## Lịch sử các lượt trước

# B1 — Bằng chứng phần triển khai độc lập

## Code adapter/API/UI không cần xác nhận A/C — 23/10/2026 (mới nhất)

Người dùng yêu cầu B tự triển khai, không chờ A/C xác nhận. Đã viết các adapter/runtime endpoint ở tasks 7.1–7.4 và tự rà/bàn giao B1 theo 5.5; không có review A/C thực tế. Sau bàn giao: **17/21 task**, 5.1–5.4 vẫn mở vì thiếu Published/canonical writer và kiểm chứng hạ tầng, không phải approval. MCQ/TF đã reuse QuestionEditor text mode; SA/flashcard dùng text review cùng model hiện hữu, chưa demo toàn luồng. Review C1 còn giữ ở checklist B-P1-26 riêng, không là gate B1.

### Đã code

- roadmap-service: [source adapter](../../../roadmap-service/src/main/java/com/techmap/learning/knowledgecheck/StoredNodeKnowledgeCheckSource.java), [entity mapper](../../../roadmap-service/src/main/java/com/techmap/learning/knowledgecheck/KnowledgeCheckEntityMapper.java), [Mongo adapter](../../../roadmap-service/src/main/java/com/techmap/learning/knowledgecheck/MongoKnowledgeCheckDraftStore.java), [runtime config/AI transport](../../../roadmap-service/src/main/java/com/techmap/learning/knowledgecheck/KnowledgeCheckRuntimeConfig.java), [private controller](../../../roadmap-service/src/main/java/com/techmap/learning/knowledgecheck/KnowledgeCheckController.java) và ErrorCode.KNOWLEDGE_CHECK_FAILED 1031. Actor từ token, creator/owner được core kiểm tra; lỗi trả reason cố định. GET source không gọi luồng getRoadmapById có ghi progress.
- Store dùng một family document riêng giữ snapshot cũ và successor qua conditional findAndReplace, mapper embedded Quiz/Question/Option/FlashcardSet visible=false; không ghi vào learner collections. Converter round-trip và nested ID query mapping đã kiểm tra trong bộ nhớ, không Mongo server. Draft defaults null, không chọn/duyệt yêu cầu B2/C2.
- AI: [internal endpoint](../../../roadmap-ai-service/src/main/java/com/techmap/aiservice/service/knowledgecheck/KnowledgeCheckInternalController.java) tái sử dụng generator/executor, yêu cầu teacher JWT qua security hiện hữu và service-only key; thiếu/sai key không gọi executor. Learning HTTP client truyền snapshot server, auth/key và kiểm tra metadata response; không đọc DB của AI hoặc cho frontend giữ service key.
- Frontend: [node entry](../../../memap-frontend/src/features/learning/knowledge-check/KnowledgeCheckNodeEntry.tsx), [HTTP client](../../../memap-frontend/src/features/learning/knowledge-check/knowledge-check-api.ts) và ContentView mount cho teacher ngoài public preview. Server source lookup gate owner; mở source/latest, không tự sinh. Panel mở lại saved draft, generate/regenerate/save/load/delete qua shared axios/auth refresh. Generate timeout riêng 75s; global 15s giữ nguyên.
- Reuse QuestionEditor: thêm mode text mặc định không đổi full editor. [Choice editor adapter](../../../memap-frontend/src/features/learning/knowledge-check/KnowledgeCheckChoiceEditor.tsx) lazy load editor hiện hữu và [mapper](../../../memap-frontend/src/features/learning/knowledge-check/knowledge-check-question-mapper.ts) chuyển correctAnswer dạng text của legacy về option ID trong draft. Text mode chỉ prompt/options/đáp án/giải thích, không hiện image/code/points chưa lưu trong B1. SA/flashcard giữ text review, không ép vào enum quiz. Tests kiểm cả mapper, reuse mode qua adapter và UI text mode thật với storage module mock.
- Giữ mọi thay đổi có sẵn của người khác, không sửa .env/yaml/compose/AIChatPanel/lockfile hoặc pom gốc; không commit/push/deploy/archive.

### Kiểm chứng lượt này

| Kiểm tra | Lệnh / môi trường | Kết quả |
| --- | --- | --- |
| Roadmap B1 | `./mvnw.cmd -f .b1-isolated-verification.pom.xml -Dtest=KnowledgeCheckDraftServiceTest,KnowledgeCheckRuntimeTest,KnowledgeCheckAiTransportTest test` | PASS: 31 test = 20 core + 8 runtime/MockMvc/converter + 3 HTTP mock, 0 failure/error/skipped |
| AI B1 | `./mvnw.cmd -Dtest=KnowledgeCheckGeneratorTest,KnowledgeCheckInternalControllerTest test` | PASS: 17 test, executor mock, 0 failure/error/skipped |
| Frontend B1 | `npm.cmd test -- --run src/features/learning/knowledge-check --pool forks --poolOptions.forks.singleFork` | PASS: 37 test = 27 panel + 4 node entry + 3 HTTP adapter + 2 choice adapter + 1 text mode |
| TypeScript app | `node ./node_modules/typescript/bin/tsc --noEmit --incremental false -p tsconfig.app.json --pretty false` | FAIL baseline: 82 diagnostics; 0 ở knowledge-check/ContentView; 2 lỗi res.result optional có trước ở QuestionEditor giữ nguyên, chỉ dời dòng |
| ESLint | `node ./node_modules/eslint/bin/eslint.js src/features/learning/knowledge-check src/features/learning/components/QuestionEditor.tsx src/features/roadmap/components/right-panel/content/ContentView.tsx` | PASS, exit 0 |
| TypeScript config | `npm.cmd run type-check:node` | PASS, exit 0 |
| Artifact/docs/source lượt runtime | OpenSpec strict; liên kết/JSON/whitespace và git diff --check | PASS sau cập nhật cuối; descriptor tạm đã xóa. Không coi validator là chứng nhận runtime |

Tổng **85 test PASS được chạy lượt này**. Java 21/Maven Wrapper và Windows-ROOT process-local như các lượt trước; không thay dependency/TLS. MockMvc dùng standalone controller/core, security context giả; chưa kiểm JWT decoder/filter chain hoặc gateway thật. MockRestServiceServer và axios mocks không dùng network/provider thật. MongoTemplate/repository mocks và NoOpDbRefResolver converter không kết nối DB.

Lỗi mới đã sửa: chữ ký MongoTemplate không khớp phiên bản đang dùng, repository final không phù hợp proxy/mock hiện hữu, nested Mockito stubbing và beforeEach trả nhầm value. Có lần target dùng chung gặp lỗi đọc generated gRPC sources/discovery NoClassDefFoundError SourceRef; không bỏ test hoặc giảm compiler. Đã chạy lại bằng descriptor tạm sao từ pom gốc, chỉ thêm build.directory `target/b1-isolated-verification`, giữ nguyên source/dependencies, tự xóa descriptor sau chạy. Chưa khẳng định nguyên nhân output dùng chung đã được chứng minh. Muốn tái lập: tạo descriptor cùng thư mục pom.xml với đúng thay đổi output này rồi chạy lệnh trong bảng; không dùng pom tạm khác thư mục làm đổi basedir.

Log ignored: roadmap `target/b1-runtime-isolated.log` và `target/b1-isolated-verification/surefire-reports`; AI `target/b1-internal-endpoint-unit.log`; frontend `node_modules/.tmp/b1-runtime-component-final.log`, `b1-runtime-typecheck-final.log`. Không chép XML system properties/env vào tài liệu. Baseline Java Phase 0 4 lỗi cũ không sửa hoặc chạy lại; không tuyên bố toàn suite PASS.

### Giới hạn tự rà và bàn giao

- Nguồn runtime chỉ node đã lưu, fingerprint `b1-content-sha256:` là token tương thích B1, không canonical revision/writer. Không flush realtime, không biết editor chưa sync, không phát hiện ABA, chưa có source-read/draft-write nguyên tử. Core so fingerprint/owner trước/sau sinh không chứng minh đóng hết race sau lần đọc cuối.
- Published/version immutable chưa có trong repo; runtime trả SOURCE_UNAVAILABLE cho Published thay vì dùng public scope. Domain/fake test hỗ trợ V1 không chứng minh nguồn Published thật. 5.1 và phần Published của 5.2/5.3 giữ mở.
- Có API/Mongo/UI code nhưng chưa khởi động app hoặc ghi/read DB thật. Chưa chứng minh bean startup, JWT/gateway/browser/DB/E2E thật. Đã reuse QuestionEditor text mode cho MCQ/TF và mapping ID đáp án; SA/flashcard có text review. Không coi task 5.3 hoàn tất vì Published và demo runtime chưa có.
- Private history trong một family bị giới hạn kích thước BSON; chưa có archive/retention/pagination hoặc ETag/idempotency cho mọi retry mạng. Lệnh ghi lỗi giữ document cũ theo semantics Mongo, nhưng chưa test transaction/server/storage thật. Mất response sau commit có thể cần mở latest để đối chiếu; không tự retry lệnh ghi mơ hồ.
- AI transport cần cấu hình `app.knowledge-check.ai-base-url` (gồm context `/ai`) và service-only `app.knowledge-check.internal-api-key` ở hai backend. Mặc định trống trả AI_UNAVAILABLE, không fake content. Chỉ ghi tên biến, không thêm secret/env file; không gọi provider để kiểm cấu hình.
- NOT RUN: DB/provider thật, application/SpringBootTest, JWT/filter/gateway, browser/E2E, seed/migration, full suite, deploy. DB test/tài khoản riêng chưa được chọn, ràng buộc người dùng vẫn giữ; không yêu cầu approval A/C để làm code phần tiếp theo.

Contract API/config chi tiết: [mục 6 hợp đồng B](../../../docs/implementation-plan/member-b/PHASE-00-CONTRACT-DRAFTS.md#6-contract-triển-khai-b1-hiện-tại). Evidence này phản ánh code/test, không có A/C approval hoặc demo runtime giả.

## Lịch sử trước khi viết runtime adapters

## Apply delta qua stub — 23/10/2026 (lượt trước)

Owner B; reviewer A/C chưa review. Người dùng cho phép apply phần đã đủ điều kiện theo D02 và dùng stub cho phần chờ hợp đồng. Đã hoàn thành các task độc lập 6.1–6.3; tiến độ sau bàn giao **12/17**, gồm 9 task trước đó và 3 task delta. 5.1–5.5 vẫn chưa hoàn tất; việc thêm task không thay tiêu chí nghiệm thu B1 thật.

### Code được sửa trong lượt này

- roadmap-service: model/core/test trong `com.techmap.learning.knowledgecheck`. SourceSnapshot thử thêm roadmapOwnerId từ boundary, so owner/ref trước và sau sinh; không chỉ tin teacher role. Regenerate nhận draft cũ và nguồn hiện tại cùng roadmap/node/kind/version, tạo ID mới; store port insert/update/delete dùng CAS và replace nguyên tử giữ snapshot cũ SUPERSEDED/replacedBy. In-memory implementation chỉ trong test. Model projection tách QuizPart/FlashcardPart, cùng generation/source, requiredDefault null; cho lưu draft rỗng. Không sửa Quiz/FlashcardSet entities hoặc Mongo schema.
- memap-frontend: ba file knowledge-check hiện có. Client thử thêm regenerate, UI nhóm quiz/thẻ và xác nhận dirty trước tạo lại; chỉ đổi sang draft ID mới sau response hợp lệ. Lỗi giữ ID/nội dung/dirty cũ; lưu/tải draft rỗng. Chưa mount vào node/route, chưa thêm endpoint/client axios hoặc backend/provider thật, chưa reuse editor quiz/flashcard trong runtime.
- docs submodule và OpenSpec root: cập nhật design/proposal/spec/tasks, phase cá nhân, hợp đồng nháp/chỉ mục và evidence. Không sửa file môi trường, AIChatPanel, lockfile hoặc thay đổi có sẵn của người khác.

### Kiểm tra lượt apply này

| Kiểm tra | Lệnh / môi trường | Kết quả |
| --- | --- | --- |
| Core unit | roadmap-service: `./mvnw.cmd -Dtest=KnowledgeCheckDraftServiceTest test` | PASS: 20 test, 0 failure/error/skipped; 9 case thêm so với 11 cũ |
| Component | memap-frontend: `npm.cmd test -- --run src/features/learning/knowledge-check/KnowledgeCheckDraftPanel.test.tsx --pool forks --poolOptions.forks.singleFork` | PASS: 27 test; 10 case thêm so với 17 cũ |
| TypeScript app | `node ./node_modules/typescript/bin/tsc --noEmit --incremental false -p tsconfig.app.json --pretty false` | FAIL baseline: 82 diagnostics; 0 ở knowledge-check |
| ESLint vùng sửa | `node ./node_modules/eslint/bin/eslint.js src/features/learning/knowledge-check` | PASS, exit 0 |
| TypeScript config | `npm.cmd run type-check:node` | PASS, exit 0 |
| Artifacts/docs/source | OpenSpec strict validation; Markdown local links, JSON examples và whitespace; git diff --check | PASS: 9 Markdown, 4 JSON examples, 6 source/test files không trailing whitespace |

Tổng **47 test được chạy PASS trong lượt này**, gồm 19 case mới. Bộ 15 AI generator test PASS ngày 22/10 không chạy lại vì AI source không thay đổi. Java 21/Maven Wrapper dùng JAVA_HOME cấp máy và Windows-ROOT process-local như lần trước; không giảm kiểm tra TLS hoặc đổi dependency. Log ignored: roadmap-service `target/b1-delta-unit.log`; frontend `node_modules/.tmp/b1-delta-component.log`, `b1-delta-typecheck.log`.

Các case quan trọng: shared teacher không được sinh dù adapter trả nội dung; mất owner trong lúc sinh; nguồn Draft stale phải tạo lại; Published V1 giữ nguồn khi Draft mới đổi; tách ba loại quiz khỏi thẻ và không ép mặc định D02; thay thế giữ record cũ; lỗi AI/lưu giữ bản active; edit hoặc một replacement khác xen vào làm CAS thất bại mà không insert orphan. Kiểm tra concurrent là interleaving có kiểm soát với fake store, không phải load test hoặc transaction DB. Component kiểm tra xác nhận/hủy dirty, ID mới/ID cũ, giữ nội dung sau timeout/store/conflict/source error, draft rỗng và response cũ sau đổi identity.

**NOT RUN:** DB/context/integration/HTTP/E2E/browser, provider thật, toàn bộ suite, build/deploy, seed/migration. Baseline Java Phase 0 cũ không chạy lại và không sửa. Chưa chứng minh source/write nguyên tử thật, source đồng bộ realtime, HTTP ownership, hai entity thật, idempotency/retry mạng hoặc yêu cầu allocation runtime. D02 chỉ thể hiện chưa chọn ở projection, chưa triển khai chọn/duyệt/thực thi B2/C2. CT-01/02/03 và DB/tài khoản thử tiếp tục chờ A/C; không có commit/push/archive hoặc review giả.

## Lịch sử evidence trước lượt apply delta

Ngày: 22/10/2026. Owner B; reviewer dự kiến A, C review quyền. Change: add-node-knowledge-check-draft. Trạng thái: **triển khai một phần, chưa đủ điều kiện hoàn tất B1**. Không có xác nhận review, commit/PR, archive hoặc deploy.

**Cập nhật tài liệu 23/10/2026:** người dùng đã xác nhận D02 và lựa chọn B1, xem [DECISIONS](../../../docs/implementation-plan/DECISIONS.md) và design/spec/tasks đã cập nhật. Evidence 43 test bên dưới là kết quả code ngày 22/10, không chứng minh delta mới đã triển khai: owner roadmap thật, nguồn Published thật, mapping quiz/FlashcardSet, replacement và schema D02 chưa được bổ sung/kiểm thử. CT-01/CT-02/CT-03 còn chờ A/C review; D03 còn OPEN; DB/tài khoản thử chưa xác nhận. Không chạy lại test ứng dụng hoặc sửa code trong lần sửa tài liệu này. Giữ nguyên checkbox 9/14, không tick task triển khai mới.

Kiểm chứng lần sửa tài liệu 23/10: PASS `openspec.cmd validate add-node-knowledge-check-draft --strict --no-interactive`; CLI apply instructions chỉ đọc tiến độ 9 complete/5 remaining, không triển khai. PASS liên kết local/whitespace ở 9 file Markdown và parse 4 mẫu JSON trong hợp đồng nháp; PASS `git diff --check` cho các đường dẫn được sửa. Unit/integration/E2E ứng dụng lần này: NOT RUN vì chỉ sửa tài liệu. Repo tác động: docs submodule và artifacts/evidence OpenSpec ở repo tổng; không code, DB, commit/push, sync main specs hoặc archive.

## Phạm vi đã làm

- [AI generator](../../../roadmap-ai-service/src/main/java/com/techmap/aiservice/service/knowledgecheck/KnowledgeCheckGenerator.java), [DTO nội bộ](../../../roadmap-ai-service/src/main/java/com/techmap/aiservice/service/knowledgecheck/KnowledgeCheckContent.java), [validator](../../../roadmap-ai-service/src/main/java/com/techmap/aiservice/service/knowledgecheck/KnowledgeCheckValidator.java): đủ bốn loại, nội dung nguồn/độ khó, kiểm tra options/đáp án/giải thích/type coverage, lỗi parse/provider/timeout an toàn. Metadata nguồn lấy từ input server, không từ AI.
- AIChatExecutorImpl bỏ raw JSON/provider parse text khỏi debug/warn; giữ nguyên cơ chế retry. Không sửa application.yaml/.env đang có thay đổi của người khác.
- [Draft service](../../../roadmap-service/src/main/java/com/techmap/learning/knowledgecheck/KnowledgeCheckDraftService.java) và [model](../../../roadmap-service/src/main/java/com/techmap/learning/knowledgecheck/KnowledgeCheckDraft.java): teacher/owner gate, nguồn rỗng/sai/đổi/mất quyền, validation khi tạo/sửa, đọc/sửa/xóa/lưu-tải lại qua port, model immutable; bảo toàn reason timeout an toàn từ adapter. Source/Generation/Store được inject, không có Spring bean/HTTP endpoint/Mongo adapter mặc định.
- [UI review](../../../memap-frontend/src/features/learning/knowledge-check/KnowledgeCheckDraftPanel.tsx) và [boundary thử](../../../memap-frontend/src/features/learning/knowledge-check/knowledge-check-draft.ts): chọn loại/độ khó, sửa bốn loại, chọn đáp án, xóa item/draft, lưu/tải lại, dirty/error/loading; từ chối response sai source hoặc draft ID; reset khi source/user context đổi; render text, không raw HTML. Không gọi axios/backend/provider/storage trực tiếp, không localStorage. Host tương lai phải cung cấp contextKey theo identity/adapter đã xác thực.

Chưa nối component vào ContentView/route, chưa tái sử dụng editor quiz/flashcard hiện hữu ở luồng runtime, chưa nối AI service với learning bằng transport thật. Component native fields là nền review qua adapter, không phải UI nghiệp vụ đã ghép xong. In-memory store/client và nguồn giả chỉ trong test. Không thêm fixture vào public hoặc cho learner xem dữ liệu thử.

## Kiểm tra đã chạy

Môi trường: Windows, Java 21.0.12.1, Maven Wrapper 3.9.11, Node 22.16.0/npm 10.9.2, dependency hiện có. Tiến trình Maven dùng JAVA_HOME cấp máy; Windows-ROOT/TrustStore NONE chỉ trong tiến trình để dùng CA Windows, vẫn xác thực TLS. Không sửa pom/dependency/truststore persistent.

| Kiểm tra | Thư mục / lệnh | Kết quả |
| --- | --- | --- |
| OpenSpec | root: `openspec.cmd validate add-node-knowledge-check-draft --strict --no-interactive` | PASS |
| AI unit | roadmap-ai-service: `./mvnw.cmd -Dtest=KnowledgeCheckGeneratorTest test` | PASS: 15 test, 0 failure/error/skipped, executor Mockito |
| Draft unit | roadmap-service: `./mvnw.cmd -Dtest=KnowledgeCheckDraftServiceTest test` | PASS: 11 test, 0 failure/error/skipped, fake ports/store |
| Component | memap-frontend: `npm.cmd test -- --run src/features/learning/knowledge-check/KnowledgeCheckDraftPanel.test.tsx --pool forks --poolOptions.forks.singleFork` | PASS: 17 test bằng adapter giả/jsdom |
| TypeScript app | memap-frontend: `node ./node_modules/typescript/bin/tsc --noEmit --incremental false -p tsconfig.app.json --pretty false` | FAIL baseline: 82 chẩn đoán; 0 ở đường dẫn knowledge-check mới |
| TypeScript config | memap-frontend: `npm.cmd run type-check:node` | PASS |
| ESLint file mới | memap-frontend: `node ./node_modules/eslint/bin/eslint.js src/features/learning/knowledge-check` | PASS, 0 lỗi/cảnh báo |
| Diff/links/whitespace | Các repo liên quan và tài liệu change | PASS: git diff --check; liên kết local ở 6 file Markdown; whitespace ở 10 file source/test mới. Không có JSON fenced block cần parse. |

Tổng mới **43 test PASS**, không bao gồm bộ baseline Phase 0 cũ. Lần đầu AI Maven gặp lỗi đọc generated gRPC sources; không sửa proto/pom hoặc xóa source, chạy lại cùng lệnh thành công. Không khẳng định nguyên nhân lỗi tạm thời đã được chứng minh. Sau bổ sung bảo toàn timeout/draft ID, unit learning và component được chạy lại đạt số lượng trên.

Log chỉ ở output ignored trên máy: AI `target/b1-knowledge-check-unit-retry.log` và surefire-reports; roadmap `target/b1-draft-unit.log` và surefire-reports; frontend `node_modules/.tmp/b1-draft-component.log`, `b1-typecheck-app-final.log`. Không chia sẻ toàn XML system properties/env. Bản tóm tắt này là artifact để review.

## Các case đáng chú ý đã kiểm chứng qua fake/mock

- Bốn loại hợp lệ; thiếu nguồn/revision hoặc nguồn rỗng không gọi generator.
- Missing/unrequested type, answer sai option, nhiều option đúng, duplicate IDs, thiếu giải thích không lưu nội dung hợp lệ.
- Teacher khác/learner không đọc/sửa/xóa draft qua service boundary; mất quyền/nguồn đổi sau sinh ngăn lưu. Đây không phải HTTP permission test.
- Lỗi lưu không đổi snapshot đã lưu, UI giữ dirty và cho retry. Lỗi/reload/delete không làm mất bản đang hiển thị trước khi thao tác thành công.
- Context/source đổi khi request cũ đang chạy không nhận kết quả cũ vào màn mới. Response save sai draft ID bị từ chối.
- Provider message riêng không đưa ra UI; markup AI chỉ là text. Chưa có browser audit contrast/focus/responsive.

## Baseline và giới hạn

- Giữ nguyên 82 lỗi TypeScript app; không giảm strictness hoặc sửa feature ngoài phạm vi. Baseline Java Phase 0 cũ 18 test/4 lỗi đã được ghi tại docs; không chạy lại hoặc sửa các test đó trong change này vì lớp liên quan không bị thay đổi.
- NOT RUN: toàn suite Java/frontend, SpringBootTest, HTTP integration, E2E/browser, provider thật, migration/seed, build/deploy và kết nối DB. Không xác nhận môi trường DB hiện tại là test.
- Không sửa writer realtime, global routes, existing quiz/flashcard schema, enum quiz hoặc business decisions. Không dùng grade/mandatory/approval default để bỏ chặn D02/D03.
- Các interface/type hiện tại là boundary thử, **không** là DTO/API đã được nhóm duyệt. Không có nguồn A thật hoặc persistence thật, nên chưa có thao tác lưu draft vào hệ thống đang dùng.

## Việc bàn giao và các task còn chờ

- 5.1: A xác nhận CT-01; viết adapter nguồn/quyền/revision và transport AI thực, bao gồm tính nguyên tử của recheck/write.
- 5.2: D02 đã được chủ dự án xác nhận 23/10; A/C còn review CT-02/mapping yêu cầu với C. Hoàn thiện schema/repository/API thật, nhóm quiz/thẻ, replacement nhất quán và kiểm tra DB riêng. D03 vẫn OPEN cho B2.
- 5.3: ghép entry point node, tái sử dụng quiz/flashcard editor và adapter API thật; không thay component test bằng tuyên bố đã demo teacher runtime.
- 5.4: C xác nhận DB/tài khoản thử trước HTTP negative tests/E2E và nguồn A1/A2 thật.
- 5.5: review thực tế A/C và đầu vào C1 để B review. Chưa gửi thông điệp thay người dùng hoặc tự xác nhận approval.

Theo dõi trạng thái chi tiết trong tasks.md: 9/14 task hoàn tất, 5 task tích hợp/review còn chờ. Checklist phase cá nhân B chỉ đánh dấu B-P1-01, 07, 08, 09, 10, 21; các task mới làm phần core/UI thử giữ unchecked kèm ghi chú. Main specs chưa sync, change chưa archive.

## Sửa Generate 503 do realm role — 26/10/2026

Owner B, reviewer A/C chưa review. Runtime log AI có Access Denied; cấu hình URL/key đã kiểm tra chỉ trạng thái có/khớp, không ghi giá trị. Converter cũ giữ TEACHER trong khi hasRole yêu cầu ROLE_TEACHER; handler RuntimeException biến denial thành 500, roadmap transport chuyển thành 503. Sửa converter chuẩn hóa role/case/prefix, bỏ role sai kiểu/thiếu claim, khử trùng; giữ teacher guard và service key. Thêm handler 403/code4001 và mapping upstream401/403 thành FORBIDDEN ở roadmap.

PASS JDK21, Maven wrapper, build output tách trong target/knowledge-check-auth bằng POM tạm (đã xóa, không sửa pom gốc):
- AI: -Dtest=KnowledgeCheckAuthorizationTest,KnowledgeCheckGeneratorTest,KnowledgeCheckInternalControllerTest,NodeChat*Test test: 36 tests, 0 failures/errors/skipped. Method-security proxy + converter production + MockMvc kiểm tra TEACHER/teacher/ROLE_TEACHER, student/realm malformed, teacher sai key; executor mock. Có cảnh báo thiếu Bean Validation provider đã có trước, không làm test fail.
- Roadmap: -Dtest=KnowledgeCheckAiTransportTest,KnowledgeCheckRuntimeTest test: 12 tests, 0 failures/errors/skipped. HTTP mock kiểm tra upstream401/403, source/token/key/runtime ownership. Log mỗi service target/knowledge-check-auth.log; XML trong target/knowledge-check-auth/surefire-reports.
- Tổng 48 PASS; không gọi provider thật, DB, integration/gateway/E2E hoặc rebuild/restart. Không commit/push. Không có test failure mới; không chạy lại frontend vì không sửa frontend, baseline TS82 giữ kết quả cũ.

Task9.1 hoàn tất; B1 thành19/22. Task5.2–5.4 vẫn OPEN vì DB/runtime/E2E chưa kiểm chứng. Người dùng cần rebuild roadmap-ai-service và roadmap-service theo compose hiện dùng rồi thử lại trên ứng dụng thật; unit pass không chứng nhận provider/DB runtime.
