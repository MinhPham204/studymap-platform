# Tasks

Owner chính A / A3, F01, Phase 2. Repo: `memap-frontend`, `docs`, OpenSpec root. Theo yêu cầu chủ dự án, không cần B/C review và không chạy UI test cho change này. Phụ thuộc Published-current A1 và tài liệu node A3. Giữ thay đổi chưa commit của người khác; không reset DB hoặc migration graph trong change này.

## 1. Lịch sử học tập đúng nghĩa

- [x] 1.1 Đổi Learning History của khu Focus thành Focus Session History và Session Snapshot thành Study Overview; phân biệt Current progress với Latest focus session trong UI và empty state.
- [x] 1.2 Cô lập local Focus history bằng learner ID + roadmap ID, giới hạn và nhãn local rõ ràng; kiểm tra chuyển tài khoản/cùng roadmap, tải lại, xóa lịch sử và không đọc nhầm key roadmap-only cũ.
- [x] 1.3 Rà copy và đường dẫn lịch sử kết quả quiz/submission: bỏ lời hứa full graph Version History/picker; giữ version identity chỉ ở record thật sự có, không tạo version ID giả. Cập nhật user manual 04/05/06 và tài liệu API liên quan nếu hợp đồng hiển thị đổi.

## 2. Mục lục tài liệu Published

- [x] 2.1 Thiết kế lại modal Roadmap resources với header, count, search, nhóm theo node, metadata (kind/purpose/required/order) và hành động Open node riêng với Preview/Download/Open link; không lưu nguồn dữ liệu thứ hai.
- [x] 2.2 Giữ cùng Published graph và URL/permission helper với panel node; xác minh focus/open đúng node, thứ tự tài liệu, public/private, link không hợp lệ và file không hỗ trợ preview bằng code review/kiểm tra phù hợp.
- [x] 2.3 Bắt buộc theo `memap-frontend/.github/instructions/typography.instructions.md`, `color-palette.instructions.md` và component hiện có trên toàn bộ UI của change để đồng nhất project; ưu tiên hover, giữ focus-visible/touch, keyboard Escape, đóng modal, scroll và bố cục mobile; empty/no-result/loading/error states rõ ràng. Xác minh bằng code review, không chạy UI test.

## 3. Xác minh và bàn giao

- [x] 3.1 Chạy type-check/build tại `memap-frontend`, kiểm tra tài liệu và OpenSpec strict; ghi PASS/FAIL/NOT RUN trung thực. UI test **NOT RUN** theo yêu cầu.
- [x] 3.2 Đối chiếu code và checklist của change; ghi B/C review **NOT REQUIRED** theo yêu cầu, không chờ review để hoàn thành.
- [x] 3.3 Sau khi mọi task triển khai hoàn thành, bắt buộc tạo `docs/implementation-plan/CLARIFY-LEARNER-HISTORY-AND-RESOURCES-REPORT.md` ghi nguồn dữ liệu, file/repo sửa, lệnh kiểm tra và PASS/FAIL/NOT RUN, giới hạn local history, quyết định còn thiếu, B/C review NOT REQUIRED, UI test NOT RUN và bàn giao. Chỉ đánh dấu task này sau khi file tồn tại. Chỉ archive khi được yêu cầu.




