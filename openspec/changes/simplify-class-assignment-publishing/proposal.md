# Proposal

## Why

Giáo viên phải đi qua thẻ roadmap, khu vực hoạt động lớp và trạng thái visibility của asset để soạn hoặc giao assignment. Một bài thuộc Published có thể mang cờ visibility gốc là false, làm thao tác Hidden → Visible gây nhầm lẫn và trả 409.

## What Changes

- Dùng **Class assignments** làm điểm vào chính của lần giao. Giáo viên thấy **New assignment**, **Assign from library** và đích nhận là cả lớp hoặc nhóm tương ứng.
- Cho phép soạn tiêu đề, hướng dẫn, kiểu nộp và hạn nộp tùy chọn trong cùng form. **Lưu nháp** giữ bản riêng cho giáo viên. **Đăng và giao** xác nhận xuất bản và đưa bài vào đúng allocation.
- Hiển thị **Bản nháp**, **Đã giao** và **Published** theo nguồn. Bản nháp có hành động tiếp tục soạn, bài đã giao hoặc Published có hành động xem bài nộp và hướng dẫn chỉnh sửa theo hợp đồng bất biến.
- Dọn các điểm vào trùng lặp của assignment trong thẻ roadmap và khu vực hoạt động lớp sau khi màn mới thay thế được chức năng. Ẩn nút, trường và mục rỗng không có tác dụng trong từng ngữ cảnh. Giữ các luồng đang phục vụ Quiz, Flashcard, thư viện và bài tập ngoài lớp.

## Capabilities

### New Capabilities

- `class-assignment-publishing` quản lý bản nháp riêng, xác nhận đăng và giao assignment, và trạng thái giao theo allocation.

### Modified Capabilities

- `class-workspace-navigation` tập trung thao tác tạo và giao assignment tại khu vực Class assignments, giảm đường dẫn và điều khiển trùng lặp.

## Impact

- Owner chính C, C2/P2-C2, F04 và F08. B review chính và phối hợp phần hợp đồng assignment và kết quả P2-B4/F06. A cùng review ranh giới Published theo D08.
- Repo tổng chứa OpenSpec. Khi apply, `memap-frontend` cập nhật màn lớp và assignment, `roadmap-service` triển khai luồng soạn/giao trong các module classes và learning hiện có.
- Tái sử dụng allocation, audience, placement, effective schedule, thư viện, submission và workspace hiện có. Bổ sung vòng đời bản nháp riêng và thao tác đăng/giao có khả năng thử lại an toàn.
- Phụ thuộc `implement-c2-class-allocation` và hợp đồng `reusable-learning-content`. Giữ điều kiện xác nhận Publish và sự bất biến của asset đã dùng. D14 còn OPEN về hành vi sau hạn nên change dùng hợp đồng lịch hiện có. Không chốt thêm quy tắc khóa nộp, tự chuyển đổi dữ liệu cũ, gửi thông báo mới hoặc thay đổi luồng chấm điểm.
