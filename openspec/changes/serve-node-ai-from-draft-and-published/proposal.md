# Proposal

> **Trạng thái: chưa triển khai.** B đã chốt ngày 2026-11-28: phương án A, gồm knowledge check, bản nháp câu hỏi stale theo node, và sửa F5 trong change này. Kế hoạch thực hiện cho Codex ở [CODEX_PLAN.md](CODEX_PLAN.md).

Task nhóm: B1 (F03), hỗ trợ node learning (F02); liên quan CT-01 và CT-02.
Owner và người thực hiện: B (B xác nhận sửa toàn bộ lỗi hiện tại). Reviewer: A (nguồn Draft/Published), C (quyền đọc/sửa). Chưa có review.
Repo bị tác động: `roadmap-service`, `memap-frontend`, `docs`, repo tổng (artifacts). `roadmap-ai-service` không đổi code theo phương án A.

## Why

Editor chỉ lưu vào `RoadmapDraft` và Publish chỉ ghi `RoadmapPublishedCurrent`, nhưng node chat, tóm tắt node, đoạn trích node lân cận và knowledge check vẫn đọc collection `RoadMap` mà luồng giao diện hiện hành không còn cập nhật. Người dùng nhận câu trả lời theo bài cũ, node mới thêm không dùng được, và không thao tác nào của họ sửa được.

Bằng chứng (chi tiết ở [SURVEY.md](SURVEY.md)): tên node cũ đã **quan sát** trên stack local ngày 28/11/2026; nội dung cũ, node mới 404, đoạn trích cũ và nguồn knowledge check cũ được xác nhận bằng **test mock**; ảnh hưởng tới nội dung câu trả lời của model và thông báo lỗi trên UI là **suy ra**, chưa thử trên stack.

## What Changes

- Sửa trước (F5): các đường đọc version/Published không còn trả bản chụp knowledge check chỉ dành cho owner, và reader bản chụp không đọc version của roadmap.
- **BREAKING** (hành vi): `chat-source` chọn nguồn theo quyền của người gọi, khớp màn xem hiện tại: owner/`EDIT` đọc Draft; người chỉ đọc (`VIEW`, `PUBLIC`) đọc Published hiện hành. Không rơi chéo giữa hai nguồn và không dùng `RoadMap` khi nguồn đúng đã tồn tại.
- **BREAKING** (hành vi): người chỉ đọc trên roadmap chưa có Published nhận 404 thay vì nội dung từ `RoadMap`.
- Tên roadmap, tên node, quan hệ trước/sau và đoạn trích lân cận lấy từ cùng một nguồn với bài đang hỏi.
- `revision` của `chat-source` nhận diện loại nguồn và nội dung node, nên sửa node khác hoặc kéo thả không còn làm mất ngữ cảnh hội thoại hay gây 409.
- Knowledge check nguồn `DRAFT` (sinh, lưu, duyệt, xuất bản nguồn D09) đọc Draft; màn Learning materials liệt kê node theo Draft. Phụ thuộc Q2/Q3.
- **BREAKING** (dữ liệu): knowledge check draft riêng tạo trước change có revision cũ nên bị coi là nguồn đã đổi, cần tạo lại. Bản đã xuất bản (publication) giữ nguyên.

### Hiện trạng: tái sử dụng, sửa, bổ sung

- Tái sử dụng: `RoadmapVersionService.getCurrent` (Published), `RoadmapDraft`, `NodeSourceProjection` (làm sạch HTML), quy tắc quyền hiện có, `ensureNodePersisted`, `loadRoadmapView`.
- Cần sửa: `RoadmapNodeChatSourceController`, `StoredNodeKnowledgeCheckSource`, `KnowledgeCheckSourceTransactions`, `LearningMaterialsPage`.
- Cần bổ sung: một thành phần chọn nguồn node dùng chung trong `roadmap-service` và test theo vai/nguồn.

### Ngoài phạm vi

- Đồng bộ embedding và `/internal/embedding-sources` (thuộc `automate-node-embedding-sync` đang tạm dừng, cờ tắt); change này chỉ ghi khuyến nghị tại Q5.
- Chat theo lớp/allocation cho học sinh không có quyền trên roadmap (Q4).
- Đồng bộ ngược nội dung vào `RoadMap`, bỏ field hoặc migration dữ liệu.
- Các consumer ngoài AI còn đọc `RoadMap.nodes` (bình luận node, quiz theo node, tiến độ tự học, preview danh mục) và nghi vấn trùng collection `RoadmapPublishedVersion`: ghi ở `SURVEY.md` mục 3.
- Thay đổi `authoring-context`; đổi prompt, model, credit hoặc hạn mức.

## Capabilities

### New Capabilities

- `node-ai-content-source`: nội dung node nào được đưa cho tính năng AI theo quyền của người gọi và trạng thái Draft/Published, cùng cách phát hiện nguồn đã đổi.

### Modified Capabilities

Không có. `openspec/specs/` chưa có capability về node chat hay knowledge check. Delta của change này thay yêu cầu nguồn CURRENT trong `fix-node-chat-source-and-conversational-rag` (chưa archive) cho `chat-source`; `roadmap-versioned-publishing` giữ nguyên.

## Impact

- API: `GET /road-map/api/roadmap/{roadmapId}/nodes/{nodeId}/chat-source` giữ path, request và tên trường; đổi nguồn và định dạng chuỗi `revision`. API knowledge check giữ path/schema; đổi định dạng `source.revision` của nguồn `DRAFT`. Cập nhật CT-01, CT-02 và `NODE_CHAT_RAG.md`.
- Dữ liệu: không migration, không xóa. Memory hội thoại cũ không dùng cho revision mới (như cơ chế hiện có).
- Phụ thuộc: code chưa commit của `secure-ai-service-access` và `add-ai-credit-metering` trong cùng working tree phải được giữ; kế thừa `fix-node-chat-source-and-conversational-rag`, `improve-node-chat-answer-quality`, `add-node-knowledge-check-draft`.
- Quyết định: D09 CONFIRMED (xuất bản nguồn thủ công) giữ nguyên. D08, D14, D15 còn OPEN, không bị change này chốt; việc map roadmap cũ chưa có Published thuộc D15.
