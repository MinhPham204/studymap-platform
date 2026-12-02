# Proposal

## Why

Hiện `Apply & Edit` lưu roadmap do AI sinh và mở editor nhưng không tạo Published snapshot, nên nội dung vừa áp dụng chưa có mặt trong luồng đọc Published. Giáo viên muốn roadmap đó được tạo Published ngay khi chọn thao tác này, đồng thời vẫn giữ nguyên quyền riêng tư hiện tại.

## What Changes

- Khi giáo viên áp dụng roadmap do AI sinh bằng `Apply & Edit`, khởi tạo Published snapshot ban đầu cùng Draft dưới identity roadmap mới, trước khi trả thành công và mở editor.
- Khởi tạo hai snapshot từ cùng nội dung roadmap AI; Published có thể được đọc theo quyền hiện hành, Draft tiếp tục là bản cộng tác chỉnh sửa.
- Giữ nguyên quyền riêng tư/hiển thị của roadmap; không tự bật công khai.
- Đây là ngoại lệ khởi tạo cho luồng AI. Publish các chỉnh sửa tiếp theo vẫn cần thao tác Publish và checkpoint Draft đã lưu bền vững theo D09/D16.

## Capabilities

### New Capabilities

Không có.

### Modified Capabilities

- `roadmap-versioned-publishing`: bổ sung khởi tạo Published và Draft có nội dung AI khi giáo viên chọn `Apply & Edit`.

## Impact

- Task nhóm A1 / F05; owner chính A, reviewer chính C.
- Repo bị tác động: `roadmap-service` (khởi tạo dữ liệu roadmap, Published và Draft); `memap-frontend` (luồng Apply & Edit, hiển thị lỗi nếu không tạo đủ trạng thái).
- API import roadmap AI hiện có giữ nguyên endpoint/response; kiểm tra việc tạo trạng thái Published/Draft nhất quán trước khi phản hồi thành công.
- Không thay đổi phân quyền công khai, danh mục công khai, allocation, dữ liệu roadmap cũ hoặc nội dung Published sau các chỉnh sửa tiếp theo.
- D09 là quyết định đã xác nhận yêu cầu Publish rõ ràng; yêu cầu này bổ sung ngoại lệ khởi tạo cho thao tác `Apply & Edit` theo xác nhận mới của người dùng. Khi apply, cần ghi nhận ngoại lệ này trong `docs/implementation-plan/DECISIONS.md` nếu tài liệu đó có trong checkout.
