# Kế hoạch thực hiện cho Codex

Change: `serve-node-ai-from-draft-and-published`. Người thực hiện: B (qua Codex). Review: A (nguồn, collection của A), C (quyền). Lập ngày 28/11/2026.

File này chỉ hướng dẫn cách làm. Yêu cầu hành vi nằm ở `specs/`, quyết định kỹ thuật ở `design.md`, checkbox ở `tasks.md`. Mâu thuẫn thì dừng và hỏi B.

## 1. Quyết định đã chốt (B, 28/11/2026)

| # | Quyết định |
| --- | --- |
| Q1 | Phương án A: owner/`EDIT` dùng Draft; `VIEW`/`PUBLIC` dùng Published hiện hành |
| Q2 | Gồm knowledge check |
| Q3 | Bản nháp câu hỏi stale khi **node đó** đổi |
| F5 | Sửa trong change này, **trước** nhóm 1 và task 2.3; không chuyển dữ liệu |

Q4–Q6 còn mở, không làm trong change này.

## 2. Đọc trước

1. `AGENTS.md` ở repo tổng, rồi `roadmap-service/AGENTS.md` và `memap-frontend/AGENTS.md` (nếu có).
2. Trong change: `proposal.md`, `design.md`, `specs/node-ai-content-source/spec.md`, `tasks.md`, `SURVEY.md`, `CONSUMERS-F1-F5.md`, `evidence/*.java.txt`.
3. `docs/codex/CONTRACTS.md` (CT-01, CT-02, mục 7) và `docs/codex/NODE_CHAT_RAG.md`.

## 3. Trạng thái workspace

Ngày 28/11/2026, code của `secure-ai-service-access` đã được commit trên nhánh `b/bugfix-round` (chưa push) ở repo tổng, `roadmap-service` và `roadmap-ai-service`. Làm tiếp trên nhánh đó.

- `memap-frontend` còn ở `b/ai-credit-metering`, chưa có `b/bugfix-round`: trước bước 4 hỏi B muốn làm trên nhánh nào.
- `docs` đang ở `main` với nhiều thay đổi chưa commit, gồm mục CT-01 mới trong `codex/CONTRACTS.md`.
- Các repo còn thay đổi cục bộ không thuộc change này (`.env`, tài liệu, script demo, phần database trong `docker-compose.yml`).

Chạy `git status` ở từng repo trước khi sửa. Không revert, không stash, không đổi nhánh, không `git add .`, không commit/push. Trạng thái có thể đã khác: tin `git status`, không tin mục này.

## 4. Quy tắc bắt buộc

- Không đọc hoặc in `.env*`, không in output `docker compose config`.
- Không ghi dữ liệu thật, không migration, không xóa document, không chạy seed.
- MongoDB tại `localhost:27017` là của stack local đang dùng. Test integration chỉ được dùng database tạm có tên riêng, và chỉ khi B cho phép; không thì ghi NOT RUN và để task mở.
- Không chạy stack, không gọi provider, không tiêu credit nếu B chưa cho phép (task 4.2).
- Không sửa writer của A (`applyDraftSnapshot`, `publishCurrent`), không ghi lại `RoadMap.nodes`, không đổi `authoring-context`, `NodeSourceProjection.revision` của `/internal/embedding-sources`, hay F1–F4.
- Mỗi checkbox chỉ đánh dấu sau khi test của nó đã chạy đạt.

## 5. Thứ tự thực hiện

Lệnh chạy trong đúng thư mục repo, PowerShell, JDK 21.

### Bước 0 — Baseline

```powershell
openspec.cmd instructions apply --change serve-node-ai-from-draft-and-published --json
```

Trước khi sửa, chạy test ở `roadmap-service` và `memap-frontend` để có baseline. Số liệu ngày 28/11 của `roadmap-service`: 930 test, 4 failure, 5 error, 92 skipped; trong đó 6 lỗi có sẵn trên HEAD (`A5VideoGateApiTest` 1, `LegacyCompletionGuardTest` 2, `RoadmapActivityCreationServiceTest` 2, `RoadmapDraftAttachmentTest` 1) và 3 error do MongoDB tắt (`CommunityLegacyMongoIT` 1, `AdminRoadmapOverviewServiceIT` 2). Khi MongoDB đang chạy, hai lớp sau kết nối `localhost:27017` bằng database tạm `community_forum_test_*` và `roadmap_admin_test`. `RoadmapServiceApplicationTests` cần hạ tầng và cấu hình thật: loại ra bằng `-Dtest='!RoadmapServiceApplicationTests' -Dsurefire.failIfNoSpecifiedTests=false`. Frontend có lỗi `type-check` và test lỗi từ trước: đo lại, đừng dựa vào số cũ.

### Bước 1 — F5 (task 0.3). Làm trước tiên

Hai model chung collection `RoadmapPublishedVersion`: `roadmap/entity/RoadmapPublishedVersion` (của A) và `learning/knowledgecheck/RoadmapPublishedSource` (bản chụp chỉ owner).

Thêm điều kiện `versionNumber` tồn tại cho **mọi** reader của A. Tìm lại bằng cách grep `RoadmapPublishedVersion.class`; lúc lập kế hoạch gồm:

| File | Chỗ |
| --- | --- |
| `RoadmapVersionService` | `getCurrent` (nhánh legacy), `getCurrentSummaries` (nhánh legacy), `getLatest`, `getVersion`, kiểm `exists` trong `getLegacyClassFlashcards` |
| `ResourceStudyService` | fallback legacy khi chưa có `RoadmapPublishedCurrent` |
| `RoadmapLegacyDataMigration` | `findAll` và lookup version theo allocation |

Thêm điều kiện `ownerId` tồn tại cho reader bản chụp: `StoredNodeKnowledgeCheckSource.versions` và `version`.

Lưu ý: bản chụp lớp legacy (`LegacyClassPublishedSnapshot`) cũng nằm trong collection này, có `ownerId` và không có `versionNumber`. Sau sửa, nó đi qua nhánh legacy riêng (chỉ nhận khi có đúng một bản) và có thể làm `getLegacyClassFlashcards` trả flashcard ở chỗ trước đây trả rỗng. Viết test cho cả hai. Reader bản chụp knowledge check lọc theo `ownerId` vẫn có thể đọc nhầm bản lớp legacy: kiểm và loại (ví dụ theo `_class`).

Test: chuyển `evidence/PublishedCollectionLeakProbeTest.java.txt` thành test hồi quy trong service, **đảo kỳ vọng**. Test mock không chứng minh query thật; nếu có Mongo thử thì thêm kiểm tra thật.

**Điều kiện dừng:** có version của A thiếu `versionNumber` (trong dữ liệu thử hoặc trong code ghi), hoặc phát hiện nơi còn ghi version theo cách khác.

### Bước 2 — Nguồn node cho chat và tóm tắt (task 1.1–1.3)

1. Tạo thành phần chọn nguồn chỉ đọc trong `com.techmap.roadmap.service` (tên gợi ý `NodeContentSourceResolver`). Vào: `RoadMap` đã tải, userId. Ra: loại nguồn (`DRAFT`/`PUBLISHED`), tên roadmap, nodes, edges.
2. Quyền sửa = owner hoặc entry `EDIT`. Quyền đọc giữ đúng quy tắc hiện có của `chat-source`. Kiểm quyền **trước** khi đọc Draft/Published.
3. Người soạn: `RoadmapDraft` theo `_id = roadmapId`. Chưa có Draft: tính nội dung theo đúng thứ tự của `RoadmapDraftService.seedFromRoadmap` nhưng không ghi. Ưu tiên tách phần tính nội dung thành hàm thuần để cả hai dùng chung, giữ nguyên hành vi seed (code của A). **Không** gọi `getOrInitialize`.
4. Người đọc: `RoadmapVersionService.getCurrent`; map `ROADMAP_VERSION_NOT_FOUND` thành `CHAT_SOURCE_NOT_FOUND`.
5. Có nguồn nhưng thiếu node: 404, không rơi sang nguồn khác.
6. `RoadmapNodeChatSourceController`: bài, tên roadmap, tên node và node lân cận lấy từ cùng nguồn. `revision` = `draft-content:<sha256 HTML thô>` hoặc `published-content:<sha256 HTML thô>`; `plainText` vẫn qua `NodeSourceProjection`. Giữ nguyên path và tên trường response.
7. Cập nhật `NodeChatSourceTest` (constructor sẽ đổi) theo ma trận ở task 1.2. Chuyển `evidence/NodeSourceStalenessProbeTest.java.txt` thành test hồi quy (task 1.3).
8. `roadmap-ai-service` không sửa code. Chạy xác nhận: `NodeChatSourceClientTest`, `NodeChatServiceTest`, `NodeChatRagTest`, `NodeAccessAuthorizationTest`, `AiCreditMeteredTasksTest`.

### Bước 3 — Knowledge check nguồn Draft (task 2.1–2.3)

1. `StoredNodeKnowledgeCheckSource.snapshot`: đọc node từ Draft qua thành phần ở bước 2; giữ điều kiện owner là giáo viên. `revision` = `draft-content:b1-content-sha256:<hash>`. **Giữ hậu tố** `b1-content-sha256:<hash>` vì `ensureNodePersisted` ở frontend đối chiếu nó.
2. `KnowledgeCheckSourceTransactions.write`: bỏ phép phân tích `draft-r<N>`. Trong cùng transaction: vẫn fence owner và soft-delete trên `RoadMap` (không còn điều kiện node/`sourceRevision`), và với nguồn `DRAFT` thêm update có điều kiện trên `RoadmapDraft` (`_id`, node còn đúng nội dung đã đọc). Update không khớp, revision dạng cũ, hoặc chưa có Draft → `SOURCE_CHANGED`; không tạo Draft. Nguồn `PUBLISHED` giữ nguyên.
3. Test tranh chấp với `applyDraftSnapshot` cần Mongo replica set thử (task 2.2).
4. `publish` (D09): `name`, `description`, `nodes`, `edges` từ Draft; `resources` từ `RoadMap`; `draftRevision` = `checkpointSequence` của Draft. Document mới vẫn phải có `ownerId` và không có `versionNumber` (để bước 1 còn hiệu lực). Thêm test: sau khi publish nguồn, người xem không đọc được nó qua đường của A.
5. Bản nháp câu hỏi cũ (`draft-r...`): `regenerate` phải tạo lại được bằng revision mới. Theo code hiện tại, `delete` đòi nguồn còn hiện hành nên bản cũ sẽ không xóa được; viết test ghi nhận, **báo B**, không tự đổi hành vi.

Chạy `KnowledgeCheckSourceVersionTest`, `KnowledgeCheckPublicationTest`, `KnowledgeCheckDraftServiceTest`, `KnowledgeCheckRuntimeTest`.

### Bước 4 — Frontend (task 3.1)

`src/pages/LearningMaterialsPage.tsx`: chỗ gọi `RoadmapService.getRoadmapById(roadmapId)` để lấy danh sách node chuyển sang `loadRoadmapView` (`src/features/roadmap/loadRoadmapView.ts`). Lỗi tải Draft thì hiện lỗi, không rơi về dữ liệu cũ. Không đổi `knowledge-check-sync.ts` trừ khi test chứng minh cần.

```powershell
npm.cmd test -- --run
npm.cmd run type-check
npm.cmd run lint
npm.cmd run build
```

### Bước 5 — Kiểm chứng và tài liệu (task 4.1–4.4)

1. Chạy lại toàn bộ test, so với baseline bước 0.
2. Cập nhật CT-01, CT-02 trong `docs/codex/CONTRACTS.md` (có chỗ đang ghi định dạng `draft-r<N>`) và `docs/codex/NODE_CHAT_RAG.md`. Hai file nằm trong repo `docs` đang có nhiều thay đổi chưa commit: chỉ sửa đoạn liên quan.
3. Task 4.2 chỉ làm khi B cho phép. Ghi chú stack: `roadmap-service` phải chạy với `docker-compose.yml` và `docker-compose.internal-key.yml`; `teacher-test` ngày 28/11 có 0 credit; roadmap thử phải dùng tên có tiền tố `[SMOKE ...]`.
4. Chạy `openspec.cmd validate serve-node-ai-from-draft-and-published --strict --no-interactive`.

## 6. Dừng và hỏi B khi

- Gặp điều kiện dừng ở bước 1.
- Cần đổi writer của A, đổi path/schema API, ghi hoặc chuyển dữ liệu.
- Hành vi trong spec không làm được nếu không nới hoặc thu hẹp.
- Thay đổi chưa commit của change khác xung đột với việc đang làm.

## 7. Bàn giao

```text
Change / task:
Repo + file đã sửa:
Kiểm tra: lệnh → PASS / FAIL / NOT RUN (lỗi mới hay baseline):
Dxx / hợp đồng CT bị ảnh hưởng, người cần review:
Còn mở (F1–F4, Q4–Q6, bản nháp cũ không xóa được):
Bước tiếp theo:
```

## 8. Prompt giao cho Codex

Mở Codex tại thư mục repo tổng, rồi dán:

```text
Mình là B (owner B của StudyMap). Dùng skill openspec-apply-change để triển khai change
serve-node-ai-from-draft-and-published.

Trước khi sửa gì, đọc AGENTS.md và toàn bộ file
openspec/changes/serve-node-ai-from-draft-and-published/CODEX_PLAN.md, rồi các tài liệu
file đó yêu cầu. Làm đúng thứ tự: baseline → F5 (task 0.3) → nhóm 1 → nhóm 2 → nhóm 3 → nhóm 4.
Quyết định đã chốt: phương án A, gồm knowledge check, bản nháp câu hỏi stale theo node,
F5 sửa trong change này và không chuyển dữ liệu.

Ràng buộc: giữ nguyên mọi thay đổi chưa commit có sẵn; không commit, push, đổi nhánh,
stash hay archive; không đọc hoặc in file .env*; không ghi dữ liệu thật hay chạy migration;
không chạy stack, gọi AI provider hoặc tiêu credit (task 4.2) khi mình chưa cho phép.
Chỉ đánh dấu checkbox khi đã chạy kiểm chứng đạt; không chạy được thì ghi NOT RUN.

Trước khi viết code, báo lại ngắn gọn: trạng thái git từng repo, kết quả baseline và các
file bạn định sửa ở bước F5. Sau mỗi bước, báo kết quả test rồi mới sang bước tiếp.
Gặp điều kiện dừng ở mục 6 thì dừng và hỏi mình. Trả lời bằng tiếng Việt.
```
