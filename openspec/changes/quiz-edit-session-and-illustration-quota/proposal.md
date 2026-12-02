# Proposal

## Why

Quiz mở từ Content Library hiện đi qua trang preview, trong khi QuizQuestionsPage lại lưu metadata, câu hỏi và việc xóa câu hỏi bằng các thao tác API riêng. Điều này tạo hai trải nghiệm chỉnh sửa, không hỗ trợ Cancel toàn bộ và có thể báo thành công sau khi chỉ một phần Quiz được ghi. Illustration của từng đáp án chưa được lưu xuyên suốt, và upload Illustration không có `roadmapId` đang bỏ qua entitlement `UPLOAD` hiện có.

## What Changes

- Mở Quiz từ Content Library bằng QuizQuestionsPage dùng chung; truyền `returnTo` trong URL để giữ nơi quay lại khi tải lại trang, đồng thời giữ đúng context từ Node/Roadmap/Class và luồng tạo Quiz hiện có.
- Đưa metadata, Settings, câu hỏi, đáp án, thứ tự và Illustration vào một phiên chỉnh sửa có baseline. Save chỉ ghi khi dữ liệu chuẩn hóa thay đổi; Cancel bỏ thay đổi cục bộ; rời trang khi dirty yêu cầu xác nhận; lỗi Save giữ nguyên nội dung đang chỉnh.
- Với Quiz chưa có tham chiếu sử dụng hiện hành hoặc legacy, Save cập nhật Quiz ID hiện tại. Với Quiz đã được dùng trong Draft, Published hoặc Class, Save mở luồng tạo Quiz mới từ toàn bộ nội dung hiện chỉnh sửa, cho đổi tên và tạo asset mới trong Content Library. Không sửa Quiz gốc, không đổi attachment hoặc mở rộng luồng Replace Usage.
- Ghi Quiz và toàn bộ thay đổi câu hỏi bằng một thao tác backend nhất quán; bảo vệ các API ghi hiện hữu để không sửa Quiz đã dùng bằng đường khác. Không thêm Quiz revision, version, optimistic locking, concurrency token hoặc lịch sử phiên bản.
- Lưu và trả Illustration riêng cho từng đáp án qua Question editor, DTO, entity, API, preview và luồng tạo/copy Quiz.
- Áp dụng entitlement `UPLOAD` theo user/kỳ cho mọi file upload, kể cả file không có `roadmapId`; chỉ tiêu quota khi tạo file object, không tiêu lại khi Quiz khác dùng cùng file reference. Giữ hành vi hiện có là không tự xóa file khi Cancel, thay ảnh hoặc Save as New; không trừ Credit.
- Tuân thủ design system StudyMap hiện tại cho editor, dialog, empty/loading/error/save states và responsive layout; ưu tiên hover rõ ràng cùng elevation/shadow phù hợp component hiện có.

## Capabilities

### New Capabilities

- `file-storage-quota`: mọi upload file mới dùng entitlement `UPLOAD` theo user/kỳ, độc lập với việc file có được gắn roadmap hay không; file reference dùng lại không tạo mức tiêu quota mới.

### Modified Capabilities

- `reusable-learning-content`: thống nhất phiên sửa Quiz, Save/Cancel, lưu không dở, ngữ cảnh điều hướng, copy-on-save khi Quiz đã được dùng và hỗ trợ Illustration đáp án.
- `learning-file-access`: cấp quyền đọc Illustration Quiz/option qua attempt được xác thực và bảo vệ file còn được Quiz hoặc attempt snapshot tham chiếu khỏi bị xóa.

### Follow-up: bảo toàn quyền ảnh trong mọi loại Quiz attempt

Change này cũng xử lý hai khoảng trống đã xác minh trong luồng Illustration: class-only Quiz dùng roadmap context từ allocation đã lưu trên attempt; kết quả đã nộp trả và tải ảnh từ attempt snapshot. Gọi gRPC dùng readiness chờ có giới hạn bởi deadline hiện hữu; lỗi không xác minh được quyền được thể hiện là service unavailable, vẫn fail-closed.

## Impact

- **Owner:** A / A4, Phase 2, F04–F05. Theo yêu cầu của chủ dự án, không chỉ định B/C review.
- **Repositories:** `memap-frontend`, `roadmap-service`, `storage-service`; OpenSpec root và tài liệu API liên quan. `payment-service` tiếp tục là nguồn entitlement/reservation hiện tại, không thêm quy tắc hoặc loại Credit mới.
- **Frontend:** `QuizQuestionsPage`, `QuestionEditor`, quiz/content-library services, routes và Question/Option DTO.
- **Roadmap service:** Quiz/question DTO, entity, controller/service ghi Quiz, usage guard, API Save nhất quán và hợp đồng kiểm tra quyền file Quiz; giữ nguyên attempt snapshot, attachment và evidence.
- **Storage service:** upload quota path dùng chung cho file có và không có `roadmapId`, rollback khi upload lỗi, usage/metadata theo owner, quyền đọc ảnh theo attempt và bảo vệ file còn được Quiz tham chiếu; không xóa file tự động.
- **Thiết kế:** tuân thủ `memap-frontend/DESIGN.md`, `src/index.css`, `docs/palette.md` và component/token hiện có; không thêm palette, font hoặc UI framework.
