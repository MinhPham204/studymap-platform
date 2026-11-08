# Proposal

## Why

Trang Admin User Management hiện cho phép vô hiệu hóa tài khoản nhưng không có thao tác khôi phục. Admin cần kích hoạt lại tài khoản `REMOVED` một cách có xác nhận, đồng bộ trạng thái đăng nhập với Keycloak và có thể truy vết thao tác.

## What Changes

- Bổ sung API admin-only để kích hoạt tài khoản `REMOVED`, bật lại Keycloak và chuyển trạng thái Profile về `ACTIVE`.
- Ghi audit cho lần kích hoạt thành công/thất bại; thao tác lặp có kết quả idempotent.
- Hiển thị đúng một thao tác theo trạng thái trong bảng và chi tiết: `ACTIVE` có Deactivate, `REMOVED` có Activate; `BANED` không có thao tác đổi trạng thái.
- Dùng dialog xác nhận, tooltip/icon phù hợp, loading/chống gửi trùng và cập nhật dữ liệu hiện tại không tải lại trang.
- Giữ các filter, tìm kiếm và phân trang hiện tại; bảo toàn quy tắc bảo vệ tài khoản đã có.

## Capabilities

### New Capabilities

- `admin-account-reactivation`: Admin khôi phục tài khoản đã vô hiệu hóa đồng bộ giữa Profile và Keycloak.

### Modified Capabilities

Không có capability tương ứng trong main specs hiện tại.

## Impact

- **Task/owner:** Phase 0 follow-up; owner chính và reviewer chưa được chỉ định, không tự gán A/B/C.
- **Repo:** `profile-service`, `memap-admin-frontend`, `docs` và OpenSpec root.
- **Tái sử dụng:** Profile có admin list/detail/audit, `TokenExchangeService.enableUser` và `AdminUserService.deactivate`; frontend có confirm dialog, service và cập nhật danh sách server-side.
- **Cần bổ sung:** admin activate endpoint/service behavior, audit transition `REMOVED → ACTIVE`, client method, UI state action và kiểm thử tương ứng.
- **Ngoài phạm vi:** gỡ cấm (`BANED`), đổi vai trò, tự kích hoạt tài khoản không còn admin hợp lệ, hoặc thu hồi/khôi phục các token cũ đã cấp.
