# Spec Delta

## Purpose

Định nghĩa cách cấu hình và chấm Quiz theo từng attempt, giữ kết quả có thể khôi phục khi AI/Credit lỗi, và cung cấp lịch sử, review, quyền truy cập cùng trạng thái hoàn thành đúng ngữ cảnh.

## ADDED Requirements

### Requirement: Quiz settings áp dụng cho attempt mới
Quiz MUST lưu `passingScore` trong khoảng 0–100, mặc định 80 cho Quiz mới. `maxAttempts` không giới hạn khi bỏ trống đối với Quiz mới. Attempt MUST chụp settings lúc bắt đầu; dữ liệu Quiz cũ thiếu `passingScore` dùng 80 cho attempt mới và cấu hình `maxAttempts` cũ được giữ nguyên.

#### Scenario: Mặc định settings Quiz mới
- **WHEN** giáo viên tạo Quiz không chỉ định passing score hoặc giới hạn lượt
- **THEN** Quiz dùng passingScore 80 và không giới hạn lượt

#### Scenario: Publish Roadmap Draft có Quiz
- **WHEN** giáo viên publish Draft có một hoặc nhiều Quiz attachment
- **THEN** các Quiz attachment trong snapshot vừa publish được đặt `visible=true` và người học có thể bắt đầu làm nếu lịch khả dụng

#### Scenario: Giữ settings legacy
- **WHEN** Quiz cũ không có passingScore nhưng đã lưu maxAttempts
- **THEN** attempt mới chụp passingScore 80 và giữ giới hạn maxAttempts đã lưu

#### Scenario: Validate settings
- **WHEN** giáo viên lưu passingScore ngoài 0–100 hoặc maxAttempts giới hạn không phải số nguyên dương
- **THEN** request bị từ chối và Quiz không bị thay đổi

### Requirement: Weighted grading dựa trên snapshot
Điểm MUST bằng tổng points của câu đúng chia tổng points trong snapshot, nhân 100; chỉ làm tròn score cuối đến hai chữ số. Câu sai hoặc bỏ trống nhận 0. Quiz rỗng hoặc có points không hợp lệ MUST NOT bắt đầu; attempt lịch sử MUST NOT được tính lại.

#### Scenario: Tính weighted score
- **WHEN** bốn câu có points 1, 2, 3, 4 và người học đúng ba câu đầu
- **THEN** score là 60.00 và không phụ thuộc số câu đúng trên tổng số câu

#### Scenario: Làm tròn một lần
- **WHEN** tổng points tạo ra phần trăm tuần hoàn
- **THEN** chỉ score tổng được làm tròn HALF_UP đến hai chữ số

#### Scenario: Từ chối câu hỏi hoặc điểm không hợp lệ
- **WHEN** Quiz không có câu hỏi hoặc có points thiếu, bằng 0 hay âm
- **THEN** không tạo attempt mới

### Requirement: Chấm lựa chọn và validate bài nộp
Multiple Choice và True/False MUST được chấm theo đáp án trong snapshot, không gọi AI. Payload MUST từ chối question ID không thuộc snapshot, ID trùng, hoặc option ID không thuộc đúng câu hỏi; payload hợp lệ có thể để trống và review vẫn chứa mọi câu.

#### Scenario: Đáp án chọn đúng
- **WHEN** người học gửi option hợp lệ cho câu Multiple Choice hoặc True/False
- **THEN** backend tự chấm theo snapshot và không dùng AI Credit

#### Scenario: Option thuộc câu khác
- **WHEN** option ID tồn tại nhưng thuộc câu hỏi khác trong Quiz
- **THEN** submit bị từ chối mà attempt chưa nộp không đổi

#### Scenario: Câu bị bỏ trống
- **WHEN** payload hợp lệ không có câu trả lời cho một hoặc nhiều câu hỏi
- **THEN** submit được chấp nhận và các câu đó xuất hiện trong review với 0 điểm, trạng thái chưa trả lời

### Requirement: Short Answer chấm mẫu trước AI
Short Answer MUST có đáp án mẫu. Câu trống sai; so khớp sau chuẩn hóa whitespace và không phân biệt hoa thường được chấm đúng trực tiếp. Câu khác MUST được chấm nhị phân theo ý nghĩa bằng AI, với feedback ngắn; không có partial credit.

#### Scenario: Đáp án mẫu tương đương sau chuẩn hóa
- **WHEN** câu trả lời khác biệt chỉ ở khoảng trắng hoặc chữ hoa/thường
- **THEN** câu được chấm đúng trực tiếp mà không gọi AI

#### Scenario: Câu trả lời khác cách diễn đạt
- **WHEN** câu trả lời không khớp chuỗi mẫu nhưng diễn đạt đúng ý chính
- **THEN** AI có thể đánh dấu đúng và tạo feedback ngắn, backend cấp toàn bộ points

#### Scenario: Câu trả lời đúng nhưng chưa đầy đủ
- **WHEN** câu trả lời thể hiện ít nhất một ý đúng có ý nghĩa và liên quan trực tiếp, nhưng thiếu một vế hoặc chi tiết trong câu hỏi hay đáp án mẫu
- **THEN** câu được chấm Correct và nhận toàn bộ points; feedback ghi nhận ý đúng và có thể gợi ý phần bổ sung

#### Scenario: Đáp án mẫu không phải checklist
- **WHEN** người học diễn đạt đúng kiến thức được hỏi bằng cách khác hoặc chỉ trả lời một phần câu hỏi nhiều vế
- **THEN** việc thiếu từ khóa, vế, giải thích, lợi ích hoặc ví dụ trong đáp án mẫu không tự làm câu trả lời thành Incorrect

#### Scenario: Câu trả lời có cả thông tin đúng và sai
- **WHEN** câu trả lời chứa một ý đúng cùng một sai lầm
- **THEN** hệ thống ưu tiên ghi nhận kiến thức đúng; chỉ chấm Incorrect nếu sai lầm nghiêm trọng làm sai lệch hoặc phủ định kiến thức cốt lõi

#### Scenario: Câu trống hoặc sai nghĩa
- **WHEN** Short Answer để trống hoặc AI đánh giá nội dung sai bản chất
- **THEN** câu nhận 0 points; câu trống không gọi AI

### Requirement: Chấp nhận Short Answer đúng nhưng chưa đầy đủ
A nonblank Short Answer with at least one meaningful and substantively correct understanding directly related to the question MUST be graded Correct even if other parts or details are omitted. Missing details alone MUST NOT cause an otherwise acceptable answer to be Incorrect. The reference answer MUST guide evaluation, not act as an exhaustive checklist.

#### Scenario: Câu trả lời đúng nhưng chưa đầy đủ
- **WHEN** câu trả lời thể hiện ít nhất một ý đúng có ý nghĩa và liên quan trực tiếp, nhưng thiếu một vế hoặc chi tiết trong câu hỏi hay đáp án mẫu
- **THEN** câu được chấm Correct và nhận toàn bộ points; feedback ghi nhận ý đúng và có thể gợi ý phần bổ sung

#### Scenario: Đáp án mẫu không phải checklist
- **WHEN** người học diễn đạt đúng kiến thức được hỏi bằng cách khác hoặc chỉ trả lời một phần câu hỏi nhiều vế
- **THEN** việc thiếu từ khóa, vế, giải thích, lợi ích hoặc ví dụ trong đáp án mẫu không tự làm câu trả lời thành Incorrect

### Requirement: Chấm Short Answer có sai lầm nghiêm trọng và feedback nhất quán
For an answer containing both correct and incorrect claims, the system MUST prioritize demonstrated correct understanding and return Incorrect only when a substantive error seriously distorts or contradicts the core concept. Feedback for an incomplete Correct answer MUST acknowledge the correct idea and may suggest omitted details without implying the answer was wrong.

#### Scenario: Câu trả lời có cả thông tin đúng và sai
- **WHEN** câu trả lời chứa một ý đúng cùng một sai lầm
- **THEN** hệ thống ưu tiên ghi nhận kiến thức đúng; chỉ chấm Incorrect nếu sai lầm nghiêm trọng làm sai lệch hoặc phủ định kiến thức cốt lõi

#### Scenario: Feedback cho câu đúng nhưng thiếu ý
- **WHEN** câu được chấm Correct dù còn thiếu một hoặc nhiều chi tiết
- **THEN** feedback ghi nhận kiến thức đúng và có thể gợi ý phần bổ sung, không nói hoặc hàm ý câu trả lời sai

### Requirement: AI grading theo batch và validate kết quả
Chỉ Short Answer cần đánh giá ngữ nghĩa MUST được gửi qua dịch vụ AI nội bộ theo batch. Mỗi kết quả MUST có question ID thuộc batch, không trùng, cờ correct hợp lệ và feedback ngắn hợp lệ; kết quả thiếu hoặc sai schema giữ câu ở trạng thái chưa chấm.
Batch gửi đến AI MUST không vượt giới hạn 50 câu mỗi request; attempt lớn hơn phải chia batch và vẫn chỉ gửi các câu chưa có kết quả hợp lệ.

#### Scenario: Batch chỉ chứa câu cần AI
- **WHEN** attempt có câu lựa chọn, câu trống, câu khớp mẫu và câu Short Answer cần hiểu ngữ nghĩa
- **THEN** chỉ nhóm cuối được gửi trong batch và không gửi tài liệu roadmap không liên quan

#### Scenario: Batch trả về một phần hợp lệ
- **WHEN** một phần kết quả AI hợp lệ còn kết quả khác thiếu hoặc không hợp lệ
- **THEN** chỉ câu hợp lệ được lưu; phần còn lại ở trạng thái chưa chấm và không bị tính sai

#### Scenario: Nội dung trả lời chứa chỉ dẫn
- **WHEN** người học đưa chỉ dẫn vào câu trả lời
- **THEN** nội dung đó chỉ được xử lý như dữ liệu cần đánh giá và không thay đổi rubric hay schema output

### Requirement: AI Credit được tính và consume idempotent
AI Credit MUST tính theo số câu có kết quả AI hợp lệ đã lưu nhân với đơn giá cấu hình mỗi câu, trừ từ authenticated learner sở hữu attempt. Hệ thống MUST kiểm tra balance trước AI, consume sau khi lưu kết quả hợp lệ, và dùng reference ổn định để retry không trừ trùng.

Kiểm tra balance không giữ chỗ Credit. Nếu số dư thay đổi sau kiểm tra, consume có thể chờ nạp thêm; attempt vẫn giữ kết quả AI hợp lệ để retry mà không gọi AI lại.

#### Scenario: Số dư không đủ trước khi gọi AI
- **WHEN** balance thấp hơn tổng Credit dự kiến cho các câu cần AI trong batch
- **THEN** không gọi AI hoặc consume; câu trả lời đã nộp được lưu ở trạng thái chờ và có thể retry sau khi nạp Credit

#### Scenario: Chỉ tính câu AI đã chấm
- **WHEN** batch có câu thành công một phần
- **THEN** chỉ câu có kết quả hợp lệ được tính Credit, không tính theo batch hoặc token

#### Scenario: Người trả Credit là học sinh
- **WHEN** attempt thuộc học sinh trong self-study, public roadmap hoặc class
- **THEN** Payment consume dùng user ID authenticated của học sinh, không dùng ID từ payload hay giáo viên

#### Scenario: Retry consume sau mất response
- **WHEN** Payment đã ghi nhận consume nhưng response bị mất
- **THEN** retry dùng cùng reference/amount/feature và Payment trả giao dịch idempotent cũ

### Requirement: Attempt lưu trước grading và retry an toàn
Khi submit, câu trả lời và trạng thái submitted MUST được persist trước khi gọi AI/Payment, sau đó không được sửa. Attempt MUST phân biệt đang làm, đang chấm, hoàn tất và lỗi/chưa hoàn tất; retry chỉ tiếp tục câu chưa chấm hoặc consume chưa thành công.

#### Scenario: Lỗi AI sau khi nộp
- **WHEN** AI timeout hoặc trả kết quả không đầy đủ
- **THEN** attempt và câu trả lời vẫn được lưu, không công bố score cuối, có thể retry cùng attempt

#### Scenario: Consume lỗi sau AI thành công
- **WHEN** kết quả AI đã lưu nhưng Payment thiếu balance hoặc lỗi
- **THEN** giữ kết quả AI, không gọi AI lại câu đó, không công bố score/review cuối hoặc cập nhật completion

#### Scenario: Retry grading
- **WHEN** học sinh sở hữu attempt lỗi yêu cầu retry
- **THEN** hệ thống chỉ xử lý phần còn thiếu, không tạo attempt mới, không chấm lại kết quả hợp lệ và không trừ Credit trùng

### Requirement: Attempt start, resume và deadline
Start MUST kiểm tra quyền và số lượt, tạo tối đa một attempt đang làm trong đúng Quiz/context; attempt hiện hành còn hạn được resume. Backend xác định expiry từ start time và duration; sau deadline chỉ đáp án autosave hợp lệ trước hạn được dùng để auto-submit.

#### Scenario: Resume attempt hiện hành
- **WHEN** người học refresh hoặc start lại khi có attempt cùng context còn hạn
- **THEN** hệ thống trả attempt đó thay vì tạo attempt mới

#### Scenario: Đạt maxAttempts
- **WHEN** người học start attempt mới sau khi dùng hết lượt
- **THEN** start bị từ chối, còn resume và retry grading không tiêu thêm lượt

#### Scenario: Hết giờ với đáp án đã autosave
- **WHEN** attempt hết hạn và được phát hiện qua request
- **THEN** hệ thống auto-submit đáp án autosave trước deadline bằng cùng grading flow, ghi submittedAt theo deadline và tính lượt

#### Scenario: Submit sau deadline
- **WHEN** request đến sau deadline với câu trả lời mới chưa autosave
- **THEN** câu trả lời mới bị loại và không ghi đè snapshot autosave

### Requirement: Autosave không ghi đè bài đã nộp
Autosave MUST kiểm tra ownership, trạng thái và expiry; chỉ ghi khi có thay đổi và attempt còn làm. Submit, auto-submit và autosave đồng thời MUST NOT làm thay đổi đáp án đã khóa.

#### Scenario: Autosave payload lặp
- **WHEN** payload giống hệt dữ liệu đã lưu
- **THEN** hệ thống không ghi lại cùng payload

#### Scenario: Autosave đua với submit
- **WHEN** autosave đến sau khi attempt đã submitted hoặc expired
- **THEN** dữ liệu submitted không bị ghi đè

### Requirement: Attempt history và answer review theo snapshot
Học sinh MUST xem lịch sử attempts với trạng thái grading rõ ràng; pending/error MUST NOT hiển thị như 0 hoặc Failed. Review hoàn tất MUST dùng question snapshot và trả lời mọi câu, đáp án đúng/mẫu, points, correctness và AI feedback nếu có. Khi pending, không lộ score cuối, đáp án đúng hay feedback.

#### Scenario: Xem lịch sử pending
- **WHEN** attempt đang chờ AI hoặc Payment
- **THEN** lịch sử hiển thị trạng thái chờ/lỗi, không hiển thị score 0 hoặc Failed

#### Scenario: Xem review sau khi grading xong
- **WHEN** attempt đã hoàn tất grading và consume
- **THEN** review hiện question snapshot, câu bỏ trống, points đạt/tối đa, passingScore snapshot, kết quả Passed/Failed và AI feedback

#### Scenario: Quiz được chỉnh sửa sau attempt
- **WHEN** giáo viên đổi hoặc xóa câu hỏi sau attempt
- **THEN** review lịch sử tiếp tục hiển thị nội dung và kết quả theo snapshot cũ

### Requirement: Hành động history, xem kết quả và làm lại Quiz
History MUST giữ từng lượt với thời gian, điểm, trạng thái và đánh dấu điểm cao nhất đã chấm trong đúng scope. Details dùng attempt ID trên trang kết quả hiện có. View results/Details MUST NOT tạo attempt. Retake MUST giữ learning scope.

#### Scenario: Xem attempt từ history
- **WHEN** người học chọn Details cho một attempt
- **THEN** trang kết quả hiện có tải đúng attempt ID và Back trở về đúng workspace ban đầu

#### Scenario: Làm lại Quiz allocation
- **WHEN** người học Retake Quiz trong một allocation/activity
- **THEN** attempt mới giữ allocationId và logicalActivityId đó

#### Scenario: Result cũ và attempt đang làm
- **WHEN** đã có result và attempt cùng scope còn đang làm
- **THEN** UI hiển thị đồng thời View results và Resume quiz, Resume trả attempt hiện hữu

#### Scenario: Kết quả, giới hạn lượt và pending grading
- **WHEN** quiz có result, đã hết lượt, hoặc đang chờ AI/Credit
- **THEN** UI lần lượt cho View results cùng Retake khi còn lượt, chỉ View results khi hết lượt, hoặc Pending grading không cho tạo lượt mới

#### Scenario: Xem Details từ history
- **WHEN** học sinh mở Details cho một attempt trong lịch sử
- **THEN** trang kết quả hiện có tải đúng attempt ID, không tạo attempt mới, và Back trở về đúng workspace ban đầu

#### Scenario: Retake giữ learning scope
- **WHEN** học sinh Retake một Quiz thuộc allocation và logical activity cụ thể
- **THEN** lượt mới giữ nguyên allocationId và logicalActivityId

#### Scenario: Có kết quả trước và attempt đang làm
- **WHEN** học sinh có kết quả đã chấm và một attempt cùng scope còn đang làm
- **THEN** UI hiển thị đồng thời View results và Resume quiz; Resume trả lại attempt hiện hữu

### Requirement: Quyền xem attempt giới hạn theo người học và lớp
Học sinh MUST chỉ xem và retry bài của mình. Giáo viên MUST chỉ xem attempt trong allocation/Class mà họ quản lý; không cần là tác giả Quiz. Giáo viên MUST NOT xem bài tự học riêng tư hoặc allocation ngoài quyền.

#### Scenario: Giáo viên quản lý allocation
- **WHEN** giáo viên quản lý Class mở chi tiết attempt thuộc Quiz được giao ở Class đó
- **THEN** hệ thống cho xem chi tiết kể cả khi giáo viên không tạo Quiz

#### Scenario: Giáo viên ngoài allocation
- **WHEN** giáo viên mở attempt của allocation khác hoặc attempt self-study
- **THEN** backend từ chối truy cập

#### Scenario: Học sinh mở attempt người khác
- **WHEN** học sinh xem hoặc retry attempt không thuộc mình
- **THEN** backend từ chối truy cập

### Requirement: Quiz completion dùng kết quả hoàn tất trong đúng scope
Best Score MUST chỉ tính attempts đã grading và consume hoàn tất. Completion MUST dựa trên `isPassed` đã lưu theo passingScore snapshot của mỗi attempt; attempt điểm thấp hơn không thu hồi completion. Self-study và public roadmap dùng cùng personal scope theo user và roadmap; mỗi allocation là scope riêng.

#### Scenario: Điểm chạm ngưỡng snapshot
- **WHEN** attempt hoàn tất có score bằng hoặc cao hơn passingScore lúc bắt đầu
- **THEN** attempt passed và có thể thỏa Quiz Completion trong scope của nó

#### Scenario: Attempt pending hoặc consume lỗi
- **WHEN** attempt chưa hoàn tất grading hoặc chưa consume Credit thành công
- **THEN** attempt không ảnh hưởng Best Score hoặc completion

#### Scenario: Attempt mới điểm thấp hơn
- **WHEN** người học đã đạt completion rồi hoàn tất một attempt điểm thấp hơn
- **THEN** completion vẫn giữ và Best Score tiếp tục là score cao nhất

#### Scenario: Tách scope lớp và tự học
- **WHEN** cùng học sinh có kết quả self-study và trong Class A, Class B
- **THEN** mỗi scope chỉ dùng attempts thuộc đúng scope đó

#### Scenario: Đổi passingScore
- **WHEN** giáo viên đổi passingScore sau một attempt đã hoàn tất
- **THEN** kết quả Passed/Failed lịch sử không thay đổi
