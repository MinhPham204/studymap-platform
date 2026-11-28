# Design

## Context

Xem `proposal.md` (Why) và [SURVEY.md](SURVEY.md) (đường ghi, consumer, mức bằng chứng). Ba kho cùng `roadmapId`: `RoadMap` (quyền, owner, scope và graph không còn được editor cập nhật), `RoadmapDraft` (editor), `RoadmapPublishedCurrent` (người học). `openspec/specs/roadmap-versioned-publishing` đã yêu cầu tách Draft khỏi nội dung người học nhận. Màn xem chọn Draft cho owner/`EDIT`, Published cho người còn lại. Hợp đồng liên quan: CT-01, mục 7 và CT-02 trong `docs/codex/CONTRACTS.md`; `docs/codex/NODE_CHAT_RAG.md`.

## Goals / Non-Goals

**Goals:** AI dùng đúng nội dung người dùng đang thấy; quyền quyết định ở `roadmap-service`; không đổi request của client; không migration.

**Non-Goals:** thay writer của A, ghi lại `RoadMap`, embedding, quyền theo lớp, sửa consumer ngoài AI.

## Phương án nguồn nào cho ai (B chọn — Q1)

Mọi phương án giữ quyền: đọc = owner, `VIEW`, `EDIT`, `PUBLIC`; sửa = owner, `EDIT`; knowledge check = owner là giáo viên; role `TEACHER` không cấp quyền. Đưa Draft cho mọi người đọc bị loại vì lộ nội dung chưa Publish.

| | **A — theo quyền, khớp màn hình (đề xuất)** | B — chat luôn Published | C — client khai báo màn đang xem | D — chép ngược vào `RoadMap` |
| --- | --- | --- | --- | --- |
| Chat/tóm tắt: owner, `EDIT` | Draft | Published | theo `view`; `DRAFT` cần quyền sửa | tùy chép từ đâu |
| Chat/tóm tắt: `VIEW`, `PUBLIC` | Published | Published | Published | tùy chép từ đâu |
| Học sinh chỉ có allocation | như hiện tại (Q4) | như hiện tại | `allocationId` → Published, cần C | như hiện tại |
| Sinh nội dung node (`authoring-context`) | Draft (không đổi) | Draft | Draft | không đổi |
| Knowledge check "DRAFT" | Draft | Draft | Draft | tùy chép từ đâu |
| Embedding (khi làm tiếp) | Published (Q5) | Published | Published | `RoadMap` |
| Đổi API/UI | không đổi request; UI chỉ sửa danh sách node | không đổi request | thêm tham số ở API, AI service, frontend; đổi CT-01/03 | không |
| Ưu | Trả lời đúng bài đang thấy cho cả hai vai; sửa nhỏ nhất đạt điều đó | Một quy tắc; trùng nguồn embedding | Chính xác cả khi owner xem bản lớp | Consumer cũ (kể cả F1–F4) tự đúng nếu chép Draft |
| Nhược | Owner xem trang lớp (`allocationId`) thấy Published nhưng chat dùng Draft | Owner/`EDIT` thấy Draft mà chat trả lời Published; node chưa Publish 404; roadmap AI/nhân bản chưa Publish không chat được | Phạm vi lớn, phụ thuộc C | Chép Draft: **lộ Draft** cho người học. Chép Published: người soạn vẫn cũ. Cả hai sửa writer của A, đụng CAS `sourceRevision`, cần backfill |

Đề xuất A. Nếu B chọn B: chỉ nhóm task 1 đổi quy tắc chọn nguồn và scenario "Người soạn". Chọn C hoặc D thì phải viết lại design/specs.

## Decisions (theo phương án A)

### 1. Một thành phần chọn nguồn node trong `roadmap-service`

Đầu vào: root `RoadMap` đã tải và user; đầu ra: loại nguồn, tên roadmap, nodes, edges. `RoadMap` vẫn là nơi quyết định quyền, owner, scope, soft-delete.

- Owner/`EDIT`: `RoadmapDraft`. Chưa có document Draft thì tính **chỉ đọc** theo đúng thứ tự khởi tạo của `RoadmapDraftService` (Published hiện hành, không có mới tới `RoadMap`). Không gọi `getOrInitialize` vì hàm này ghi.
- Người chỉ đọc: `RoadmapVersionService.getCurrent`, giống `GET /published` mà màn xem dùng. `ROADMAP_VERSION_NOT_FOUND` được map thành `CHAT_SOURCE_NOT_FOUND` (404/1034) để phía AI giữ nguyên xử lý lỗi.
- Có Draft/Published nhưng thiếu node: 404, không rơi nguồn. Quyền kiểm trước khi đọc Draft/Published.

Không đặt logic chọn nguồn ở AI service: AI không đọc chéo DB và không được tin client về quyền.

### 2. Revision theo loại nguồn và nội dung node

`draft-content:<sha256 HTML thô>` hoặc `published-content:<sha256 HTML thô>`; `plainText` vẫn từ phép chiếu hiện có. Phía AI coi revision là chuỗi mờ (so bằng, làm khóa memory và lọc vector), nên không đổi code.

Không dùng `checkpointSequence`: nó tăng ở mọi lần lưu của cả roadmap (debounce 2–10 giây), sẽ gây 409 và đổi memory liên tục khi cộng tác. Không cần chống ABA vì revision mô tả đúng nội dung được dùng. `NodeSourceProjection` giữ biến thể `current-r<n>` cho `/internal/embedding-sources`; vì chat đổi định dạng, index embedding hiện tại sẽ không khớp và chat dùng nội dung trực tiếp. Retrieval embedding đang tắt nên không đổi hành vi runtime.

### 3. Knowledge check nguồn `DRAFT` (Q2, Q3)

- `StoredNodeKnowledgeCheckSource` đọc node từ Draft qua cùng thành phần chọn nguồn (nhánh owner). Quyền owner giáo viên giữ nguyên.
- Revision: `draft-content:b1-content-sha256:<hash>`; giữ hậu tố mà `ensureNodePersisted` đang đối chiếu, nên frontend không đổi phép kiểm.
- Fence giao dịch: update có điều kiện trên document Draft (`_id`, node đó còn nội dung đúng hash/chuỗi đã đọc) cùng transaction ghi, đồng thời vẫn kiểm owner và soft-delete trên `RoadMap`. Field fence thêm vào `RoadmapDraft` là phụ trợ; consumer checkpoint chỉ `$set` field của nó nên không ghi đè. A review điểm này vì chạm collection của A. Cần test tranh chấp với `applyDraftSnapshot` trên Mongo thử có replica set.
- Chưa có Draft: từ chối ghi với `SOURCE_CHANGED`/yêu cầu mở editor, không tự tạo Draft. Đọc nguồn vẫn theo quy tắc chỉ đọc ở mục 1.
- Snapshot D09: `name`, `description`, `nodes`, `edges` từ Draft; `resources` cấp roadmap giữ lấy từ `RoadMap` như hiện tại. Schema collection không đổi; field `draftRevision` ghi `checkpointSequence` của Draft được chụp (lựa chọn kỹ thuật khi lập kế hoạch, A review).
- Revision cũ `draft-r...` không được chuyển đổi: chúng mô tả nội dung `RoadMap`, gắn lại là suy đoán. Publication insert-only không bị động tới.

### 4. Frontend

`LearningMaterialsPage` lấy danh sách node bằng `loadRoadmapView` (đã có) thay cho `getRoadmapById`. `AIChatPanel` không đổi.

### 5. Reader version của A bỏ qua bản chụp knowledge check (F5)

Hai model dùng chung collection `RoadmapPublishedVersion`. Mọi reader version của A thêm điều kiện `versionNumber` tồn tại; reader bản chụp knowledge check thêm điều kiện `ownerId` tồn tại. Bản chụp lớp legacy (`LegacyClassPublishedSnapshot`) không có `versionNumber` nên đi qua nhánh legacy riêng với quy tắc "đúng một bản". Danh sách reader và bằng chứng ở [CONSUMERS-F1-F5.md](CONSUMERS-F1-F5.md).
- Trước khi coi là đạt: kiểm trên dữ liệu thử rằng version cũ của A đều có `versionNumber`; có bản thiếu thì dừng và hỏi B/A.
- Không chọn lúc này: chuyển bản chụp sang collection riêng (phải ghi dữ liệu, cần phép riêng).

## Tương thích, triển khai và khôi phục

- Không migration/backfill/xóa. Field `sourceRevision` và `RoadMap.nodes` giữ nguyên cho consumer khác.
- Thứ tự: `roadmap-service` rồi `memap-frontend`; frontend cũ vẫn chạy với backend mới, chỉ còn danh sách node cũ.
- Sau triển khai, hội thoại chat bắt đầu memory mới cho mỗi node (khóa gắn revision); lịch sử hiển thị còn nguyên. Draft câu hỏi cũ cần tạo lại.
- Rollback bằng image/mã cũ; field fence thừa trên Draft vô hại. Bản nháp câu hỏi tạo bằng revision mới sẽ stale trên mã cũ.

## Risks / Trade-offs

- Draft chậm hơn editor 2–10 giây: chat ngay sau khi gõ có thể dùng bản vừa trước, node vừa thêm trả 404 tạm thời (giống `authoring-context`).
- Owner xem trang lớp: màn hiển thị Published, chat dùng Draft. Chấp nhận trong A; xử lý ở Q4.
- Người đọc roadmap tạo từ AI/nhân bản chưa Publish mất khả năng gọi `chat-source`; màn xem hiện cũng không tải được Published cho họ (suy từ code).
- F5 đã xác nhận bằng test mock ([CONSUMERS-F1-F5.md](CONSUMERS-F1-F5.md)): reader version của A, gồm `getCurrent` và `/versions/latest`, trả cả snapshot knowledge check chỉ dành cho owner. Chat theo `getCurrent` sẽ nhận cùng lỗi, và snapshot chụp Draft (mục 3) sẽ làm **lộ Draft** cho người xem và khách. Phải sửa F5 trước nhóm 1 và task 2.3 (task 0.2, 0.3).
- `authoring-context` còn rơi về `RoadMap` cho node đã xóa khỏi Draft, khác quy tắc mới; chỉ lộ nhãn cho người sửa. Không đổi trong change này (Q6).

## Open Questions

Đã chốt ngày 2026-11-28 (người dùng B):

- **Q1:** phương án A.
- **Q2:** gồm knowledge check (mục 3–4, nhóm task 2–3) trong change này.
- **Q3:** bản nháp câu hỏi stale khi **node đó** đổi.
- **F5:** sửa trong change này, trước nhóm 1 và task 2.3 (mục 5). Chỉ sửa reader, không chuyển dữ liệu.

Còn mở, không chặn apply:

- **Q4.** Có cần chat/tóm tắt cho học sinh chỉ có quyền qua allocation không? Đề xuất change riêng sau khi kiểm lỗi 403 trên stack và thống nhất CT-03 với C.
- **Q5.** Khi làm tiếp embedding: nguồn là Published (đề xuất; thêm trigger tại Publish, người soạn dùng nội dung trực tiếp) hay cả Draft và Published? Không chặn change này; cần ghi vào `automate-node-embedding-sync` trước khi bật cờ.
- **Q6.** Xử lý SURVEY F1–F4 và fallback của `authoring-context` ở change nào? (F5 đã đưa vào change này.)
- **Chờ review:** A (chọn nguồn, fence trên Draft, hành vi khi chưa có Draft/Published), C (quyền).
