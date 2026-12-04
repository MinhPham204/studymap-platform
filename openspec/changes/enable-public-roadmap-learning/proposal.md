# Proposal

## Why

Public Roadmaps hiện chỉ mở preview; người học cần học Published trực tiếp, lưu tiến độ cá nhân và tiếp tục an toàn khi quyền hoặc nội dung thay đổi.

## What Changes

### Phạm vi MVP My Learning được giao

- My Learning chỉ hiển thị Personal Learning đã bắt đầu và Class Roadmaps thuộc audience hợp lệ; không còn hiển thị saved items tại trang này, nhưng giữ code, API và dữ liệu saved items.
- Ghi marker tối thiểu, idempotent cho personal và allocation khi learner mở workspace học; class allocation xuất hiện trước khi mở, phân biệt Assigned/Learning. Preview, Draft và class management không ghi marker.
- STUDENT và TEACHER học cá nhân; không đổi role, completion hoặc progress. Chỉ dùng Published và quyền hiện hành; unavailable không lộ metadata private.
- Clone, lifecycle nâng cao, analytics, resume vị trí, migration và các nội dung ngoài P0/P1 theo yêu cầu MVP được hoãn; các requirement đã triển khai khác vẫn giữ nguyên.

- Giữ preview không ghi dữ liệu; thêm Start/Continue và clone độc lập theo quyền hiện hành.
- Tái sử dụng workspace, progress, evidence và activities; personal scope là user + roadmap, tách mỗi allocation.
- Thêm Learning Roadmaps vào My Learning, thể hiện availability mà không lộ metadata private.
- Dùng Published hiện hành, kiểm tra quyền và membership ở backend; giữ evidence khi mất quyền và đối soát revision.
- Content/PDF hoàn thành khi nhấn Complete; video giữ tracking. Backend tổng hợp node completion gồm required Published activities.
- Đồng bộ các change quiz, PDF, content và completion theo quyết định mới, không kích hoạt tracker đang hoãn.

## Capabilities

### New Capabilities

- `public-roadmap-learning`: bắt đầu, tiếp tục và bảo vệ luồng học cá nhân Published.

### Modified Capabilities

- `node-learning-resources`: cho phép học cá nhân Published và xác nhận PDF thủ công.

## Impact

- Owner chính B (Community, My Learning, assessment; F02/F03/F07), A cùng chịu trách nhiệm Published/resource/video, C cùng review completion/allocation; reviewer A cho B, C cho A, B cho C.
- Repo tác động: `memap-frontend`, `roadmap-service` (My Learning, activities, Public node Discussion đối chiếu Published), `roadmap-ai-service` cho NodeChat source selector tương thích ngược, OpenSpec root; `storage-service` chỉ nếu audit chứng minh cần. Tái sử dụng viewer, node modal, MyLearningAccess, tracking/evidence, version, activity APIs, RoadmapInteractionService và NodeChat client hiện hữu.
- Phụ thuộc `complete-quiz-grading-and-attempt-flow`, `finalize-classes-workspace`, `node-content-reading-tracking`, `pdf-learning-tracking`, A5/C3. Không đổi role, không xây workspace/microservice hoặc PUBLIC scope mới. Assignment không tạo nghĩa vụ chấm mới.
- Không chạy migration/seed trên dữ liệu thật; không archive. Tài liệu team index vắng trong checkout; dùng AGENTS được cung cấp.
