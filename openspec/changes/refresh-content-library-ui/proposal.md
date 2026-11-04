# Proposal: Refresh Content Library UI

## Why

Trang `/content-library` hiện dùng nhiều nhãn và thông báo tiếng Việt trong khi điều hướng và phần lớn giao diện giáo viên dùng tiếng Anh. Các thao tác chọn Draft, xem tài nguyên và thay bản sao trải trên một trang dài, gần như không có phản hồi hover, khiến thứ bậc thao tác khó nhận ra.

## What Changes

- Chuyển toàn bộ **chữ giao diện do trang cung cấp** sang tiếng Anh: tiêu đề, nhãn, nút, hướng dẫn, trạng thái rỗng/đang tải/thành công/lỗi, xác nhận thay nội dung và hậu tố tên bản sao mới. Giữ nguyên tên, mô tả và dữ liệu người dùng đã nhập, kể cả khi chúng là tiếng Việt.
- Sắp xếp lại trang thành vùng giới thiệu gọn, bộ chọn loại Quiz/Assignment/Flashcard, danh sách nội dung và khu chọn đích Draft có thứ bậc rõ. Luồng tạo tại đây và luồng nhân bản → chọn nơi dùng → xác nhận được trình bày theo ngữ cảnh, thể hiện rõ phạm vi Draft/Published/lớp và tác động trước khi xác nhận.
- Dùng typography, màu, khoảng cách và thành phần hiện có của Memap. Thêm hover có chủ đích cho tab, thẻ/hàng nội dung, liên kết và nút; đi cùng focus rõ, trạng thái disabled/loading, bố cục màn hẹp và giảm chuyển động khi người dùng yêu cầu.
- Giữ hợp đồng nghiệp vụ hiện có: tạo và gắn vào Draft cùng một thao tác, bản sao có asset ID riêng, chỉ thay đúng nơi được xác nhận, yêu cầu redo mặc định không chọn và kết quả cũ không đổi. Không thêm API, đổi schema hoặc migration dữ liệu.

## Capabilities

### New Capabilities

Không có.

### Modified Capabilities

- `reusable-learning-content`: bổ sung yêu cầu trải nghiệm Content Library nhất quán về ngôn ngữ, phân cấp thao tác, phản hồi tương tác và khả năng sử dụng trên desktop/mobile.

## Impact

Owner A / A4, F04–F05, Phase 2; reviewer chính C, B review phần tiêu thụ Quiz/Assignment/Flashcard nếu cần. Repo dự kiến: `memap-frontend` và OpenSpec root; tài liệu hướng dẫn chỉ cập nhật nếu đang mô tả nhãn cũ. Dựa trên trang `ContentLibraryPage.tsx`, test hiện có và hợp đồng `reusable-learning-content`; phối hợp với change active `a4-roadmap-duplication-content-reuse` để tránh sửa trùng luồng. D08/D09/D16/D17 đã xác nhận; D01–D07/D14/D15 còn OPEN nhưng không chặn thay đổi trình bày này. Không đổi backend, quyền, logic Publish/redo, migration hoặc nội dung do người dùng tạo.
