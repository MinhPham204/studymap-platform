# Tasks

## 1. Hợp đồng vị trí và backend dùng chung

- [x] 1.1 (A, F04–F05; `roadmap-service`) Mở rộng tạo/gắn Draft cho ma trận scope: Quiz ROADMAP/NODE, Assignment/Flashcard ROADMAP, kiểm tra quyền và nodeId; giữ đọc attachment node legacy; xác minh bằng test service/controller cho hợp lệ, sai loại/scope/quyền, retry và không có asset/attachment mồ côi.
- [x] 1.2 (A, F04–F05; `roadmap-service`) Đồng bộ class placement và tạo activity riêng lớp với ma trận scope mới, giữ placement node legacy; xác minh bằng test cho ROADMAP/QUIZ NODE, allocation sai quyền, override và kết quả cũ.
- [x] 1.3 (A, F04–F05; `roadmap-service`) Rà Publish, duplication, usage, Replace, notification và learner lookup để ROADMAP là vị trí hợp lệ, giữ scope/logical identity và snapshot; xác minh bằng test đối chiếu Draft/Published, hai roadmap dùng cùng asset, thay một attachment, lịch sử và trường hợp node legacy.

## 2. Quiz và bộ câu hỏi thống nhất

- [x] 2.1 (A, F04–F05; `memap-frontend`) Xác định model form và adapter Quiz Questions API/working copy, bảo toàn dữ liệu copy cũ; xác minh bằng test chuyển đổi cho Multiple Choice, True/False, Short Answer.
- [x] 2.2 (A, F04–F05; `memap-frontend`) Dùng một validator câu hỏi, chặn danh sách rỗng và lỗi theo trường, đồng bộ đáp án khi sửa lựa chọn đúng; xác minh bằng test logic từng loại và trường hợp sai.
- [x] 2.3 (A, F04–F05; `memap-frontend`) Dùng chung dialog Quiz ở Library, roadmap Draft và node Draft; Continue chưa tạo asset, Save câu hỏi đầu gắn đúng ROADMAP/NODE hoặc chỉ lưu Library; xác minh bằng test luồng thành công, bỏ dở, lỗi request, quyền/ngữ cảnh và typecheck.
- [x] 2.4 (A, F04–F05; `memap-frontend`) Dùng `QuestionEditor` làm chuẩn cho Quiz mới và `Edit your copy`, hỗ trợ Short Answer và giữ knowledge check mode; xác minh bằng test logic form/copy và typecheck/build.

## 3. New Assignment và bỏ lịch cấp asset

- [x] 3.1 (A, F04–F05; `roadmap-service`) Bổ sung lưu Assignment nội dung hợp lệ cùng attachment ROADMAP vào Draft được chọn theo request ID; không yêu cầu Start/End ở asset mới, giữ ngày legacy khi sửa/copy nội dung khác; xác minh bằng test giao dịch, validation, quyền, retry và legacy.
- [x] 3.2 (A, F04–F05; `memap-frontend`) Library chọn roadmap và editor dùng roadmap hiện tại trong cùng dialog nổi; Continue mở trang soạn một Assignment nhưng chưa tạo asset; xác minh bằng test logic ngữ cảnh, điều hướng, bỏ dở và không gọi API tạo ở bước dialog.
- [x] 3.3 (A, F04–F05; `memap-frontend`) Trang soạn một Assignment dùng tên, yêu cầu bài tập, kiểu nộp và tài liệu tùy chọn; Save đầu mới tạo asset trong thư viện và gắn ROADMAP, không điều hướng tới workspace danh sách; xác minh bằng test validation, Save thành công/lỗi và đúng roadmap.
- [x] 3.4 (A, F04–F05; `memap-frontend`) Bỏ Start/End khỏi form tạo/sửa Assignment và Assignment workspace; xử lý thống kê Active/Closed đang phụ thuộc ngày asset bằng dữ liệu trạng thái thật hoặc bỏ chỉ số, giữ đọc lịch sử legacy và không quyết định D14; xác minh bằng test logic trạng thái với ngày rỗng/legacy và typecheck.

## 4. Flashcard lưu cùng thẻ đầu tiên

- [x] 4.1 (A, F04–F05; `roadmap-service`) Bổ sung API tạo Flashcard set với ít nhất một thẻ đủ hai mặt và attachment ROADMAP trong một giao dịch/idempotency; xác minh bằng test danh sách rỗng, thẻ sai, quyền roadmap, retry và lỗi không sinh set rỗng.
- [x] 4.2 (A, F04–F05; `memap-frontend`) Dùng chung dialog Flashcard: Library chọn roadmap, editor dùng roadmap đang mở; Continue chỉ mang metadata/ngữ cảnh sang trang một set; xác minh bằng test logic điều hướng, bỏ dở và không tạo asset trước Save.
- [x] 4.3 (A, F04–F05; `memap-frontend`) Trang một set biên tập thẻ tạm, Save đầu yêu cầu thẻ hợp lệ rồi gắn đúng roadmap; bỏ roadmap selector, `Create set`, cột `Flashcard sets`, bộ lọc ngày, dùng `Chưa lưu` trước Save và `createdAt` server sau Save; xác minh bằng test logic Save/lỗi/route/legacy và typecheck.

## 5. Editor, Library và màn người học theo scope

- [x] 5.1 (A, F04–F05; `memap-frontend`) Đặt nút **Roadmap Kit** cạnh tên roadmap trong `EditorHeader`, mở panel riêng cho Quiz/Assignment/Flashcard cấp roadmap với Create và Add from library từng loại; giữ **Learning resources** dành cho file, còn node workspace chỉ tạo/tìm/gắn Quiz mới; xác minh bằng test logic điểm vào, tìm/gắn, scope payload và giữ attachment node legacy ở chế độ xem.
- [x] 5.2 (A, F04–F05; `memap-frontend`) Đồng bộ Content Library khi tạo/gắn/dùng lại: Assignment/Flashcard chọn roadmap và gắn ROADMAP, Quiz gắn ROADMAP hoặc NODE, bỏ nhãn ROADMAP là “legacy unplaced”; xác minh bằng test quyền, chọn đích, hai roadmap dùng cùng asset và Replace giữ scope.
- [x] 5.3 (A, F04–F05; `memap-frontend`) Hiển thị Published ROADMAP activity trong tổng quan và Learning Kit cho giáo viên/người học, không cộng Assignment/Flashcard cấp roadmap vào tiến độ node; vẫn hiển thị node legacy và class placement đúng allocation; xác minh bằng test projection/filter/count/permission với ROADMAP, NODE và legacy.
- [x] 5.4 (A, F04–F05; `memap-frontend`) Hoàn thiện dialog, trang soạn và khu vực roadmap theo `DESIGN.md`, token light/dark, responsive, hierarchy, focus và hover; xác minh bằng rà soát mã component/CSS. Không yêu cầu kiểm thử giao diện bằng trình duyệt hoặc ảnh chụp.

## 6. Open và Copy thống nhất cách trình bày

- [x] 6.1 (A, F04–F05; `memap-frontend`) Tách phần trình bày Quiz/Assignment/Flashcard dùng chung cho Create/Copy/Open với mode chỉ xem rõ ràng; xác minh bằng typecheck và test logic không có input/nút Save hoặc mutation ở Open.
- [x] 6.2 (A, F04–F05; `memap-frontend`) Open đúng asset, chỉ có Back và Copy to edit làm hành động điều hướng chính; Copy mở working copy độc lập, Save copy không tự thay nơi gắn; xác minh bằng test dữ liệu ba loại, quyền/lỗi, điều hướng và nguồn không đổi.

## 7. Kiểm tra tích hợp và báo cáo

- [x] 7.1 (A, F04–F05; `memap-frontend`, `roadmap-service`) Chạy kiểm tra logic, typecheck/build và backend test phù hợp, đối chiếu spec cho Library/editor/class/learner/legacy; ghi lệnh và PASS/FAIL/NOT RUN, ghi kiểm thử giao diện là NOT RUN theo yêu cầu.
- [x] 7.2 (A, F04–F05) Tạo `openspec/changes/unify-quiz-question-editor/implementation-report.md` sau triển khai, ghi repo/file sửa, hành vi đã xác minh, kết quả kiểm tra, giới hạn và bàn giao; xác minh file tồn tại và nội dung khớp thực tế trước khi đánh dấu hoàn thành. Không cần B/C review theo quyết định chủ dự án.
