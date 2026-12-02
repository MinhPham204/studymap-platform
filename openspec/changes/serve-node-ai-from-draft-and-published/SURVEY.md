# Khảo sát: nguồn nội dung node cho tính năng AI — 28/11/2026

Người khảo sát: Claude theo yêu cầu của B. Chỉ đọc code và chạy test mock; không sửa code dự án, không gọi stack, DB hay provider. A và C chưa review.

Mã tại thời điểm khảo sát (nhánh `b/ai-credit-metering`, **working tree có thay đổi chưa commit**): repo tổng `2f7f046`, `roadmap-service` `66591d8`, `roadmap-ai-service` `57584c4`, `memap-frontend` `a39f5b8`; `hocuspocus-server` `main` `b957d5c`. `RoadmapNodeAuthoringContextController` là file chưa tracked.

## Mức bằng chứng

| Nhãn | Nghĩa |
| --- | --- |
| **QS** | Quan sát trên stack local (`../secure-ai-service-access/LOCAL-5.2-REPORT.md`) |
| **TEST** | Test mock chạy ngày 28/11/2026, không DB/Redis thật |
| **ĐỌC** | Kết luận từ đọc code, chưa chạy |
| **SUY** | Suy ra tiếp từ ĐỌC, cần kiểm trước khi coi là lỗi |

## Kiểm chứng đã chạy

Sao chép `pom.xml`, wrapper và `src/` của `roadmap-service` sang thư mục tạm ngoài repo, thêm [test thăm dò](evidence/NodeSourceStalenessProbeTest.java.txt), chạy `./mvnw -o -B -Dtest=... test`:

| Lớp test | Số ca | Kết quả |
| --- | --- | --- |
| `NodeSourceStalenessProbeTest` (thăm dò, không commit vào service) | 1 | PASS |
| `NodeChatSourceTest` | 7 | PASS |
| `NodeAuthoringContextTest` | 12 | PASS |
| `RoadmapDraftCheckpointTest` | 4 | PASS |
| `KnowledgeCheckSourceVersionTest` | 10 | PASS |
| `RoadmapRealtimeOutboxTest` | 2 | PASS |
| `RoadMapRevisionWriterOutboxTest` | 2 | PASS |
| `EmbeddingSourceControllerTest` | 4 | PASS |

Test thăm dò đưa một sự kiện `DRAFT_CHECKPOINT` (đổi tên, đổi nội dung, thêm node) qua `RoadmapStreamProcessor` thật với `MongoTemplate`/repository mock, rồi khẳng định:

- chỉ Draft đổi; không có `updateFirst`/`findAndModify` trên `RoadMap`, không `save`, không có tương tác với `EmbeddingSourceOutbox`;
- `chat-source` trả tên node, nội dung, tên và đoạn trích node lân cận **cũ**; node mới thêm bị `CHAT_SOURCE_NOT_FOUND`;
- `/internal/embedding-sources` trả nội dung **cũ**, không có node mới;
- nguồn knowledge check có hash của nội dung **cũ**; node mới không tìm thấy;
- đối chứng: `authoring-context` thấy node mới.

Test mock chứng minh luồng code, không chứng minh trạng thái dữ liệu thật. Trên stack mới **quan sát với tên node** (QS); nội dung bài, tóm tắt, knowledge check **chưa thử trên stack**.

## 1. Đường ghi vào collection `RoadMap`

### 1.1 Có thể thay đổi `nodes`

| # | Đường ghi | Khi nào | Người gọi hiện tại | Bằng chứng |
| --- | --- | --- | --- | --- |
| W1 | `RoadmapService.create` → `save` (insert) | Tạo roadmap thủ công; request không có `nodes`, Published và Draft khởi tạo rỗng | frontend tạo roadmap | ĐỌC |
| W2 | `RoadmapService.createFromAiGenerated` → `save` (insert), `POST /api/roadmap/ai-generated` | Tạo từ kết quả AI, **có** nội dung node; không tạo Draft/Published | `roadmap.service.ts` | ĐỌC |
| W3 | `RoadmapDuplicationService.duplicate` → `save` (insert), `deleteById` khi lỗi | Nhân bản: chép node từ Draft hoặc Published nguồn, đồng thời tạo Draft | UI nhân bản | ĐỌC |
| W4 | `updateANodeOfRoadmap`, `PATCH /api/roadmap/node/{roadmapId}` | Sửa/thêm một node | **không thấy** frontend người dùng hay admin gọi; API vẫn mở cho owner/`EDIT` | ĐỌC |
| W5 | `updateAEdgeOfRoadmap` (`PATCH /edge/{id}`), `updateInfomationOfRoadmap` (`PATCH /info/{id}`) | Sửa cạnh; tên/mô tả (không đổi `nodes`) | không thấy frontend gọi | ĐỌC |
| W6 | `deleteANodeOfRoadmap`, `deleteAEdgeOfRoadmap` | Xóa node/cạnh | không có controller hay caller trong `roadmap-service` | ĐỌC |
| W7 | `RoadmapDocumentSyncService.applySnapshot` (`$set nodes, edges, name, description`) | Sự kiện Redis `DOCUMENT_UPDATED` | `hocuspocus-server` hiện **chỉ** phát `DRAFT_CHECKPOINT` (đổi ở commit `4a164f5`, 29/10/2026); chỉ còn message cũ tồn đọng, producer ngoài repo hoặc container Hocuspocus build cũ (ngày 06/11/2026 stack local còn phát `DOCUMENT_UPDATED`, xem `../add-node-knowledge-check-draft/tasks.md`) | ĐỌC + test sẵn có |
| W8 | Script dev `scripts/seed-*` | Seed dữ liệu demo local | chạy tay | ĐỌC (chỉ rà tên file, chưa đọc từng script) |

### 1.2 Ghi cả document hoặc field khác, không đổi nội dung node

`save` giữ nguyên `nodes` đã đọc nhưng tăng `sourceRevision`: đổi scope, ảnh, soft-delete, 7 chỗ trong `RoadMapAccessPermissionService`, import Excel quyền, `ProfileSyncService`. Update một phần: `KnowledgeCheckSourceTransactions` (`knowledgeCheckFence`), `ScopeMigrationConfig` (`scope`).

### 1.3 Không ghi `RoadMap`

| Đường | Ghi vào | Bằng chứng |
| --- | --- | --- |
| Editor → `DRAFT_CHECKPOINT` → `applyDraftSnapshot` | `RoadmapDraft`, `RoadmapDraftCheckpoint` | ĐỌC + TEST |
| `RoadmapVersionService.publishCurrent` | `RoadmapPublishedCurrent`, publish event, `basePublishEventId` của Draft. Lớp này không tham chiếu `RoadMapRepository`/`RoadMap.class` | ĐỌC |
| `replaceCurrentActivity` (patch hoạt động Published) | `RoadmapPublishedCurrent` | ĐỌC |

**Kết luận:** trong luồng giao diện hiện hành, `RoadMap.nodes` chỉ được điền lúc tạo (AI, nhân bản) rồi đứng yên. Roadmap tạo thủ công có `RoadMap.nodes` rỗng và **không bao giờ** nhận node thêm trong editor (ĐỌC). Dữ liệu cũ trước 29/10/2026 có thể còn nội dung cũ.

## 2. Ảnh hưởng tới tính năng AI

| Tính năng | Đọc gì hiện nay | Hậu quả sau khi soạn trong editor | Bằng chứng |
| --- | --- | --- | --- |
| Node chat | `chat-source` → `RoadMap` | Trả lời theo nội dung/tên cũ; node mới 404 (`NODE_CHAT_SOURCE_NOT_FOUND`). Publish không sửa được. Người học thấy bài Published nhưng chat dùng nguồn khác | tên cũ: QS + TEST; nội dung cũ, 404: TEST; câu trả lời của model: SUY |
| Tóm tắt node (API; không thấy frontend gọi) | cùng `chat-source` | Tóm tắt bài cũ hoặc 404; node rỗng trong `RoadMap` trả "không có nội dung" | ĐỌC |
| Đoạn trích node lân cận | cạnh và node của `RoadMap` | Tên/đoạn trích/quan hệ trước-sau cũ | TEST |
| Đồng bộ embedding | `/internal/embedding-sources` → `RoadMap`; outbox chỉ phát ở `save` và `applySnapshot` | Editor và Publish không tạo tác vụ; snapshot cũ. Hiện cờ tắt, change tạm dừng 8/20 nên chưa gây hậu quả runtime. Task 2.2 của change đó tích hợp vào đường `applySnapshot` nay không còn producer | TEST + ĐỌC |
| Knowledge check — nguồn "DRAFT" | `StoredNodeKnowledgeCheckSource` → `RoadMap` | Node mới: not found. Node đã sửa: server trả hash nội dung cũ, `ensureNodePersisted` so với HTML editor nên báo "chưa lưu" mãi (`SOURCE_CHANGED`). Node chưa sửa vẫn chạy | hash cũ: TEST; thông báo trên UI: SUY |
| Knowledge check — xuất bản nguồn (D09) | chép `nodes/edges` từ `RoadMap` | Snapshot "toàn bộ roadmap đã lưu" thực ra là bản cũ hoặc rỗng | ĐỌC |
| Màn Learning materials | danh sách node từ `getRoadmapById` → `RoadMap` | Dropdown chọn bài thiếu node mới, tên cũ | ĐỌC |
| `authoring-context` (sinh nội dung node) | Draft, thiếu thì `RoadMap` | Đúng với node trong Draft; node đã xóa khỏi Draft vẫn lấy được từ `RoadMap` | QS + TEST |

### Quyền hiện tại liên quan

- `chat-source`: owner, `VIEW`, `EDIT` hoặc `PUBLIC`. Cùng quy tắc `CheckRoadmapAccess` của `GET /published`.
- Màn xem (`loadRoadmapView`): owner/`EDIT` thấy Draft; người còn lại thấy Published, không rơi về Draft. Xem theo lớp thấy Published qua API allocation. `published-preview` là chỉ đọc, không mở chat.
- Học sinh chỉ có quyền qua lớp/allocation (không có entry trên roadmap): code lớp không cấp entry đọc roadmap khi giao, nên `chat-source` có thể trả 403 (SUY, chưa thử).

## 3. Ngoài phạm vi change này — việc cần theo dõi (B là người sửa lỗi hiện tại; A/C review)

Đã kiểm bằng test mock cùng ngày; bằng chứng, giới hạn và đề xuất xử lý ở [CONSUMERS-F1-F5.md](CONSUMERS-F1-F5.md).

| # | Vấn đề | Kết luận |
| --- | --- | --- |
| F1 | Bình luận node kiểm node trong `RoadMap` | Xác nhận |
| F2 | Quiz gắn node kiểm node trong `RoadMap` | Xác nhận một phần: tạo quiz cho lớp lỗi; editor và learner đọc theo `roadmapId` không ảnh hưởng |
| F3 | Tiến độ tự học theo node của `RoadMap` | Bác bỏ lỗi ghi ở đường UI; hiển thị lại trạng thái sai (đọc code) |
| F4 | Preview danh mục "bản làm việc" đọc `RoadMap` | Xác nhận |
| F5 | Snapshot knowledge check và version của A chung collection `RoadmapPublishedVersion` | Xác nhận: reader của A trả snapshot cho người xem và khách; **chặn task 2.3** |
