# Spec Delta

## Purpose

Giáo viên biết chính xác phần roadmap/lớp nào đổi trước khi xác nhận; người học chỉ nhận thông báo gọn, đúng quyền sau thay đổi bền vững.

## ADDED Requirements

### Requirement: Preview và reconciliation

Trước Publish hoặc patch asset, UI MUST nêu phạm vi Draft/Published/allocation và tác động node/attachment/placement. Khi node Published bị xóa mà placement riêng lớp còn tham chiếu, Publish MUST yêu cầu giáo viên chọn chuyển placement sang node hợp lệ của Published mới hoặc gỡ placement; không tự chuyển node, để placement mồ côi hoặc xóa asset/kết quả cũ.

#### Scenario: Node bị xóa
- **WHEN** checkpoint xóa node có placement riêng lớp
- **THEN** Publish dừng chờ giáo viên chọn `MOVE` sang node còn tồn tại hoặc `REMOVE` placement; hệ thống kiểm tra quyền/revision và giữ attempt/submission/evidence cũ

#### Scenario: Preview lỗi thời
- **WHEN** Published/placement đã đổi sau lúc giáo viên xem preview
- **THEN** xác nhận với expected event/revision cũ bị từ chối và UI tải lại tác động mới

### Requirement: Event/diff và thông báo đúng người

Publish hoặc patch thành công MUST tạo event/diff gọn, idempotent và thông báo in-app sau commit cho thành viên hiện còn quyền của allocation bị tác động. Nội dung MUST không chứa đáp án, dữ liệu học sinh hoặc lớp khác. Không cung cấp full graph history để chọn/khôi phục.

#### Scenario: Hai lớp chỉ một lớp bị patch
- **WHEN** placement của lớp A đổi và lớp B dùng cùng roadmap
- **THEN** chỉ thành viên hiện tại của A nhận thông báo về patch đó; dữ liệu B không đổi

#### Scenario: Retry và lỗi
- **WHEN** yêu cầu được retry hoặc ghi Published/placement thất bại
- **THEN** không gửi thông báo trùng hoặc thông báo cho thay đổi chưa commit

### Requirement: Giao diện A4 rõ ràng và đồng nhất

Các màn nhân bản, thư viện và preview tác động MUST tuân thủ typography/color rules và component hiện có của project. UI MUST thể hiện rõ nguồn dữ liệu, phạm vi bị thay, trạng thái Published/Draft/placement và hành động xác nhận; có phân cấp thị giác, khoảng cách, cỡ chữ dễ đọc và bố cục responsive nhất quán. Tương tác SHOULD có hover rõ, đồng thời MUST giữ focus-visible, keyboard/touch và trạng thái empty/loading/error/disabled.

#### Scenario: Xem preview tác động
- **WHEN** giáo viên chuẩn bị xác nhận thay asset hoặc Publish có placement cần xử lý
- **THEN** phạm vi roadmap/lớp/node và hành động tiếp theo nổi bật, dễ đọc trên desktop lẫn mobile; không có chữ tràn ô hoặc nút bị che
