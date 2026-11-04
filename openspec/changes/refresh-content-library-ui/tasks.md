# Tasks

## 1. Chữ giao diện và trạng thái

- [x] 1.1 [A/A4] Trong `memap-frontend`, tập hợp và chuyển mọi nhãn, nút, hướng dẫn, loading/empty/error/success và tên bản sao mới của `ContentLibraryPage` sang tiếng Anh; giữ nguyên tên/mô tả do người dùng nhập. Kiểm chứng bằng rà soát toàn bộ nhánh JSX/thông báo và test với asset có tên tiếng Việt.
- [x] 1.2 [A/A4] Phân biệt lỗi tải asset, roadmap/Draft và danh sách nơi dùng với trạng thái rỗng; bảo toàn thông báo khi thay asset thành công nhưng gửi redo thất bại. Kiểm chứng bằng test các trạng thái lỗi, rỗng và kết quả thay một phần trong `ContentLibraryPage.test.tsx`.
- [x] 1.3 [A/A4] Cập nhật hướng dẫn frontend nếu đang trích nhãn cũ; kiểm chứng bằng tìm tham chiếu đến copy tiếng Việt của riêng Content Library và đối chiếu tài liệu với UI mới.

## 2. Bố cục và tương tác thư viện

- [x] 2.1 [A/A4] Sắp xếp header, tab Quiz/Assignment/Flashcard, danh sách asset và khu chọn Draft theo thiết kế desktop/mobile; giữ `Create here` cùng đích roadmap/node đã chọn. Kiểm chứng chọn node, reload Draft, tạo/gắn asset qua test và rà responsive classes; browser walkthrough màn hẹp/rộng được ghi NOT RUN.
- [x] 2.2 [A/A4] Thiết kế thẻ/hàng asset và nhóm hành động `Open`, `Duplicate to edit`, `Attach to Draft` bằng token màu, Nunito, khoảng cách hiện có; thêm hover nhẹ, focus-visible, disabled/loading và `motion-reduce`. Kiểm chứng markup/native controls và classes bằng code review theo hai UI instructions; thao tác touch/browser keyboard được ghi NOT RUN.
- [x] 2.3 [A/A4] Hiển thị đích gắn Draft và lý do hành động không khả dụng khi thiếu roadmap/node; giữ thông điệp learner chỉ thấy thay đổi sau Publish. Kiểm chứng với các trường hợp có/không có roadmap, scope roadmap/node và test không gửi request khi đích chưa hợp lệ.

## 3. Luồng nhân bản và chọn nơi thay

- [x] 3.1 [A/A4] Trình bày bản sao, nơi dùng và bước xác nhận theo ngữ cảnh; ánh xạ trạng thái Draft/Published/placement lớp thành nhãn tiếng Anh dễ hiểu, giữ ID kỹ thuật ở phần phụ. Kiểm chứng bằng test nơi dùng nhiều phạm vi và chỉ thay đúng `logicalActivityId`/`allocationId` được chọn.
- [x] 3.2 [A/A4] Giữ redo của Quiz/Assignment mặc định không chọn, Flashcard không có redo, và thể hiện phạm vi tác động trước xác nhận; kiểm chứng bằng test nhánh Published, một allocation có override, không chọn redo và lỗi quyền/target thay đổi mà không báo thành công sai.
- [ ] 3.3 [A/A4] Đối chiếu luồng với change active `a4-roadmap-duplication-content-reuse` và hợp đồng `reusable-learning-content`; cập nhật test/tài liệu giao diện trong `memap-frontend` khi nhãn hoặc thứ tự thao tác đổi. Kiểm chứng bằng diff không đổi payload API, không tạo writer mới và kết quả review C/B theo phạm vi liên quan.

## 4. Kiểm tra tích hợp và bàn giao

- [x] 4.1 [A/A4] Chạy từ `memap-frontend` các lệnh `npm run type-check`, `npm run build` và test Content Library liên quan; chạy `openspec validate refresh-content-library-ui --strict` ở repo tổng. Kết quả: type-check/build/8 focused tests/OpenSpec strict PASS; `git diff --check` PASS; browser walkthrough desktop/mobile và thao tác touch/keyboard NOT RUN, cần review trực tiếp trước archive.
