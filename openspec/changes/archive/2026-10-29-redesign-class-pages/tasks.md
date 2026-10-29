# Tasks

**Owner chính:** chủ dự án, vùng C/C1-C2, F04. Không yêu cầu A hoặc C review theo chỉ đạo của chủ dự án. **Repo triển khai:** `memap-frontend`; OpenSpec root chứa checklist và report. **Đầu vào:** route/API lớp hiện có, hợp đồng current Published allocation từ `author-named-roadmap-variants-with-reusable-content`. D07/D14 còn OPEN và không chặn chỉnh bố cục.

## 1. Danh sách lớp

- [x] 1.1 [C/C1; `memap-frontend`] Thiết kế lại `/classes` theo shell Memap: header, hành động teacher/student, tìm trên tập lớp đã tải, card tóm tắt và trạng thái loading/empty/error/retry. Giữ nguyên service/route/quyền; xác minh bằng component tests cho hai vai trò, từ khóa, lỗi và mở đúng class ID.
- [x] 1.2 [C/C1; `memap-frontend`] Áp dụng token màu/font/khoảng cách và trạng thái hover/focus-visible/disabled cho card, nút, tìm kiếm; xử lý tên/mô tả dài và layout nhỏ/lớn. Xác minh bằng rà code theo typography/color-palette/UI-expert rules và tests bàn phím/focus phù hợp, ghi các quan sát cần mắt người vào checklist manual.

## 2. Chi tiết lớp

- [x] 2.1 [C/C1-C2; `memap-frontend`] Tổ chức `/classes/:classId` thành phần đầu gọn và bốn khu vực Lộ trình, Học sinh & nhóm, Thông báo, Cài đặt; giữ deep link, reload/back-forward, error/403/404 và hành động owner/student. Xác minh bằng component tests cho chuyển khu vực, quyền, state chưa lưu và tải lại URL.
- [x] 2.2 [C/C2; `memap-frontend`] Thu gọn mỗi allocation thành tóm tắt với liên kết roadmap/assignment; mở chi tiết mới mount placement, history, redo theo vai trò và `allocationId`, có loading/error riêng. Xác minh bằng tests nhiều allocation/cùng roadmap, URL mang class/allocation, quyền student và không lộ dữ liệu lớp khác qua UI.
- [x] 2.3 [C/C1; `memap-frontend`] Đưa invite code/link, students, groups, announcements và edit/leave vào khu vực phù hợp; giữ các luồng create/edit/remove/copy/retry đang có. Xác minh bằng tests hành động teacher/student, confirmation và lỗi server, không thay API hoặc chính sách D07/D14.
- [x] 2.4 [C/C1-C2; `memap-frontend`] Hoàn thiện responsive, semantic heading/navigation, label/ARIA, trạng thái focus/hover/disabled/loading/error/empty và contrast theo rule Memap cho toàn chi tiết lớp. Xác minh bằng rà code và component accessibility/keyboard tests phù hợp; ghi breakpoint và kiểm tra hình ảnh thực tế vào checklist manual.

## 3. Tích hợp và bàn giao

- [x] 3.1 [C/C1-C2; `memap-frontend`] Chạy test frontend liên quan, type-check, lint các file đã sửa và build từ repo frontend; đối chiếu route/API hiện hữu, ghi PASS/FAIL/NOT RUN cùng lỗi baseline. Chỉ đánh dấu task khi các lỗi do change gây ra đã xử lý.
- [x] 3.2 [Chủ change; OpenSpec root] Tạo `MANUAL-UI-TEST.md` liệt kê từng ca chủ dự án tự mở và điều khiển màn hình: teacher/student, danh sách rỗng/nhiều lớp, chi tiết đủ dữ liệu, allocation mở/đóng, invite, nhóm/thông báo, bàn phím/focus, màn nhỏ/lớn, contrast/font và deep link. Mỗi ca có bước, kỳ vọng, chỗ ghi PASS/FAIL; mặc định `NOT RUN`. Xác minh file bao phủ các trạng thái chưa thể chứng minh bằng test tự động; không chạy các ca này thay chủ dự án.
- [x] 3.3 [Chủ change; OpenSpec root] Sau apply tạo `REPORT.md` nêu file/repo đã sửa, rule UI áp dụng và xung đột `DESIGN.md` obello, hành vi đã hoàn tất, bằng chứng lệnh/test PASS/FAIL/NOT RUN, kết quả manual do chủ dự án tự ghi, giới hạn và bàn giao. Xác minh report phản ánh kết quả thực tế, không báo UI manual là PASS khi chưa chạy.
- [x] 3.4 [Chủ change; OpenSpec root] Chạy `openspec validate redesign-class-pages --strict` và `git diff --check`; đối chiếu từng requirement với task/bằng chứng, chỉ đánh dấu hoàn thành các task đã thực hiện và kiểm chứng tương ứng.

## Workflow follow-up

- Chỉ apply khi chủ dự án yêu cầu riêng; proposal này không ủy quyền sửa code.
- Không yêu cầu A/C review; không tự commit, push, deploy hoặc archive.
- Các ca cần điều khiển màn hình do chủ dự án tự chạy từ checklist; khi chưa có kết quả, report ghi `NOT RUN`.
