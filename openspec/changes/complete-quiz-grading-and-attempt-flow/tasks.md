# Tasks

## 1. OpenSpec và hợp đồng Quiz

- [x] 1.1 [B/B-P2, F03] Đồng bộ riêng requirement Quiz Completion trong `implement-c3-activity-tracking` với passingScore snapshot, attempt grading/consume hoàn tất và completion bền vững; xác minh `openspec validate implement-c3-activity-tracking --strict --no-interactive` không còn mô tả Quiz >=50% nhưng giữ nguyên requirement C3 khác.
- [x] 1.2 [B/B-P2, F03] Đối chiếu change `add-quiz-score-analytics` và API/hợp đồng lớp hiện có; giữ nguyên latest submitted attempt, authorization analytics, `allocationId`, `logicalActivityId`, version; xác minh không có diff trong analytics artifacts nếu không cần thiết.

## 2. Quiz Settings và snapshot

- [x] 2.1 [B/B-P2, F03] Trong `roadmap-service`, thêm passingScore với default 80 cho Quiz mới, validate 0–100, giữ nguyên `maxAttempts` cũ và biểu diễn unlimited cho Quiz mới; mở rộng request/entity/mapper theo pattern hiện tại. Test Quiz settings hiện có và test giới hạn/default/legacy.
- [ ] 2.2 [B/B-P2, F03] Trong `memap-frontend`, đặt passing score mặc định 80 và bỏ hẳn trường giới hạn lượt khỏi luồng tạo Quiz manual/AI/copy; không gửi `maxAttempts` khi tạo Quiz mới, giữ phần settings legacy chỉ khi sửa Quiz đã tồn tại. Chạy test component và `npm.cmd run type-check` phần liên quan.
- [x] 2.3 [B/B-P2, F03] Snapshot passingScore, maxAttempts, duration, câu hỏi/đáp án/points lúc start; kiểm tra empty quiz và points không hợp lệ trước khi tạo attempt; chứng minh Quiz edit không đổi attempt đang làm/đã xong. Chạy test mapper/start/compatibility.

## 3. Weighted grading và Short Answer

- [x] 3.1 [B/B-P2, F03] Thay điểm chia đều bằng weighted points, làm tròn score cuối một lần, không tái tính attempt cũ; sửa các test cũ đang khẳng định equal-weight scoring. Chạy `./mvnw.cmd -Dtest=QuizGradingTest test` trong `roadmap-service`.
- [x] 3.2 [B/B-P2, F03] Validate toàn bộ question ID và option ID theo attempt snapshot, từ chối trùng/ngoài snapshot, cho phép empty submission và tạo review record cho mọi câu bỏ trống; chạy test payload hợp lệ/không hợp lệ, option sai câu và câu blank.
- [x] 3.3 [B/B-P2, F03] Chuẩn hóa Short Answer theo whitespace và case không dấu tiếng Việt; so đáp án mẫu trực tiếp, blank false, câu còn lại đưa sang AI, không partial credit. Chạy test normalization và không gọi AI cho blank/exact sample.

## 4. Attempt, autosave và deadline

- [x] 4.1 [B/B-P2, F03] Chặn start mới khi hết maxAttempts, bảo đảm start/resume chỉ có một attempt IN_PROGRESS trong đúng scope, và retry grading không tính lượt. Chạy test self-study/Class allocation và concurrency phù hợp persistence hiện tại.
- [x] 4.2 [B/B-P2, F03] Hợp nhất submit/timeout vào cùng grading flow: persist submission trước external calls, dùng autosave trước deadline khi timeout, submittedAt theo deadline, không nhận đáp án mới sau hạn. Chạy test manual/auto submit, late submit, blank bài và re-access expiry.
- [ ] 4.3 [B/B-P2, F03] Ngăn autosave sau submit/expiry và không ghi payload trùng; kiểm tra interleaving autosave, submit và auto-submit không ghi đè dữ liệu đã khóa. Chạy test service/controller cho ownership, trạng thái và cutoff.

## 5. AI Grading và Credit

- [x] 5.1 [B/B-P2, F03] Bổ sung batch grading internal endpoint trong `roadmap-ai-service`, tái sử dụng `AIChatExecutor`, xác thực theo internal convention và validate question IDs, duplicate, boolean correct, feedback length; kiểm thử mock provider, partial/invalid/timeout và prompt injection dạng answer data.
- [ ] 5.2 [B/B-P2, F03] Gọi batch từ `roadmap-service`, lưu per-answer grading state trước/following AI mà không giữ DB transaction khi gọi service; retry chỉ gọi AI cho câu chưa có kết quả hợp lệ. Chạy test partial response, AI unavailable, reload/retry và concurrent retry.
- [x] 5.3 [B/B-P2, F03] Tích hợp check/consume qua Payment `FeatureType.QUIZ`, learner identity từ attempt, mức đã duyệt 1 credit cho mỗi câu AI hợp lệ và reference idempotent; kiểm tra thiếu balance, lỗi Payment, mất response và retry không double debit bằng mock/contract test.
- [x] 5.4 [B/B-P2, F03] Hoàn tất attempt chỉ khi tất cả câu được chấm và consume cần thiết đã thành công; không trả điểm/đáp án/feedback cuối trước đó và không để pending grading tham gia completion. Chạy test trạng thái từ chối/pending/completed sau AI và Payment.

## 6. History, review và quyền truy cập

- [ ] 6.1 [B/B-P2, F03] Mở rộng mapper/response hiện tại cho attempt status, best score/history, points, passingScore và feedback; trả dữ liệu từ snapshot, không đọc Quiz hiện tại để dựng review; test dữ liệu legacy thiếu state/points và privacy pending.
- [x] 6.2 [B/B-P2, F03/C3] Sửa controller/service để STUDENT chỉ xem/retry attempt của mình và TEACHER xem detail/results chỉ khi quản lý allocation/Class tương ứng, kể cả không là Quiz owner. Chạy security test qua method security và test lớp ngoài/self-study bị từ chối.
- [ ] 6.3 [B/B-P2, F03] Cập nhật result/history UI cho trạng thái grading/error, Retry Grading, blank answers, points, Best score, Details theo attempt ID, View results/Retake/Resume theo scope và quay lại đúng workspace; không hiển thị pending là 0/Failed, không lộ review trước khi hoàn tất. Chạy frontend component/service tests.

## 7. Quiz Completion và tích hợp

- [x] 7.1 [B/B-P2, F03/C3] Hoàn thiện best score/Quiz completion chỉ từ attempts đã hoàn tất, giữ pass và `roadmapVersionId` theo snapshot. Theo D08/D20, Publish mới không reset history/count/best/completion cùng allocation + logicalActivityId; history xác thực placement hiện hành, Details xác thực version đã lưu trên attempt. Gộp self-study/public trong personal scope, cô lập allocations và logical placements; attempt điểm thấp không thu hồi completion. Chạy QuizService/progress tests cho các scope và đổi passingScore.
- [ ] 7.2 [B/B-P2, F03] Chạy kiểm tra backend liên quan và frontend type-check/lint/test/build; chạy contract tests giữa `roadmap-service`, `roadmap-ai-service`, Payment mock và frontend; ghi PASS/FAIL/NOT RUN và tách lỗi baseline bằng chứng thực tế.
- [x] 7.3 [B/B-P2, F03] Rà diff từng repo và cập nhật tài liệu/hợp đồng Quiz cần thiết; xác minh artifacts OpenSpec liên quan ở strict mode. Không dùng DB thật, không commit/push/deploy, không đánh dấu task chưa kiểm chứng.

## Workflow follow-up

- [x] 8.1 [B/B-P2, F03/A] Khi publish Roadmap Draft, bật `visible=true` cho mọi Quiz attachment trong snapshot để learner start được; kiểm tra `RoadmapVersionServiceTest`.
- [x] 8.2 [B/B-P2, F03] Quiz Draft có thể không có `roadmapId`; start attempt phải bỏ qua lookup PublishedCurrent với ID null và vẫn tạo attempt. Kiểm tra regression trong `QuizAttemptServiceImplTest`.
- [x] 8.3 [B/B-P2, F03] Áp dụng rubric Short Answer chấp nhận kiến thức đúng nhưng chưa đầy đủ; đồng bộ System Prompt, binary grading/feedback tests, spec, D03, phase/business guidance và `roadmap-ai-service/AGENTS.md`. Không gọi model thật hoặc chấm lại attempt cũ.

- Nếu có yêu cầu thay mức `creditPerQuestion`, cập nhật config/test tương ứng và chạy lại kiểm tra payment/attempt trước khi coi tích hợp billing hoàn tất.
- Không archive change cho tới khi người dùng yêu cầu.
