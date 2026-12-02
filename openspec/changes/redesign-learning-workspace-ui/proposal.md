# Proposal

## Why

Màn học hiện mở node bằng một side panel có thể kéo rộng, trong khi roadmap canvas vẫn phía sau; các vùng bài học, resources, activities, comments và AI được mở theo nhiều lớp/điểm bấm khác nhau. Người học cần một workspace tập trung giữa màn hình, giúp đọc và đổi khu vực trên cùng node mà vẫn giữ nguyên context, quyền và tracking hiện tại.

## What Changes

- Thay drawer trong learning flow bằng modal lớn responsive, header hai tầng và sidebar thu gọn gồm Content, Resources, Activities, Discussion.
- Tách các section khỏi các modal phụ khi phù hợp, hiển thị resources/activities thành danh sách phân nhóm, và giữ nguyên route làm bài hiện tại.
- Giữ viewer PDF/video hiện hữu ở lớp phủ toàn viewport; đóng viewer quay lại Resources trong workspace đang mở.
- Đặt AI Chat trong panel phải của workspace và mascot có nhãn truy cập để mở panel; bảo toàn node context và state hội thoại khi đóng/mở.
- Thiết kế lại AI Assistant theo hướng học tập: panel co giãn, context node/roadmap, welcome state và prompt gợi ý, conversation dễ đọc, composer nhiều dòng, trạng thái lỗi có retry và cuộn thông minh.
- Chỉ hiển thị hành động AI có thể thực thi bằng API hiện có; không giả lập conversation mới, feedback, streaming hay nguồn trích dẫn khi backend chưa cung cấp hợp đồng tương ứng.
- Thêm chuyển động mở/đổi section theo thiết kế, hỗ trợ reduced motion, dialog semantics, focus, Escape và khóa cuộn nền.
- Không đổi API, backend, chính sách access/unlock, progress, completion, quiz/assignment/flashcard, media tracking hay rich text schema.
- Không thêm backend AI, RAG pipeline, AI Credit flow hoặc dữ liệu lịch sử hội thoại mới cho thiết kế này.

## Capabilities

### New Capabilities
- `learning-workspace-navigation`: Hành vi mở và điều hướng workspace học theo node, section, chat và viewer.

### Modified Capabilities
- `roadmap-node-resource-presentation`: Mở danh sách resources từ section của workspace, đồng thời giữ nguyên nội dung/metadata Published và quyền truy cập.

## Impact

- Owner A (roadmap learning UI); reviewer B cho activity/AI paths, C cho class/allocation context. Task group chưa xác định được vì `docs/TEAM_PLANS.md` và `docs/codex/README.md` không có trong checkout. Repos bị tác động: OpenSpec root và submodule `memap-frontend`.
- Reuse `RoadmapViewer`, `ContentView`, `NodeContentStudy`, `ResourceStudyLink`, `ResourceStudyReader`, `TrackedVideoPlayer`, `NodeCommentSection`, `AIChatPanel`, route/query context và React portal hiện có. Không reuse `NodeWorkspaceModal` vì component đó thuộc Edit Draft và mang state/save/Hocuspocus riêng.
- Phụ thuộc vào các thay đổi local trong `ContentView`/resource tracking và các OpenSpec `node-content-reading-tracking`, `pdf-learning-tracking`, `a5-activity-tracking-video-quiz-gate`, `implement-c3-activity-tracking`. Change này không sửa logic của các change đó. `refactor-edit-draft-node-workspace` là luồng Edit Draft riêng.
- AIChatPanel hiện gọi `AIService.process` dạng request-response; không tìm thấy streaming trong component hiện tại. Yêu cầu giữ nguyên năng lực hiện có, không thêm giao thức AI mới trong change UI.
