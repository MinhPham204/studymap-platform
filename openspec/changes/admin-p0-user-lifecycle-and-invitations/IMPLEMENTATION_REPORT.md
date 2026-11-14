# Báo cáo triển khai — Admin P0

Ngày: 2026-11-07  
Change: `admin-p0-user-lifecycle-and-invitations`

## Phạm vi đã hoàn thành

- Danh sách tài khoản admin có phân trang, tìm kiếm, lọc role/status phía server, tổng khớp và thứ tự ổn định; xem chi tiết theo Keycloak `userId`.
- Vô hiệu hóa tài khoản bằng admin API; từ chối vô hiệu hóa chính mình và admin ACTIVE cuối cùng, khóa transaction cho kiểm tra admin cuối, cập nhật Keycloak/Profile, lưu audit và phát sự kiện thu hồi quyền. Đường `PATCH /users/remove/{userId}` dùng cùng quy tắc.
- Gateway kiểm tra trạng thái tài khoản theo JWT `sub` trên từng request cần xác thực; trạng thái không hoạt động/không rõ hoặc Profile không khả dụng bị từ chối. Có ngoại lệ giới hạn cho public/bootstrap routes.
- Hocuspocus từ chối tài khoản không hoạt động, chặn xử lý update và đóng socket theo sự kiện; khi Redis subscriber sẵn sàng lại, đối soát user đang kết nối với Profile.
- Notification Service đóng SSE theo sự kiện thu hồi và đối soát trạng thái kết nối mỗi 15 giây để xử lý trường hợp Redis Pub/Sub bỏ lỡ sự kiện; không xác minh được trạng thái thì đóng phiên.
- Admin frontend dùng danh sách server-side, trạng thái/role/ngày tham gia thật, chi tiết/audit, confirm vô hiệu hóa; lời mời có lọc trạng thái, tìm email, phân trang server và tổng khớp. Áp dụng semantic colors, DM Sans, hover, focus-visible, thao tác bàn phím và responsive layout.
- Không triển khai khôi phục tài khoản hoặc đổi role; hai thao tác vẫn ngoài phạm vi đã chốt.

## API và schema

- `GET /profile/admin/users?page=&size=&email=&role=&status=`: page zero-based, size 1–100; kết quả dùng `PageResponse` và DTO không chứa thông tin xác thực.
- `GET /profile/admin/users/{userId}`: chi tiết theo Keycloak user ID.
- `PATCH /profile/admin/users/{userId}/deactivate`: vô hiệu hóa có bảo vệ self/last-admin.
- `GET /profile/admin/users/{userId}/audit?page=&size=`: lịch sử vòng đời có phân trang.
- `GET /profile/internal/users/{userId}/status`: service-to-service với `X-Internal-Api-Key`; trả trạng thái dùng bởi Gateway/realtime.
- Lời mời tiếp tục dùng `GET /profile/invitations` với `page`, `size`, `status`, `email` và `PageResponse`.
- Bảng `admin_account_audit` có migration `profile-service/src/main/resources/db/postgres/migrations/V20261107_01__admin_account_audit.sql`; migration chỉ chạy trên PostgreSQL test cô lập trong xác minh, không chạy trên DB thật.

## Repo và tệp chính đã sửa

- `profile-service`: admin user/audit/status API, JPA filter/pagination, audit entity/repository/migration, bảo vệ đường disable cũ, filter trạng thái Profile, tài liệu và test.
- `api-gateway`: filter trạng thái tài khoản theo `sub`, cấu hình, tài liệu và test.
- `hocuspocus-server`: theo dõi user/socket, chặn update, xử lý Redis revocation/reconnect, cấu hình và test.
- `notification-serice`: đóng SSE theo user, status reconciler, cấu hình Compose/tài liệu và test.
- `memap-admin-frontend`: user directory/detail/audit/deactivate, invitation filters/pagination, theme/layout/CSS, lint configuration.
- Repo tổng: Compose keys/service URLs, `docs/ACCOUNT_ACCESS_REVOCATION.md`, artifacts của change.

## Xác minh

| Kiểm tra | Kết quả | Ghi chú |
| --- | --- | --- |
| Profile `AdminUserServiceTest` | PASS | Pagination/filter/total, detail/status, quyền, self/last-admin, Keycloak lỗi và bù trạng thái. |
| Profile `AdminAccountLifecyclePostgresTest` | PASS | 2 test trên PostgreSQL 17 tạm thời: migration/audit persistence và advisory lock đồng thời. Container đã dừng; không có volume/DB thật. |
| Profile `InvitationServicePaginationTest` | PASS | Filter status/email, page metadata và total khớp từ repository. |
| API Gateway `ActiveUserStatusFilterTest` | PASS | ACTIVE/REMOVED/BANED/unknown, bootstrap/public route và lỗi/timeout Profile. |
| Notification `SseConnectionManagerTest`, `SseAccountStatusReconcilerTest` | PASS | Đóng emitter đúng user; đối soát status đóng kết nối inactive sau khi lỡ Pub/Sub event. |
| Hocuspocus `npm test` | PASS | 5/5 test; đóng socket chọn lọc/idempotent, gate user bị disable, subject JWT và Redis reconnect reconciliation (inactive/không xác minh được bị đóng). |
| Hocuspocus `npm run build` | PASS | TypeScript build. |
| Admin frontend `npx tsc --noEmit` | PASS | Type-check toàn ứng dụng. |
| Admin frontend ESLint trên các tệp thay đổi | PASS | Các component, services, routes và provider trong change. |
| Admin frontend `npm run build` | FAIL | Next.js 16.4.0 compile, TypeScript, prerender và route generation thành công; lệnh thoát 1 tại security gate do phiên bản bị đánh dấu có lỗ hổng. Chưa chạy lệnh `next upgrade --agent=security...`; cần chủ dự án chọn worktree hoặc checkout hiện tại. |
| Toàn bộ `npm run lint` frontend | FAIL | Có lỗi lint baseline ở các tệp legacy/generated; lint riêng toàn bộ tệp thay đổi PASS. |
| `openspec validate admin-p0-user-lifecycle-and-invitations --strict` | PASS | Change hợp lệ. |
| E2E bằng Redis/Keycloak/Gateway/Profile đang chạy | NOT RUN | Không dựng stack tích hợp, không dùng DB thật. Focused tests bao phủ status guard, socket/SSE close, Hocuspocus reconnect reconciliation và SSE missed-event reconciliation. |
| Browser, screenshot hoặc UI test | NOT RUN | Theo yêu cầu chủ dự án. Đã rà soát giao diện qua code/theme/CSS. |

## Giới hạn và bàn giao

- Production frontend build còn bị security gate của Next.js chặn sau khi build đã compile và sinh routes. Theo yêu cầu được in ra bởi Next.js, trước khi kết thúc cần hỏi chủ dự án: “Would you like me to run the 'security' upgrade in the background in a separate Git worktree? I can use the current checkout if you prefer.” Chưa nâng dependency vì lựa chọn worktree/current checkout chưa được xác nhận.
- Chưa chạy Redis outage/reconnect E2E với hạ tầng thật; Hocuspocus reconnect reconciliation và SSE missed-event reconciliation được kiểm tra ở cấp logic/focused test. SSE đối soát theo chu kỳ 15 giây.
- `docs/codex/README.md` và `docs/TEAM_PLANS.md` không có trong checkout hiện tại; phân công/reviewer của change admin đã được chốt với chủ dự án là không cần B/C review.
- Không chạy UI test, không archive change, không commit/push/deploy.
