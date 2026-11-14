# Tasks

## 1. Ba nhóm thư viện và tạo theo loại

- [x] 1.1 [A/A4] Trong `memap-frontend`, đối chiếu form tạo Quiz/Assignment/Flashcard và API catalog hiện có với change `node-quiz-placement-and-library-opt-in`; ghi cách tái sử dụng từng luồng và xác minh không có writer trùng hoặc tạo attachment ngầm. Đã đối chiếu `NodeActivityEditor`, `ClassActivityPlacementPanel`, Quiz/Assignment/Flashcard teacher services và `ContentLibraryService`; catalog create chỉ tạo metadata listed, attachment hiện dùng writer riêng.
- [x] 1.2 [A/A4] Chuyển Content Library thành ba nhóm Assignment, Quiz, Flashcard với tìm kiếm, phân trang và trạng thái tải/rỗng/lỗi theo nhóm; kiểm chứng mỗi nhóm chỉ hiển thị asset listed đúng loại/quyền và hoạt động trên màn hẹp/rộng. Đã rà soát component: mỗi nhóm gọi API theo đúng asset type, có query/page/loading/empty/error riêng và layout responsive.
- [x] 1.3 [A/A4] Bỏ `Create in your library`, đặt hành động tạo riêng trong từng nhóm và nối với form/đường biên soạn phù hợp; kiểm chứng tạo thành công, lỗi, quay lại nhóm và asset chưa có attachment/placement. Chỉ sửa `roadmap-service` nếu API hiện có thiếu khả năng cần thiết, kèm kiểm tra quyền và dữ liệu lưu/tải lại. Dùng catalog API hiện hữu, phân biệt assignment type, mở Quiz questions/Flashcard set editor sau tạo; asset được listed, không tự gắn. Không cần đổi backend.

## 2. Gắn từ asset

- [x] 2.1 [A/A4] Bỏ `Activity destination`, mở luồng chọn đích từ asset đã tìm/chọn, hiển thị asset và preview Draft node hoặc class allocation + Published node; kiểm chứng đóng/đổi asset/đổi đích không gửi request và không giữ lựa chọn cũ. Đã bỏ khu chọn đích cố định; modal gắn mở từ asset được chọn và reset node/mode khi mở hoặc đóng.
- [x] 2.2 [A/A4] Khi xác nhận, dùng API attachment/placement hiện có với scope `NODE`, xử lý loading, lỗi quyền và node thay đổi; kiểm chứng đúng asset ID, một node đích, phạm vi lớp và learner chỉ thấy Draft sau Publish. Xác nhận gọi writer hiện hữu cho asset ID đã chọn, luôn scope NODE; preview hiển thị phạm vi lớp, lỗi được báo qua alert và Draft success nhắc Publish.
- [x] 2.3 [A/A4] Giữ Open, Duplicate, Remove và replace theo đúng asset; kiểm chứng các hành động này không đổi Published, lớp khác hoặc evidence ngoài phạm vi đã xác nhận. Các handler hiện hữu được giữ; duplicate/remove làm mới danh sách nhóm và luồng replace/evidence không bị thay đổi.

## 3. Đối chiếu và bàn giao

- [x] 3.1 [A/A4] Đối chiếu hai change active cùng trang, cập nhật hướng dẫn UI liên quan và kiểm tra type-check/build; xác nhận giao diện dùng design tokens, typography, phân cấp, hover/focus và responsive classes bằng rà soát code. Không yêu cầu UI test/browser walkthrough hoặc review B/C. `npm run type-check` và `npm run build` PASS; `git diff --check` PASS. UI test không chạy theo yêu cầu.
- [x] 3.2 [A/A4] Tạo `implementation-report.md` trong thư mục change, ghi mục tiêu, file/repo đã sửa, hành vi hoàn tất, lệnh kiểm tra cùng PASS/FAIL/NOT RUN, quyết định còn thiếu và việc bàn giao; xác minh báo cáo tồn tại và phản ánh đúng trạng thái thực tế.
