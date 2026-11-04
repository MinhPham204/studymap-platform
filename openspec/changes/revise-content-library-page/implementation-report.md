# Báo cáo bàn giao: revise-content-library-page

## Mục tiêu

Chia Content Library thành ba nhóm Assignment, Quiz và Flashcard; tạo asset từ nhóm tương ứng; chuyển chọn nơi gắn vào luồng bắt đầu từ asset.

## Phạm vi đã sửa

- Repo `memap-frontend`: `src/pages/ContentLibraryPage.tsx` và component mới `src/pages/content-library/ContentLibraryGroup.tsx`.
- Content Library dùng ba thẻ chọn loại có icon, số lượng, mô tả ngắn và hover/focus state; chỉ nhóm đang chọn mở danh sách, tìm kiếm và phân trang. Như vậy ba loại luôn dễ thấy mà không dồn ba danh sách dài lên cùng trang.
- Mỗi asset hiển thị thành card hai cột trên màn lớn, có icon/nhãn loại, tiêu đề và mô tả ở phần nội dung; Open/Copy/Remove là hành động phụ, Attach là hành động chính. Hover nâng card nhẹ và tăng shadow; focus-within giữ dấu hiệu bàn phím rõ.
- Mỗi nhóm có form tạo riêng; Assignment có chọn submission format. Asset mới được lưu vào library rồi mở luồng biên soạn phù hợp khi có route.
- Bỏ khu `Activity destination` và form `Create in your library`. Nút Attach trên asset mở dialog chọn Draft node hoặc class allocation + Published node. Xác nhận dùng writer hiện hữu và giới hạn thao tác mới vào scope NODE.
- Giữ các hành động Open, Duplicate, Remove from library và usage/replacement.
- Dùng style tokens hiện có, responsive layout, hover, focus-visible, disabled/loading states cho thẻ nhóm và hành động.

## Kiểm tra

- `npm run type-check` — PASS sau khi chuyển ba panel sang thẻ chọn nhóm.
- `npm run build` — PASS sau khi chuyển ba panel sang thẻ chọn nhóm; Vite báo cảnh báo ảnh Keycloak resolve runtime và một số chunk lớn.
- `npm run type-check` và `npm run build` — PASS sau khi đổi từng asset sang card.
- `git diff --check -- src/pages/ContentLibraryPage.tsx src/pages/content-library/ContentLibraryGroup.tsx` — PASS (cảnh báo line ending LF/CRLF).
- UI test/browser walkthrough — NOT RUN theo yêu cầu.
- Backend/integration test — NOT RUN; không sửa backend.

## Quyết định và bàn giao

- Không cần B/C review theo yêu cầu chủ dự án.
- Không có migration hoặc thay đổi API.
- Hai change `refresh-content-library-ui` và `node-quiz-placement-and-library-opt-in` vẫn cần được đối chiếu khi review tổng hợp vì cùng vùng chức năng.
- Cần lưu ý Assignment được tạo thành library asset bằng catalog API và mở trang teacher assignments; trang này chưa nhận asset ID để mở trực tiếp bản ghi mới.
