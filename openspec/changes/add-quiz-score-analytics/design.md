# Design

## Context

Xem `proposal.md` và spec `quiz-score-analytics`. Hiện trạng đã đối chiếu mã ngày 07/11/2026:

- `QuizAttemptServiceImpl.getQuizStatistics/getQuizResults/getQuizAttempts` chỉ cho chủ quiz (`validateQuizOwnership`) và đọc `findByQuizId` gộp mọi lượt. Có tính passRate theo ngưỡng cứng 50 (D01 OPEN).
- `QuizAttempt` (`learning/entity/QuizAttempt.java`) có `quiz_id`, `allocation_id` (null cho tự học), `student_id`, `student_name`, `attempt_number`, `score`, `submitted_at`, `quiz` (bản quiz chụp lúc bắt đầu, gồm `questions`) và `answers: List<AttemptAnswer>` nhúng; `AttemptAnswer` có `question` và `isCorrect`. Việc chấm dùng `attempt.getQuiz().getQuestions()`.
- `ClassRoadmapAllocationService.requireTeacherAllocation(allocationId, userId)` (dòng 83) yêu cầu người gọi là chủ lớp (`requireOwner(classId)`), ném `com.techmap.shared.exception.AppException(CANNOT_ACCESS_RESOURCE)`. `ClassRoadmapAllocation` có `classId`, `roadmapId`.
- `QuizAttemptServiceImpl` đã truy vấn `QuizAttempt` bằng `MongoTemplate` với `Criteria.where("student_id")...and("allocation_id")...` (dòng ~385) — mẫu để theo.
- `learning.exception.GlobalExceptionHandler` chỉ bao phủ một danh sách controller cố định (`assignableTypes`); `learning.exception.AppException` và `shared.exception.AppException` là hai lớp khác nhau, cả hai có thể xuất hiện (quiz dùng loại learning, allocation dùng loại shared).
- Frontend: `pages/QuizAnalyticsPage.tsx` (324 dòng) gọi `QuizService.getQuizById` và `QuizService.getTeacherResults` rồi tự gom `wrong/total` theo câu hỏi và vẽ phân bố điểm; route `/quizzes/:quizId/analytics`.

## Goals / Non-Goals

**Goals:** một API đọc, đúng quyền, tính phía server theo D10, và một trang dùng nó.

**Non-Goals:** xem Ngoài phạm vi trong proposal.

## Decisions

**D1. Controller riêng `QuizAnalyticsController`** (`learning/controller/`) với `@RequestMapping({"/api/v1/quizzes", "/learning/api/v1/quizzes"})` và một `GET /{quizId}/analytics`, `@PreAuthorize("hasRole('TEACHER')")`, user từ `AuthenticationUtil.getUserIdFromToken()`. Có `@ExceptionHandler` cục bộ cho **cả** `learning.exception.AppException` và `shared.exception.AppException` (status và `code` từ `ErrorCode` tương ứng), `AccessDeniedException` (403). Không sửa `assignableTypes`. *Loại:* thêm vào `QuizAttemptController`, vì lỗi `AppException` của loại shared sẽ không được xử lý đúng ở đó.

**D2. Quy tắc truy cập (`QuizAnalyticsService.resolveScope`)**
- Có `allocationId`: `allocation = requireTeacherAllocation(allocationId, userId)`; nếu `quiz.getRoadmapId() != null && !equals(allocation.getRoadmapId())` thì ném `shared ErrorCode.CANNOT_ACCESS_RESOURCE`. Không yêu cầu là chủ quiz.
- Không có `allocationId`: yêu cầu `quiz.getTeacherId().equals(userId)`, nếu không `shared ErrorCode.FORBIDDEN`. Phạm vi là các lượt có `allocation_id` null.
- Quiz không thấy hoặc đã xóa: `learning ErrorCode.QUIZ_NOT_FOUND`.

**D3. Lấy lượt làm.** Một truy vấn `MongoTemplate.find` trên `QuizAttempt` với `quiz_id = quizId`, `deleted != true`, `submitted_at != null`; sau đó lọc phạm vi **trong bộ nhớ** theo `allocation_id` (bằng `allocationId` đã kiểm quyền, hoặc rỗng cho tự học) và chỉ trả dữ liệu của phạm vi đó. Cách này dùng chung danh sách cho `availableScopes` của chủ quiz. Lượt đang làm dở không tham gia. Tính toán trong bộ nhớ, không phân trang (chấp nhận cho quy mô demo).

**D4. Điểm học sinh (D10).** Nhóm theo `student_id`, chọn lượt có `submitted_at` lớn nhất (hòa: `attempt_number` lớn hơn). `averageScore` là trung bình điểm các lượt đó, làm tròn 2 chữ số (`RoundingMode.HALF_UP`), `null` khi không có học sinh. `studentCount` là số học sinh có lượt đã nộp. Không trả đạt/không đạt, không `passRate`.

**D5. Tỷ lệ sai theo câu hỏi.** Với mỗi lượt đã nộp, duyệt `attempt.getQuiz().getQuestions()` chưa xóa. Khóa nhóm: `questionId + "#" + hash(questionText, questionType, đáp án đúng)` với đáp án đúng là `correctAnswer` hoặc tập văn bản phương án đúng sắp xếp. Mỗi lượt cộng `attempts += 1`; cộng `wrong += 1` nếu không có `AttemptAnswer` của câu đó hoặc `isCorrect` không đúng (bỏ trống là sai). `wrongRate = wrong / attempts` (số thực 0..1, `null` khi `attempts = 0`). Khi cùng `questionId` có nhiều khóa nhóm thì thêm `variant` (1, 2, ...) theo thứ tự xuất hiện sớm nhất; ngược lại `variant = 1`. Sắp theo `wrongRate` giảm dần rồi `attempts` giảm dần.

**D6. Phản hồi** (`QuizAnalyticsResponse`, envelope `com.techmap.shared.dto.ApiResponse`, không có `isPassed`):
`quizId`, `quizTitle`, `scope{allocationId, classId}`, `rule{studentScore: "LATEST_SUBMITTED_ATTEMPT", questionStats: "ALL_SUBMITTED_ATTEMPTS"}`, `studentCount`, `submittedAttemptCount`, `averageScore`, `students[{studentId, studentName, score, attemptNumber, submittedAt}]`, `questions[{questionId, variant, questionText, questionType, attempts, wrong, wrongRate}]`, `availableScopes[{allocationId, classId, submittedAttempts}]`. `availableScopes`: chủ quiz thấy tự học (nếu có lượt, `allocationId = null`) và các lần giao có lượt đã nộp của lớp mà họ quản lý, kiểm bằng `requireTeacherAllocation`, không liệt kê lớp của giáo viên khác (lấy `classId` từ `ClassRoadmapAllocation` qua `MongoTemplate`, `null` nếu không tìm thấy); người không phải chủ chỉ thấy phạm vi đang xem.

**D7. Frontend.** Thêm `QuizService.getAnalytics(quizId, allocationId?)` và kiểu `QuizAnalytics` (`src/service/quiz.service.ts`, `src/types/dto/quiz.ts`). `QuizAnalyticsPage.tsx`: đọc `allocationId` từ query, bộ chọn phạm vi từ `availableScopes`, hiển thị `studentCount`/`submittedAttemptCount`, quy tắc (`rule`) bằng chữ, danh sách câu hỏi với mẫu số "n of m attempts", phân bố điểm vẽ từ `students[].score`. Xóa phần tự gom `wrong/total` và mọi nhãn Passed/Failed trong trang này. Trạng thái rỗng "No submitted attempts in this scope". Chữ tiếng Anh như trang hiện có, giữ style, có loading/error; không đổi các trang khác.

## Risks / Trade-offs

- [Tính trong bộ nhớ chậm khi dữ liệu lớn] → Chấp nhận cho demo; ghi vào bàn giao; dùng aggregation sau nếu cần.
- [Bản chụp quiz trong `attempt.quiz` có thể thiếu ở lượt rất cũ] → Lượt không có `quiz.questions` đóng góp 0 vào thống kê câu hỏi nhưng vẫn tính điểm.
- [Giáo viên không phải chủ quiz không thấy danh sách phạm vi] → Họ vào bằng `allocationId` từ trang lớp; ghi vào bàn giao.
- [Trang cũ mất nhãn Passed/Failed] → Cố ý, vì ngưỡng chưa duyệt.

## Migration Plan

Không migration; chỉ đọc. Khôi phục: bỏ controller/service và phục hồi trang cũ bằng git; API thống kê cũ không đổi.

## Open Questions

- C xác nhận "học sinh của lần giao" chỉ là những người có lượt đã nộp (không cần danh sách thành viên lớp) cho bản mỏng.
