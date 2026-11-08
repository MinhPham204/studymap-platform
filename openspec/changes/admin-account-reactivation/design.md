# Design

## Context

Xem `proposal.md` và `specs/admin-account-reactivation/spec.md`. Profile hiện có API admin Deactivate, Keycloak client method `enableUser`, audit account lifecycle và Gateway kiểm tra trạng thái Profile trên mỗi request đã xác thực. Frontend `AdminUsersTable` hiện chỉ có Deactivate cho `ACTIVE`; API client và dialog confirm đã có sẵn. `BANED` là trạng thái đặc biệt và không thuộc luồng khôi phục.

## Goals / Non-Goals

**Goals:**

- Đồng bộ `REMOVED → ACTIVE` giữa Keycloak và Profile, có bù khi lưu Profile thất bại.
- Audit thành công/thất bại và giữ endpoint admin-only.
- Cung cấp Activate trong bảng/chi tiết, cập nhật trạng thái hiện tại và giữ bộ lọc/phân trang.

**Non-Goals:**

- Gỡ lệnh cấm `BANED`, đổi role, tự Activate bằng giao diện, thu hồi các access token đã cấp hoặc tự mở lại socket/SSE đã đóng.
- Thay đổi Gateway: kiểm tra Profile theo từng request nên trạng thái `ACTIVE` hiện thời cho phép các request tiếp theo.

## Decisions

- Thêm `PATCH /profile/admin/users/{userId}/activate`, cùng kiểu response và quyền `ADMIN` với endpoint Deactivate.
- Dùng cùng PostgreSQL advisory transaction lock để thao tác Activate/Deactivate nối tiếp. Tài khoản `ACTIVE` được trả idempotent; chỉ `REMOVED` mới đi qua luồng bật Keycloak. Các trạng thái khác bị từ chối.
- Bật Keycloak trước, sau đó lưu Profile `ACTIVE` và audit `ACTIVATE`. Nếu lưu Profile thất bại sau khi đã bật Keycloak, gọi API Keycloak disable để bù và ghi audit failure; không trả thành công.
- Mở rộng `AdminAccountAuditWriter` và `AdminAuditEventProjector` để ghi tên hành động activation đúng với các sự kiện audit đang có; không thêm schema.
- Frontend dùng modal confirm hiện tại, `CheckCircleOutlined`/`StopOutlined` và Tooltip. Sau mutation cập nhật `rows`, `selected`, `detail` theo response; tải lại trang API hiện tại để đồng nhất lọc/tổng mà không điều hướng hay reset trang. Chặn mutation trùng bằng pending state/ref.

## Risks / Trade-offs

- Keycloak và Profile không nằm trong cùng transaction → nếu cả ghi Profile lẫn thao tác bù thất bại, tài khoản có thể cần xử lý thủ công; ghi mã lỗi audit an toàn và không báo thành công.
- Tài khoản `ACTIVE` có thể có token cũ còn hạn nhưng trước đó bị Gateway chặn khi `REMOVED`; sau Activate các request tiếp theo với token hợp lệ được phép lại. Session Hocuspocus/SSE đã đóng không được khôi phục tự động và cần người dùng kết nối lại.
- Lọc theo status có thể làm tài khoản biến khỏi trang hiện tại sau mutation → tải lại đúng trang/filter hiện tại để server tính lại dữ liệu; không reset search hoặc page.

## Migration Plan

Không đổi schema. Triển khai Profile Service trước hoặc đồng thời với Admin Frontend; UI chỉ gọi route mới sau khi Profile có endpoint. Rollback bằng cách gỡ nút/client Activate và route/service mới; dữ liệu lịch sử audit được giữ nguyên.
