# Tasks

Owner A / A3 / F01, Phase 2. Phụ thuộc `unify-roadmap-node-resources` và A1. Theo yêu cầu chủ dự án, không cần B/C review và không test giao diện cho change này. Repo dự kiến: `memap-frontend`, `docs`, OpenSpec root; chỉ mở rộng backend nếu hợp đồng hiện có thiếu. Giữ các thay đổi chưa commit của repo. Không migration dữ liệu dev roadmap/resource/Draft/checkpoint; chưa có tiến độ hoặc submission theo chủ dự án. Reset dev nếu cần là thao tác riêng sau khi xác định DB/stack đích.

## 1. Một luồng quản lý tài liệu trong editor

- [x] 1.1 Tách CRUD/upload/URL/metadata/thứ tự tài liệu khỏi `ResourceProperties` thành component quản lý `node.resources` dùng chung; xác minh file/link và reorder còn ghi đúng Draft qua Hocuspocus, không tạo REST writer.
- [x] 1.2 Đặt Learning Resources trong panel Edit Content của Topic; bảng thuộc tính Topic chỉ hiện tóm tắt/số tài liệu và Manage Resources mở đúng section, không lặp các điều khiển style. Xác minh thêm/sửa/gỡ, tải lại sau checkpoint và Draft chưa Publish.
- [x] 1.3 Cho Resource node mở cùng component quản lý tài liệu qua Manage Resources, giữ kiểu dáng node trong bảng thuộc tính; xác minh hai loại node không dùng hai danh sách hoặc luồng upload khác nhau.

## 2. Tài liệu xuất hiện khi người học mở node

- [x] 2.1 Tạo component đọc tài liệu một node, hiển thị tiêu đề/loại/mục đích/bắt buộc/thứ tự, trạng thái rỗng và hành vi preview/download/URL phù hợp; xác minh PDF, DOCX và HTTPS cùng trường hợp không hỗ trợ preview.
- [x] 2.2 Truyền tài liệu Published của Topic vào panel nội dung và mở danh sách cùng node khi bấm Resource node; giữ link trực tiếp trên thẻ Resource node. Xác minh chọn node khác không giữ tài liệu cũ và Draft chưa Publish không xuất hiện.
- [x] 2.3 Khi chọn node từ Actions → Resources, focus và mở được tài liệu của node đó; xác minh danh mục và panel node dùng cùng Published hiện hành, đúng node/order.

## 3. Quyền, giao diện và bàn giao

- [x] 3.1 Đối chiếu luồng xem/tải qua storage hiện có với public/private/revocation; bổ sung test cần thiết cho permission và không lộ metadata/bytes. Chỉ sửa backend khi kiểm tra cho thấy hợp đồng thiếu.
- [x] 3.2 Bắt buộc tuân thủ `typography.instructions.md`, `color-palette.instructions.md` và component hiện có để giao diện đồng nhất toàn project; ưu tiên hover, giữ focus-visible/keyboard/touch, loading/error/empty và responsive. Xác minh bằng code review, type-check/build phù hợp; ghi UI test NOT RUN theo yêu cầu.
- [x] 3.3 Cập nhật hướng dẫn người dùng và API contract nếu hành vi đọc đổi. Sau khi hoàn thành các task triển khai, bắt buộc tạo `docs/implementation-plan/NODE-RESOURCE-CONTENT-PANELS-REPORT.md` ghi file/repo sửa, lệnh kiểm tra cùng PASS/FAIL/NOT RUN, giới hạn, quyết định còn thiếu và bàn giao; chỉ đánh dấu task này sau khi file tồn tại và khớp kết quả thực tế.
- [x] 3.4 Validate OpenSpec strict và đối chiếu checkbox với bằng chứng; ghi B/C review NOT REQUIRED, UI test NOT RUN và DB reset NOT RUN nếu chưa thực hiện.

## Workflow follow-up

- Chỉ archive khi chủ dự án yêu cầu.
- Reset dev database chỉ thực hiện riêng sau khi xác định chính xác stack/database và phạm vi roadmap/resource/Draft/checkpoint liên quan; không tự suy ra đã reset từ việc hoàn thành code.

