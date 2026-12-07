# Proposal

## Why

Quiz hiện lưu điểm theo số câu thay vì `points`, dùng ngưỡng đạt cố định, và timeout có thể kết thúc bài với 0 điểm dù người học đã autosave câu trả lời. Short Answer chỉ được so chuỗi chính xác, trong khi trạng thái grading, retry, review theo snapshot và quyền xem trong lớp chưa đủ để giữ kết quả nhất quán.

## What Changes

- Bổ sung `passingScore` mặc định 80 cho Quiz mới và `maxAttempts` unlimited cho Quiz mới; giữ nguyên các cấu hình legacy đã lưu. Snapshot settings và câu hỏi tại lúc bắt đầu attempt.
- Chấm theo tổng `points`, làm tròn duy nhất score cuối; validate câu hỏi/lựa chọn; tạo review đủ cả câu bỏ trống. Không chấm lại attempt lịch sử.
- Chuẩn hóa Short Answer để so đáp án mẫu trước; các câu còn lại được chấm theo batch qua `roadmap-ai-service`. Persist trạng thái/kết quả từng câu để retry phần lỗi an toàn.
- Lưu bài và khóa câu trả lời trước AI; xử lý submit/timeout bằng một luồng grading, dùng đáp án autosave khi hết giờ, và ngăn autosave/submit cạnh tranh ghi đè bài đã nộp.
- Tích hợp AI Credit của học sinh qua `payment-service` với idempotency hiện có; attempt chưa consume đủ không công bố kết quả cuối hoặc ảnh hưởng completion. Chủ dự án xác nhận mức 1 credit cho mỗi câu Short Answer được AI chấm hợp lệ; cấu hình giá tập trung tại `roadmap-service`.
- Hoàn thiện trạng thái retry, lịch sử và answer review; cho giáo viên xem attempt chỉ trong allocation/Class họ quản lý.
- Quiz completion dùng các attempt đã grading/consume hoàn tất và `isPassed` đã chụp theo ngưỡng của chính attempt; dùng cùng personal scope cho self-study/public của cùng user và roadmap, tách từng allocation. Đồng bộ riêng requirement Quiz trong C3, không triển khai lại Node/Roadmap Completion.

## Capabilities

### New Capabilities

- `quiz-attempt-grading`: Quiz settings, attempt lifecycle, weighted grading, AI Short Answer, Credit, retry, review, authorization và dữ liệu kết quả Quiz theo scope.

### Modified Capabilities

- Không có spec capability gốc tương ứng trong `openspec/specs/`. Requirement `Quiz Completion` trong delta của change `implement-c3-activity-tracking` sẽ được đồng bộ riêng để bỏ ngưỡng cố định 50% và dựa vào kết quả Quiz đã hoàn tất.

## Impact

- **Owner B / nhóm B assessment (F03, B-P2)**; reviewer chính A, phối hợp C cho allocation và completion.
- **Repos:** `roadmap-service` (Quiz/attempt/DTO/security/completion), `roadmap-ai-service` (internal batch grading), `payment-service` (chỉ nếu cần cấu hình tối thiểu), `memap-frontend` (settings/taking/result/history), OpenSpec root.
- Tái sử dụng `Quiz`, `QuizAttempt`, `AttemptAnswer`, `savedAnswersJson`, `contentSnapshotJson`, `QuizAttemptMapper`, `AIChatExecutor`, `ConsumeCreditsService` và API/component Quiz hiện có. Thay đổi field embedded/DTO có thể ảnh hưởng API/UI hiện dùng; giữ tương thích các endpoint và dữ liệu lịch sử.
- Phụ thuộc hợp đồng lớp hiện có (`allocationId`, `logicalActivityId`, version) và endpoint Payment consume idempotent. Change `add-quiz-score-analytics` giữ nguyên định nghĩa lượt nộp mới nhất; change này không mở rộng analytics. D01 ngưỡng 50% trong tài liệu cũ được yêu cầu đồng bộ riêng cho Quiz; không thay đổi các hoạt động C3 khác.
- `docs/codex/README.md`, `docs/TEAM_PLANS.md` và `docs/codex/TEAM_B.md` không có trong checkout hiện tại; áp dụng hướng dẫn repo tổng do người dùng cung cấp và `roadmap-service/AGENTS.md`, `roadmap-ai-service/AGENTS.md`, `memap-frontend/AGENTS.md` đã đọc.
