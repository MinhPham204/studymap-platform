# Design

## Context

`roadmap-service` lưu Quiz và attempt trong MongoDB; attempt đã chứa Quiz embed, `contentSnapshotJson`, autosave JSON và Answer embed. `QuizAttemptServiceImpl` chấm lựa chọn, kiểm tra đáp án Short Answer đã chuẩn hóa và chuyển câu còn lại sang AI theo batch sau khi lưu bài. `roadmap-ai-service` dùng `AIChatExecutor` cho internal grading; rubric dùng binary grading linh hoạt, chấp nhận kiến thức đúng có ý nghĩa dù chưa đầy đủ và giữ feedback ngắn nhất quán với kết quả. `payment-service` có `FeatureType.QUIZ` và consume idempotent theo reference/fingerprint; đơn giá AI grading đã được xác nhận riêng. Frontend đã có autosave/resume, form Quiz, result và history. Chi tiết hành vi thuộc [spec](specs/quiz-attempt-grading/spec.md).

## Goals / Non-Goals

**Goals:** Dùng snapshot attempt làm nguồn chấm/lịch sử; lưu tiến trình từng câu đủ để retry mà không lặp AI/debit; giữ API/module hiện có; áp dụng scope allocation/version cho authorization và completion.

**Non-Goals:** Tạo service/collection/queue mới, chấm Assignment, thay định nghĩa analytics, làm lại Node/Roadmap Completion hoặc redesign Quiz UI.

## Decisions

1. **Dữ liệu attempt:** Mở rộng `Quiz`, embedded `QuizAttempt`/`AttemptAnswer`, và response DTO hiện có. Khi bắt đầu, snapshot settings cùng câu hỏi/đáp án/points; các field mới phải nullable hoặc có fallback đọc legacy để không migration lại điểm cũ. `AttemptAnswer` giữ correctness, points awarded, feedback và trạng thái grading; attempt phân biệt progress/submitted/grading/graded/failure bằng các field tối thiểu phù hợp model hiện hành. Không lưu feedback hoặc đáp án đúng ra response learner trước khi attempt hoàn tất.

2. **Submit và timeout:** Tách persist khóa bài và xử lý AI/Payment thành các bước không giữ transaction trong lúc gọi mạng. Autosave cập nhật nguyên tử chỉ khi attempt vẫn đang làm và chỉ ghi payload thay đổi. Timeout được kích hoạt khi learner truy cập lại hoặc timer gửi auto-submit; backend đóng bằng saved answers có timestamp trước hạn. Start đồng thời dùng unique partial index trên collection QuizAttempt hiện tại để giữ tối đa một active attempt theo quiz/student/context. Grading dùng compare-and-set trạng thái; không thêm distributed lock.

3. **AI grading:** API internal batch nhỏ trong `roadmap-ai-service` xác thực theo convention hiện hành và dùng `AIChatExecutor`. Input chỉ gồm ID/câu hỏi/đáp án mẫu/câu trả lời. Validate cả hai phía; lỗi theo câu không làm hỏng kết quả hợp lệ còn lại. Request tối đa 50 câu, attempt lớn hơn được chia batch. `roadmap-service` chỉ gọi AI sau khi submit đã bền vững và không giữ Mongo transaction. Short Answer không khớp đáp án mẫu được chấm nhị phân theo rubric: chỉ cần có ít nhất một hiểu biết đúng có ý nghĩa, liên quan trực tiếp thì nhận đủ điểm; thiếu ý riêng lẻ không phải lỗi kiến thức; đáp án mẫu là tham chiếu chứ không phải checklist; chỉ sai lầm nghiêm trọng làm sai lệch ý cốt lõi mới khiến câu mixed bị chấm sai. Feedback ghi nhận phần đúng và gợi ý phần thiếu, nhất quán với kết quả.

4. **Credit:** Dùng Payment `GetBalanceUseCase` qua endpoint internal mới được bảo vệ bằng service key để kiểm tra số dư trước AI, rồi gọi consume hiện tại với `FeatureType.QUIZ`. Learner lấy từ owner đã xác thực của attempt; amount tính từ câu AI hợp lệ và reference ổn định gắn attempt/câu. Không giữ chỗ Credit; nếu số dư đổi sau kiểm tra, attempt lưu kết quả AI và retry chỉ phần debit thiếu. Chủ dự án đã xác nhận 1 credit cho mỗi Short Answer thực sự được AI chấm hợp lệ; cấu hình `app.quiz.ai-grading.credit-per-question` ở `roadmap-service` mặc định 1.

5. **Completion và analytics:** `QuizServiceImpl` tiếp tục là nơi cung cấp status Quiz; chỉ completed/paid attempt tham gia Best Score. Giữ từng `isPassed`/passingScore snapshot lịch sử. Chỉ sửa phần Quiz trong delta `implement-c3-activity-tracking` để dùng trạng thái Quiz đã lưu, không thay phần C3 khác. `add-quiz-score-analytics` vẫn chọn lượt submit mới nhất theo hợp đồng riêng; không đổi sang Best Score.

6. **API/UI:** Giữ endpoint hiện tại khi có thể; mở rộng payload/result bằng field tùy chọn cho status, passing score, points và AI feedback. Frontend tiếp tục dùng `QuizService` và `QuizAttemptProvider`; thêm pending/error/retry rendering và settings cần thiết. Teacher endpoint/controller chỉ cho phép đọc attempt sau khi service xác minh allocation/Class ownership; không nới quyền global.

## Risks / Trade-offs

- **[Mongo persistence không cung cấp transaction xuyên Payment/AI] →** lưu trạng thái trước external calls, reference consume ổn định và retry idempotent; completion chỉ chốt sau debit.
- **[Cạnh tranh submit/autosave/retry] →** cập nhật trạng thái có điều kiện và test interleaving; không giữ transaction khi chờ mạng.
- **[Legacy attempt thiếu points/settings/grading state] →** fallback đọc snapshot; giữ score/isPassed cũ; chỉ áp dụng defaults cho attempt mới hoặc attempt legacy đang làm theo dữ liệu đã chụp.
- **[Tài liệu team index vắng mặt trong checkout] →** dùng AGENTS do người dùng cung cấp và hướng dẫn submodule; báo giới hạn và không giả lập reviewer.

## Migration Plan

Không đổi bản ghi historical và không chạy data migration. Field mới bổ sung theo document compatibility của Mongo. Khi rollout, deploy endpoint AI internal trước, sau đó API grading/UI; cấu hình giá đã duyệt phải có mặt trước khi bật grading có tính Credit. Rollback bằng cách tắt đường start/submit mới hoặc rollback service version; không xóa attempt đã persist, trạng thái grading hoặc transaction Payment. Kiểm chứng trên test/local data riêng, không ghi DB thật.

## Open Questions

- Không còn quyết định về đơn giá AI grading đang chờ; người dùng đã xác nhận 1 credit cho mỗi câu Short Answer được AI chấm hợp lệ.
