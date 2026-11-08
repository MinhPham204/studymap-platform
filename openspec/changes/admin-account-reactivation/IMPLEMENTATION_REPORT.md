# Báo cáo triển khai — Admin Account Reactivation

Ngày: 2026-11-08  
Change: `admin-account-reactivation`

## Kết quả

- Thêm `PATCH /profile/admin/users/{userId}/activate`, chỉ admin được gọi qua `@PreAuthorize` ở `AdminUserController`.
- Chỉ trạng thái `REMOVED` được chuyển thành `ACTIVE`; `BANED` bị từ chối. Yêu cầu lặp với tài khoản `ACTIVE` idempotent.
- Profile bật Keycloak bằng `TokenExchangeService.enableUser` (`enabled=true`) trước khi lưu trạng thái `ACTIVE`; ghi audit `ACTIVATE` và phát projection `ACCOUNT_ACTIVATE`. Nếu lưu Profile lỗi thì thử tắt lại Keycloak, ghi failure code an toàn và không báo thành công.
- Gateway xác minh trạng thái Profile cho từng request protected, nên request sau khi `ACTIVE` được phép. Socket Hocuspocus/SSE đã đóng không được tự mở lại; người dùng đăng nhập/kết nối lại.
- `/admin/users` hiển thị duy nhất Deactivate cho `ACTIVE`, Activate cho `REMOVED`; `BANED` không có thao tác. Có tooltip/icon, confirm, loading/chống submit trùng, thông báo kết quả và cập nhật table/detail. Giữ filters/search/page và tải lại dữ liệu API cho đúng tập lọc mà không reload trang.
- Không đổi database schema hoặc chạy migration.

## Repo/file chính

- `profile-service`: `AdminUserController`, `AdminUserService`, `AdminAccountAuditWriter`, `AdminAuditEventProjector`, `AdminUserServiceTest`, `TokenExchangeServiceTest`, `docs/ADMIN_ACCOUNT_LIFECYCLE.md`.
- `memap-admin-frontend`: `app/services/adminUserService.ts`, `app/components/AdminUsersTable.tsx`.
- Repo tổng: artifacts của change `admin-account-reactivation`.

## Kiểm chứng

| Kiểm tra | Kết quả | Ghi chú |
| --- | --- | --- |
| Profile focused tests: `AdminUserServiceTest`, `TokenExchangeServiceTest` | PASS | 20/20; gồm enable Keycloak `enabled=true`, trạng thái Profile, audit, BANED/unknown/repeat, lỗi Keycloak và bù trạng thái khi lưu Profile lỗi. |
| Admin frontend ESLint trên hai file đổi | PASS | `npx eslint app/components/AdminUsersTable.tsx app/services/adminUserService.ts`. |
| Admin frontend TypeScript | PASS | `npx tsc --noEmit`. |
| Admin frontend production build | PASS | `npm run build`; có warning workspace nhiều lockfile và React 18 deprecation nhưng build hoàn tất. |
| OpenSpec strict validation | PASS | `openspec validate admin-account-reactivation --strict`. |
| `git diff --check` ở Profile và Admin frontend | PASS | Không có whitespace error; Git có cảnh báo chuẩn hóa LF/CRLF trên Windows. |
| UI/browser test và login E2E với Keycloak/Gateway/Profile thật | NOT RUN | Admin frontend không có test script/framework component test trong `package.json`; không dùng account/dữ liệu thật. Login flow được xác nhận qua API client test, service orchestration test và Gateway status-check implementation hiện có. |

## Giới hạn và bàn giao

- Nếu Keycloak bật tài khoản thành công nhưng cả ghi Profile lẫn thao tác bù đều thất bại, tài khoản cần kiểm tra vận hành; audit sẽ ghi `COMPENSATION_FAILED`.
- Không tự commit, push, deploy hoặc archive change.
- Các thay đổi workspace/submodule có từ trước được giữ nguyên; không được gom vào change này.
