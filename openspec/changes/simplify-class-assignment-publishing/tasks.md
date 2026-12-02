# Tasks

Owner C phụ trách C2/F04 và phần lịch F08 trong luồng. B review chính, phối hợp hợp đồng assignment/submission P2-B4/F06. A review phần tương thích Published theo D08. Điều kiện áp dụng là allocation thuộc lớp/nhóm, roadmap có Published hiện hành và lịch theo logical activity. D14 vẫn OPEN về chính sách sau hạn. Dùng môi trường thử cho mọi kiểm thử có ghi dữ liệu.

## 1. API và dữ liệu trong roadmap-service

- [x] 1.1 [C/C2] Thêm API lưu, liệt kê và mở lại bản nháp riêng theo allocation, với kiểm tra chủ lớp và revision. Chạy `./mvnw.cmd -Dtest=ClassAssignmentDraftServiceTest test` cho lưu/tải lại, sửa đồng thời, sai class/allocation, học sinh và giáo viên ngoài lớp.
- [x] 1.2 [C/C2] Thêm thao tác đăng và giao nguyên tử, gồm assignment đã đăng, placement, hạn theo vị trí, đóng bản nháp nguồn và bản ghi chống trùng. Kiểm thử transaction Mongo ở DB thử cho đăng cả lớp/nhóm, replay, cùng ID khác dữ liệu, hạn sai, thu hồi quyền và rollback khi lỗi giữa các bước.
- [x] 1.3 [C/C2] Trả rõ trạng thái và nguồn assignment trong workspace giáo viên. Bổ sung kiểm thử bài Published có cờ visibility false, bài giao riêng, tương thích legacy và kiểm tra bản nháp không lọt vào workspace học sinh. Ghi hợp đồng API/DTO và mẫu response trong tài liệu lớp hiện có để frontend tiêu thụ.

## 2. Giao diện trong memap-frontend

- [x] 2.1 [C/C2] Đưa New assignment và Assign from library vào Class assignments theo allocation đã tải. Hiển thị đích nhận và form tiêu đề, hướng dẫn, kiểu nộp, hạn tùy chọn. Thêm test tương tác cho lớp/nhóm, quyền, tải/lỗi, lưu rồi mở lại, đăng, giữ form khi lỗi và màn giáo viên chưa chọn allocation.
- [x] 2.2 [C/C2] Kết nối đăng/giao và cập nhật danh sách theo các trạng thái Bản nháp, Đã giao và Published. Dùng test gửi lại, đổi bộ lọc, nguồn thư viện chưa đăng và điều hướng Review đúng allocation/logical activity để xác minh. Chạy test workspace giáo viên và học sinh bằng `npm.cmd test -- --run src/pages/assignment`.
- [x] 2.3 [C/C2] Sau khi 2.1 và 2.2 đạt, bỏ nút Assign assignment trên thẻ roadmap, bỏ mục tạo và lựa chọn assignment trùng trong Class-only activities, và ẩn điều khiển không có tác dụng theo trạng thái. Chạy `npm.cmd test -- --run src/pages/classes/Classes.test.tsx src/features/classes/ClassActivityPlacementPanel.test.tsx` để xác minh vẫn vào được bài tập, lịch, Quiz và Flashcard, và kiểm tra keyboard/focus ở màn hẹp.

## 3. Nghiệm thu tích hợp

- [ ] 3.1 [C/C2] Kiểm thử từ trình duyệt trên dữ liệu thử với giáo viên chủ lớp, học sinh trong nhóm, học sinh ngoài nhóm và lớp khác dùng cùng roadmap. Xác minh bản nháp qua tải lại, Đăng và giao, hạn, Bài tập của tôi, hai bài nộp độc lập cùng asset, và đường vào chấm bài. Ghi kết quả PASS/FAIL/NOT RUN và cách tái hiện.
- [ ] 3.2 [C/C2] Bàn giao cho B review luồng và cho A đối chiếu Published/Draft và lịch sử bài nộp. Chạy `npm.cmd run type-check` từ `memap-frontend` và bộ kiểm thử Java liên quan từ `roadmap-service`. Ghi lỗi baseline riêng, cùng phạm vi tương thích và kết quả review thực tế.
