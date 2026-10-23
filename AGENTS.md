# MeMap / StudyMap — hướng dẫn làm việc với Codex

## Bắt đầu một task

- Viết trao đổi và tài liệu bằng tiếng Việt; giữ tên code/API bằng tiếng Anh.
- Xác định yêu cầu là khảo sát, lập proposal, thiết lập quy trình hay triển khai. Yêu cầu chỉ lập kế hoạch/rules không cho phép triển khai tính năng.
- Đọc `docs/codex/README.md`, phần task trong `docs/TEAM_PLANS.md`, phase và quyết định nghiệp vụ liên quan. Chỉ đọc thêm phần cần thiết cho thay đổi.
- Xác định owner A/B/C, task nhóm, OpenSpec change nếu có, repo bị tác động và reviewer. Không suy đoán người dùng là A nếu chưa biết.
- Trước khi sửa một submodule, đọc `AGENTS.md` tại submodule đó; không giả định Codex đã tự nạp file con khi phiên bắt đầu ở repo tổng.
- Giữ các thay đổi có sẵn của người khác; kiểm tra trạng thái repo tổng và các submodule bị tác động trước khi sửa.

## Nguồn thông tin

- Phạm vi nghiệp vụ: `docs/business/MEMAP_FEATURES_BUSINESS_REQUIREMENTS.md`. Mục 12 là tùy chọn, không tự đưa vào nghiệm thu.
- Quyết định đã xác nhận và câu hỏi còn OPEN: `docs/implementation-plan/DECISIONS.md`. Không tự chọn ngưỡng điểm, quy tắc deadline, nguồn video hay cách kế thừa kết quả thay chủ dự án.
- Phân công: `docs/TEAM_PLANS.md`; Community thuộc B. File phase gốc còn ghi C không thay đổi phân công này.
- Phụ thuộc và nghiệm thu: `docs/implementation-plan/PHASE-*.md`, `ACCEPTANCE.md`.
- Hành vi hiện tại phải đối chiếu mã/test/cấu hình. Kế hoạch tương lai không phải chứng nhận tính năng đang tồn tại. Khi các nguồn mâu thuẫn về hành vi, nêu rõ và làm phần không phụ thuộc trước.

## Phân công và kiến trúc

- A: roadmap/editor/version/resource/video, so sánh/export, migration. Đọc `docs/codex/TEAM_A.md`.
- B: AI knowledge check, assessment/result, My Learning, chỉ số điểm/câu hỏi, Community. Đọc `docs/codex/TEAM_B.md`.
- C: class/member/group/allocation/deadline, completion/dashboard/alert. Đọc `docs/codex/TEAM_C.md`.
- Mỗi owner làm trọn API/UI/kiểm thử/tài liệu. Reviewer chính: C review A; A review B; B review C. Người tiêu thụ hợp đồng dùng chung cùng review khi cần.
- Dùng service hiện hữu; learning là module trong `roadmap-service`. Không tự tạo Learning/Class/Community microservice hoặc tái cấu trúc toàn bộ service.
- Thống nhất version/source/allocation/result theo `docs/codex/CONTRACTS.md` trước khi ghép. Tên trường trong tài liệu chưa chốt không phải schema đã triển khai.
- Theo cấu trúc, mapper, API response và lỗi của service bị sửa. Không áp đặt MapStruct, manual mapping, Flyway, `/api/v1/` hay Clean Architecture lên mọi service.
- Service sở hữu dữ liệu của mình; tích hợp mới dùng API/sự kiện đã thống nhất. Không mở rộng truy cập DB chéo. Các luồng legacy/Hocuspocus hiện có cần chuyển đổi riêng, không tự xóa trong task khác.

## OpenSpec

- Dùng một OpenSpec root tại repo tổng. Không tự khởi tạo OpenSpec riêng trong submodule.
- Quy trình: explore khi cần → propose → người dùng yêu cầu apply → kiểm thử/review → archive khi được yêu cầu. Dùng các skill OpenSpec đã cài và instructions của CLI.
- Tạo change bằng CLI; không tự dựng thư mục change thiếu metadata. Một change có một kết quả rõ và một owner chính, có thể gồm các task tích hợp được giao rõ.
- Gắn task nhóm/Fxx, owner/reviewer, repo bị tác động, phụ thuộc và quyết định OPEN vào artifacts phù hợp. Không đọc trạng thái artifact `done` như bằng chứng tính năng đã xong.
- Chỉ apply task trong phạm vi người dùng giao. Chỉ đánh dấu checkbox sau khi thực hiện và kiểm chứng yêu cầu task; không đánh dấu test chưa chạy là đạt.
- Rules/config là hướng dẫn cho agent, không phải cơ chế cưỡng chế quyền owner, chất lượng code hay trạng thái review.

## Git, môi trường và xác minh

- Đây là repo tổng với Git submodule. Commit file trong repo sở hữu nó; không gom thay đổi của người khác hoặc tự đổi branch/con trỏ submodule ngoài phạm vi.
- Không tự commit, push, merge, deploy, archive hoặc sửa dữ liệu thật chỉ vì task code đã xong. Khi người dùng giao rõ hành động đó, làm trong phạm vi đã giao.
- Không ghi secret vào code/docs/log; dùng tên biến và dữ liệu giả. Không in `.env` hoặc kết quả Compose đã nội suy secret. Việc thêm ignore không xóa các `.env` đã tracked.
- Không chạy seed/migration vào DB đang dùng thật. Kiểm thử tích hợp phải xác định môi trường thử; dừng writer realtime/cutover thực hiện theo Phase 5 đã thống nhất.
- Chạy kiểm tra phù hợp theo `docs/codex/VERIFICATION.md`; không bỏ test lỗi chỉ để làm xanh kết quả. Phân biệt lỗi baseline với lỗi mới.
- Kết thúc phiên: task/change, repo/file sửa, lệnh kiểm tra và PASS/FAIL/NOT RUN, quyết định còn thiếu, việc bàn giao. Không báo fixture hoặc health UP là E2E đã đạt.
