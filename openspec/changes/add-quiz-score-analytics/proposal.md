# Proposal

Task nhóm **B4 / F06** (bản mỏng cho demo ngày 09/11/2026) và phần còn lại của **B-P2-15** (giáo viên quản lý lớp xem kết quả theo lần giao). Truy vết P4-B1–B3, B-P4-01–10. Owner chính **B**. Reviewer: **C** (quyền lớp, tập học sinh), **A** (không có phần của A). Repo: `roadmap-service`, `memap-frontend`, `docs` (local).

## Why

Khảo sát mã ngày 07/11/2026:

- Thống kê quiz hiện chỉ cho **chủ quiz**, gộp mọi lần giao và tự học (`QuizAttemptServiceImpl.getQuizStatistics/getQuizResults/getQuizAttempts` gọi `validateQuizOwnership`). Giáo viên quản lý lớp nhưng không tạo quiz thì không xem được, và số liệu trộn các lớp với nhau.
- Trang `QuizAnalyticsPage` tự tính "câu sai nhiều" ở trình duyệt từ danh sách kết quả, không có phạm vi lớp, không có mẫu số rõ ràng, và còn dùng nhãn Passed/Failed theo ngưỡng 50 chưa được duyệt (D01 OPEN).

## Quyết định đã chốt (D10, người dùng xác nhận 07/11/2026, cho demo 09/11)

Điểm của học sinh lấy từ **lượt nộp mới nhất**; tỷ lệ câu sai tính trên **mọi lượt đã nộp**; bài chưa nộp không tính như điểm 0; luôn hiển thị mẫu số; trung bình lớp gồm học sinh có ít nhất một lượt đã nộp. Ghi tại `docs/implementation-plan/DECISIONS.md`.

## What Changes

- **Bổ sung (roadmap-service):** `GET /api/v1/quizzes/{quizId}/analytics?allocationId=` trả thống kê theo một phạm vi (một lần giao, hoặc tự học khi không có `allocationId`): điểm mỗi học sinh, trung bình, tỷ lệ sai từng câu, mẫu số, và danh sách phạm vi khả dụng. Quyền: chủ quiz cho phạm vi tự học; giáo viên quản lý lớp cho lần giao của lớp mình (không cần là chủ quiz).
- **Sửa (memap-frontend):** `QuizAnalyticsPage` dùng API mới, có bộ chọn phạm vi, hiển thị mẫu số, bỏ tự tính ở trình duyệt và bỏ nhãn đạt/không đạt.
- **Tái sử dụng:** `ClassRoadmapAllocationService.requireTeacherAllocation`, `QuizAttempt` (`allocationId`, `quiz` đã chụp lúc làm, `answers`), `QuizRepository`/`QuizAttemptRepository`.
- Không đổi API thống kê cũ, không đổi cách chấm, không lưu dữ liệu mới.

## Capabilities

### New Capabilities
- `quiz-score-analytics`: thống kê điểm và tỷ lệ sai theo từng phạm vi lần giao, đúng quyền, có mẫu số, không dùng ngưỡng đạt.

### Modified Capabilities

Không có.

## Impact

- **API mới:** `/roadmap/learning/api/v1/quizzes/{quizId}/analytics` qua gateway.
- **Dữ liệu:** chỉ đọc, không migration.
- **Tệp dùng chung bị chạm:** `QuizAnalyticsPage.tsx`, `quiz.service.ts`, `types/dto/quiz.ts` (thêm kiểu).
- **Phụ thuộc:** không chờ C2/C3. C xem lại quyền và định nghĩa tập học sinh.
- **Quyết định:** D10 đã chốt cho demo. D01 (ngưỡng đạt, công thức hoàn thành) vẫn OPEN nên không có đạt/không đạt trong API mới.

## Ngoài phạm vi

Thống kê assignment và flashcard, lọc theo thời gian hay nhóm lớp, dashboard của C, export của A, chọn lượt khác (cao nhất, đầu tiên), so sánh giữa hai phiên bản quiz, thay đổi cách chấm hay ngưỡng đạt, kết quả theo từng học sinh chi tiết ngoài danh sách điểm.
