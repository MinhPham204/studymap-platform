# StudyMap — hướng dẫn làm việc với Codex

## Bắt đầu một task

- Viết trao đổi và tài liệu bằng tiếng Việt; giữ tên code/API bằng tiếng Anh.
- Xác định yêu cầu là khảo sát, lập proposal, thiết lập quy trình hay triển khai. Yêu cầu chỉ lập kế hoạch/rules không cho phép triển khai tính năng.
- Đọc `studymap-docs/codex/README.md`, phần task trong `studymap-docs/TEAM_PLANS.md`, phase và quyết định nghiệp vụ liên quan. Chỉ đọc thêm phần cần thiết cho thay đổi.
- Xác định owner A/B/C, task nhóm, OpenSpec change nếu có, repo bị tác động và reviewer. Không suy đoán người dùng là A nếu chưa biết.
- Trước khi sửa một submodule, đọc `AGENTS.md` tại submodule đó; không giả định Codex đã tự nạp file con khi phiên bắt đầu ở repo tổng.
- Giữ các thay đổi có sẵn của người khác; kiểm tra trạng thái repo tổng và các submodule bị tác động trước khi sửa.
- Trước khi chỉnh sửa, xác định rõ phạm vi được phép thay đổi. Không coi một yêu cầu triển khai feature là quyền refactor toàn bộ khu vực code liên quan.

## Nguồn thông tin

- Phạm vi nghiệp vụ: `studymap-docs/business/MEMAP_FEATURES_BUSINESS_REQUIREMENTS.md`. Mục 12 là tùy chọn, không tự đưa vào nghiệm thu.
- Quyết định đã xác nhận và câu hỏi còn OPEN: `studymap-docs/implementation-plan/DECISIONS.md`. Không tự chọn ngưỡng điểm, quy tắc deadline, nguồn video hay cách kế thừa kết quả thay chủ dự án.
- Phân công: `studymap-docs/TEAM_PLANS.md`; Community thuộc B. File phase gốc còn ghi C không thay đổi phân công này.
- Phụ thuộc và nghiệm thu: `studymap-docs/implementation-plan/PHASE-*.md`, `ACCEPTANCE.md`.
- Hành vi hiện tại phải đối chiếu mã/test/cấu hình. Kế hoạch tương lai không phải chứng nhận tính năng đang tồn tại. Khi các nguồn mâu thuẫn về hành vi, nêu rõ và làm phần không phụ thuộc trước.

## Phân công và kiến trúc

- A: roadmap/editor/version/resource/video, so sánh/export, migration. Đọc `studymap-docs/codex/TEAM_A.md`.
- B: AI knowledge check, assessment/result, My Learning, chỉ số điểm/câu hỏi, Community. Đọc `studymap-docs/codex/TEAM_B.md`.
- C: class/member/group/allocation/deadline, completion/dashboard/alert. Đọc `studymap-docs/codex/TEAM_C.md`.
- Mỗi owner làm trọn API/UI/kiểm thử/tài liệu. Reviewer chính: C review A; A review B; B review C. Người tiêu thụ hợp đồng dùng chung cùng review khi cần.
- Dùng service hiện hữu; learning là module trong `roadmap-service`. Không tự tạo Learning/Class/Community microservice hoặc tái cấu trúc toàn bộ service.
- Thống nhất version/source/allocation/result theo `studymap-docs/codex/CONTRACTS.md` trước khi ghép. Tên trường trong tài liệu chưa chốt không phải schema đã triển khai.
- Theo cấu trúc, mapper, API response và lỗi của service bị sửa. Không áp đặt MapStruct, manual mapping, Flyway, `/api/v1/` hay Clean Architecture lên mọi service.
- Service sở hữu dữ liệu của mình; tích hợp mới dùng API/sự kiện đã thống nhất. Không mở rộng truy cập DB chéo. Các luồng legacy/Hocuspocus hiện có cần chuyển đổi riêng, không tự xóa trong task khác.

## Giao diện và chuyển động

- Dùng animation **Directional Slide** khi chuyển tab.
- Dùng animation **Fade Through** khi chuyển trang.
- Dùng animation **Origin-based Scale** khi mở modal.
- Component có đổ bóng cần có trạng thái hover phù hợp.
- Các vùng expand/collapse, đặc biệt outline, cần trượt lên/xuống mượt khi mở và đóng; tôn trọng reduced motion.

## Code Reuse và bảo vệ code hiện có

### 1. Bắt buộc khảo sát trước khi viết code

Trước khi tạo mới hoặc sửa một class, interface, function, method, component, service hoặc utility:

- Tìm kiếm trong codebase xem đã có implementation tương đương hoặc có thể tái sử dụng hay chưa.
- Sử dụng CodeGraph MCP để tìm symbol liên quan, callers, callees, dependencies và quan hệ giữa các module.
- Đọc source code thực tế của các implementation liên quan. Không chỉ dựa vào tên class/function hoặc kết quả từ CodeGraph.
- Tìm kiếm trong các service, frontend application và Git submodule có liên quan.
- Kiểm tra các interface, abstraction, shared utility và implementation pattern đang được dự án sử dụng.
- Đối chiếu implementation hiện tại với yêu cầu mới để xác định có thể reuse trực tiếp, mở rộng hay cần tạo mới.

Không được mặc định tạo class/function mới chỉ vì cách triển khai mới có vẻ đơn giản hơn.

### 2. Ưu tiên tái sử dụng

Thứ tự ưu tiên khi triển khai:

1. Tái sử dụng implementation hiện có nếu đáp ứng yêu cầu.
2. Mở rộng implementation hiện có nếu có thể thực hiện an toàn và tương thích ngược.
3. Composition hoặc adapter nếu cần kết nối các implementation hiện có.
4. Tạo implementation mới khi các lựa chọn trên không phù hợp.

Khi tạo class/function/component mới:

- Phải giải thích tại sao code hiện có không thể đáp ứng yêu cầu.
- Tránh tạo logic nghiệp vụ trùng lặp.
- Không tạo thêm service, manager, helper, wrapper hoặc abstraction không cần thiết.
- Không tạo nhiều implementation cho cùng một nghiệp vụ nếu chưa có lý do kiến trúc rõ ràng.
- Tuân thủ naming convention, cấu trúc và coding style hiện có.

### 3. Bảo vệ shared code

Không tự ý thay đổi các class, function, method, interface hoặc component đang được nhiều nơi sử dụng mà chưa khảo sát phạm vi ảnh hưởng.

Trước khi sửa shared code, phải:

1. Xác định tất cả callers/usages có thể tìm được.
2. Dùng CodeGraph để phân tích incoming dependencies và impact scope.
3. Kiểm tra source code tại các call sites quan trọng.
4. Xác định hành vi hiện tại và contract mà các callers đang phụ thuộc.
5. Kiểm tra các module, service và frontend có liên quan.
6. Đánh giá backward compatibility và regression risk.

Nguyên tắc:

- Không thay đổi public method signature hoặc contract chỉ vì thuận tiện cho implementation mới.
- Không làm thay đổi hành vi hiện tại của callers không nằm trong phạm vi yêu cầu.
- Không xóa, đổi tên, thay thế hoặc di chuyển implementation dùng chung nếu chưa có lý do và đánh giá ảnh hưởng.
- Ưu tiên mở rộng tương thích ngược thay vì phá vỡ implementation đang hoạt động.
- Không sửa logic của shared code chỉ để đáp ứng một use case mới nếu có thể giải quyết bằng extension hoặc specialized implementation.

Nếu cần thay đổi hành vi, public contract hoặc shared implementation có ảnh hưởng đến nhiều callers:

- Giải thích tại sao không thể giải quyết bằng reuse hoặc extension.
- Liệt kê các callers và module bị ảnh hưởng.
- Nêu rõ hành vi trước và sau thay đổi.
- Đề xuất phạm vi sửa nhỏ nhất.
- Đánh giá backward compatibility, migration và regression risk.
- Chờ người dùng phê duyệt trước khi thực hiện thay đổi có khả năng phá vỡ contract hoặc ảnh hưởng ngoài phạm vi đã duyệt.

Không cấm tuyệt đối việc sửa shared code. Các bug fix hoặc thay đổi tương thích ngược vẫn được thực hiện khi đã xác minh đầy đủ ảnh hưởng và nằm trong phạm vi được giao.

### 4. Không refactor ngoài phạm vi

- Không refactor code chỉ vì cho rằng có cách viết đẹp hơn.
- Không thay đổi kiến trúc hoặc module boundary khi task không yêu cầu.
- Không rewrite implementation đang hoạt động chỉ để đồng nhất coding style.
- Không thay đổi các file không liên quan.
- Không kết hợp bug fix, cleanup và feature mới thành một thay đổi lớn nếu chúng có thể tách riêng.
- Nếu phát hiện cơ hội refactor, ghi nhận thành đề xuất riêng và chờ yêu cầu thực hiện.

### 5. Nguyên tắc thay đổi tối thiểu

- Chỉ sửa những gì cần thiết để đáp ứng yêu cầu đã duyệt.
- Giữ nguyên hành vi hiện tại nếu không có yêu cầu thay đổi.
- Ưu tiên thay đổi nhỏ, tập trung và có thể review độc lập.
- Không tạo abstraction mang tính suy đoán cho những nhu cầu chưa tồn tại.
- Không mở rộng phạm vi sang module khác chỉ vì phát hiện cơ hội cải thiện.

## CodeGraph và Impact Analysis

### Trước khi sửa code

- Sử dụng CodeGraph MCP để xác định symbol và dependency liên quan.
- Kiểm tra callers, callees và các thành phần phụ thuộc vào symbol dự kiến sửa.
- Xác định các module/submodule có khả năng bị ảnh hưởng.
- Kiểm tra trạng thái đồng bộ của CodeGraph khi kết quả có dấu hiệu cũ hoặc không đầy đủ.
- Đọc source code thực tế để xác minh các quan hệ quan trọng.
- Nếu không tìm được thông tin đầy đủ, phải bổ sung source search thay vì suy đoán.

### Phân tích các dependency ngoài static graph

Không coi CodeGraph là nguồn duy nhất để xác định toàn bộ dependency runtime.

Khi task liên quan, phải kiểm tra thêm:

- REST API và HTTP client.
- gRPC service và client.
- RabbitMQ exchange, queue, routing key và event consumer.
- Event-driven communication.
- Database schema và query.
- Shared DTO, serialization và message contract.
- Reflection, dependency injection và configuration-based dependency.
- Environment variables và deployment configuration.
- Frontend API clients và các thành phần phụ thuộc.

### Sau khi sửa code

- Kiểm tra lại các symbol đã thay đổi.
- Xác minh các callers cũ vẫn tương thích.
- Kiểm tra các module phụ thuộc.
- Chạy test và build phù hợp.
- Nếu phát hiện ảnh hưởng ngoài dự kiến, phải báo cáo và dừng mở rộng phạm vi.

## OpenSpec

- Dùng một OpenSpec root tại repo tổng. Không tự khởi tạo OpenSpec riêng trong submodule.
- Quy trình: explore khi cần → propose → người dùng yêu cầu apply → kiểm thử/review → archive khi được yêu cầu. Dùng các skill OpenSpec đã cài và instructions của CLI.
- Tạo change bằng CLI; không tự dựng thư mục change thiếu metadata. Một change có một kết quả rõ và một owner chính, có thể gồm các task tích hợp được giao rõ.
- Gắn task nhóm/Fxx, owner/reviewer, repo bị tác động, phụ thuộc và quyết định OPEN vào artifacts phù hợp. Không đọc trạng thái artifact `done` như bằng chứng tính năng đã xong.
- Chỉ apply task trong phạm vi người dùng giao. Chỉ đánh dấu checkbox sau khi thực hiện và kiểm chứng yêu cầu task; không đánh dấu test chưa chạy là đạt.
- Rules/config là hướng dẫn cho agent, không phải cơ chế cưỡng chế quyền owner, chất lượng code hay trạng thái review.

### 1. Phân tách Planning và Implementation

Không mặc định việc tạo một OpenSpec change đồng nghĩa với việc được phép implement toàn bộ change.

Phải phân biệt rõ:

- Explore: Khảo sát yêu cầu và codebase, không sửa source code.
- Propose: Tạo proposal, design, specs và tasks, không implement feature.
- Review plan: Phân tích tính đầy đủ, dependency, code reuse và phạm vi thay đổi, không implement.
- Apply: Chỉ triển khai task hoặc nhóm task mà người dùng đã giao rõ.
- Verify: Kiểm thử, review diff và xác minh kết quả.
- Archive: Chỉ thực hiện khi người dùng yêu cầu.

Yêu cầu khảo sát, proposal, review hoặc lập kế hoạch không cho phép tự động chuyển sang apply.

### 2. Chia nhỏ implementation tasks

Với OpenSpec change có nhiều task:

- Không triển khai toàn bộ change trong một lần mặc định.
- Ưu tiên triển khai một task độc lập và có thể review tại một thời điểm.
- Mỗi task cần có mục tiêu, phạm vi, acceptance criteria và cách kiểm thử rõ ràng.
- Xác định dependencies giữa các task và thứ tự triển khai.
- Ghi rõ repo, module và file dự kiến bị tác động.
- Ghi rõ code hiện có sẽ được reuse.
- Ghi rõ class/function mới dự kiến tạo và lý do.
- Ghi rõ shared code cần sửa và các callers có thể bị ảnh hưởng.

Nếu task quá lớn, tiếp tục chia thành các phần nhỏ hơn trước khi triển khai.

Không chia nhỏ máy móc đến mức tạo quá nhiều task không có giá trị review độc lập.

### 3. Approval trước khi triển khai

Khi người dùng yêu cầu lập kế hoạch hoặc review OpenSpec:

- Trình bày danh sách task và dependency.
- Đưa ra phạm vi implementation dự kiến.
- Nêu rõ các shared implementation có khả năng phải thay đổi.
- Chỉ ra các quyết định nghiệp vụ còn OPEN.
- Chờ người dùng chọn task hoặc nhóm task để triển khai.

Khi người dùng yêu cầu apply một task cụ thể:

- Chỉ triển khai task được giao.
- Không tự động chuyển sang task tiếp theo.
- Không tự mở rộng phạm vi sang các task liên quan nhưng chưa được giao.
- Nếu phát hiện task cần thay đổi contract hoặc dependency ngoài phạm vi được duyệt, phải dừng và báo cáo.

### 4. Cập nhật trạng thái OpenSpec

- Chỉ đánh dấu task hoàn thành khi implementation và verification tương ứng đã thực sự thực hiện.
- Không đánh dấu các task phụ thuộc chưa triển khai là hoàn thành.
- Không đánh dấu toàn bộ change là complete khi chỉ hoàn thành một phần.
- Không tự sửa specs hoặc design để hợp thức hóa implementation không đúng yêu cầu.
- Nếu phát hiện yêu cầu hoặc thiết kế cần thay đổi, báo cáo và cập nhật artifact theo phạm vi được người dùng duyệt.
- Không archive change khi chưa được yêu cầu.

## Git, môi trường và xác minh

- Đây là repo tổng với Git submodule. Commit file trong repo sở hữu nó; không gom thay đổi của người khác hoặc tự đổi branch/con trỏ submodule ngoài phạm vi.
- Không tự commit, push, merge, deploy, archive hoặc sửa dữ liệu thật chỉ vì task code đã xong. Khi người dùng giao rõ hành động đó, làm trong phạm vi đã giao.
- Không ghi secret vào code/docs/log; dùng tên biến và dữ liệu giả. Không in `.env` hoặc kết quả Compose đã nội suy secret. Việc thêm ignore không xóa các `.env` đã tracked.
- Không chạy seed/migration vào DB đang dùng thật. Kiểm thử tích hợp phải xác định môi trường thử; dừng writer realtime/cutover thực hiện theo Phase 5 đã thống nhất.
- Chạy kiểm tra phù hợp theo `studymap-docs/codex/VERIFICATION.md`; không bỏ test lỗi chỉ để làm xanh kết quả. Phân biệt lỗi baseline với lỗi mới.
- Trước và sau khi triển khai, kiểm tra Git diff để xác định chính xác những file đã thay đổi.
- Với Git submodule, kiểm tra riêng trạng thái và diff trong từng repository bị tác động. Không coi việc root chỉ thay đổi submodule pointer là đã review đầy đủ source code bên trong.
- Không tự ý discard, reset, checkout hoặc ghi đè những thay đổi local chưa thuộc phạm vi task.

## Báo cáo cuối task

Kết thúc mỗi task phải báo cáo:

1. Task/OpenSpec change đã xử lý.
2. Phạm vi implementation thực tế.
3. Các repository và file đã thêm, sửa, xóa.
4. Các class/function/component hiện có đã tái sử dụng.
5. Các class/function/component mới được tạo và lý do cần tạo.
6. Các shared implementation đã sửa và lý do.
7. Callers, dependencies và module có khả năng bị ảnh hưởng.
8. Kết quả kiểm thử và build: PASS / FAIL / NOT RUN.
9. Những thay đổi chưa được kiểm chứng và rủi ro còn lại.
10. Quyết định còn thiếu và task tiếp theo cần người dùng duyệt.

Không báo fixture hoặc health UP là E2E đã đạt.

Không tự động tiếp tục task tiếp theo sau khi báo cáo. Chờ người dùng review và giao việc tiếp theo.
