# Tasks

## 1. Admin user directory API

- [x] 1.1 [Phase 0/admin P0] Trong `profile-service`, bổ sung admin-only list API với phân trang/filter email, role, status ở database, sort ổn định, size validation/cap và đủ `PageResponse`; giữ nguyên hành vi các consumer hiện tại. Xác minh unit/API test cho nhiều trang, tổng sau lọc, tham số sai và quyền admin.
- [x] 1.2 [Phase 0/admin P0] Bổ sung admin-only detail/status lookup theo Keycloak `userId`, DTO chỉ có trường được phép và `joinAt`; kiểm tra 404, role/status/date thật và không lộ credential bằng API tests.

## 2. Account lifecycle và audit

- [x] 2.1 [Phase 0/admin P0] Đổi thao tác disable sang `userId`, thêm confirmable admin API và state consistency giữa Keycloak/Profile; từ chối self-disable, disable admin ACTIVE cuối cùng và request đồng thời làm mất admin cuối. Xác minh service/controller tests cho success, unauthorized, invalid ID, repeat, Keycloak failure và race.
- [x] 2.2 [Phase 0/admin P0] Thêm persistence audit append-only và API đọc audit admin-only; lưu actor/target/time/state/outcome, không ghi token/secret. Xác minh persistence test, quyền đọc và audit success/failure/partial-state.
- [x] 2.3 [Phase 0/admin P0] Cập nhật Profile docs/OpenAPI cho list/detail/status/deactivate/audit và quy tắc `userId`, pagination, lỗi; chạy tài liệu/API contract check phù hợp và kiểm tra diff.

## 3. Chặn token và kết nối đang hoạt động

- [x] 3.1 [Phase 0/admin P0] Thêm endpoint trạng thái nội bộ trong `profile-service` và Gateway guard theo JWT `sub`; chỉ cho phép ngoại lệ bootstrap/public đã liệt kê, fail closed khi không xác minh được trạng thái. Xác minh Gateway tests cho ACTIVE, REMOVED, BANED, unknown subject, profile timeout và public routes.
- [x] 3.2 [Phase 0/admin P0] Phát sự kiện vô hiệu hóa idempotent và xử lý ở `hocuspocus-server` để từ chối auth/reconnect, ngừng ghi và đóng socket đang mở của user; thêm logic tương đương cho stream SSE trong `notification-serice`. Xác minh test logic cho socket/SSE hiện hành, user khác không bị ảnh hưởng, event lặp và Redis reconnect.
- [x] 3.3 [Phase 0/admin P0] Cập nhật hướng dẫn tích hợp Auth/Gateway/Realtime trong `docs`, ghi trust boundary, endpoint nội bộ và thứ tự triển khai; chạy OpenAPI/strict OpenSpec check sau khi contract ổn định.

## 4. Admin frontend và lời mời

- [x] 4.1 [Phase 0/admin P0] Nối danh sách teacher/student với admin list API, server pagination, search và role/status filters; hiển thị tổng sau lọc, role/status/`joinAt` thật và detail. Kiểm tra service/component logic phù hợp, lint/type-check/build; không yêu cầu browser/UI test.
- [x] 4.2 [Phase 0/admin P0] Thêm account detail/audit và nút deactivate có confirm, self/last-admin/error handling; sau thành công tải lại trạng thái server. Kiểm tra API client/logic cho xác nhận, từ chối, stale token/logout states và build; không yêu cầu browser/UI test.
- [x] 4.3 [Phase 0/admin P0] Nối invitation status filter, server pagination/email search và tổng trang; giữ dữ liệu form khi gửi lỗi, hiển thị lỗi backend an toàn và refresh trang hợp lệ sau mutation. Kiểm tra invitation service logic, lint/type-check/build; không yêu cầu browser/UI test.
- [x] 4.4 [Phase 0/admin P0] Áp dụng MeMap visual rules vào Ant Design theme/admin screens: semantic colors, typography, hover ưu tiên, visible actions, focus-visible/keyboard, loading/empty/error/disabled và responsive tables. Xác minh qua code review theo DESIGN/rules và build; không chạy UI/browser/screenshot test theo yêu cầu chủ dự án.

## 5. Tích hợp và bàn giao

- [x] 5.1 [Phase 0/admin P0] Chạy kiểm chứng backend/API/security và build/type-check các repo bị sửa trên môi trường test; xác minh disable chặn request token cũ và socket đang mở, invitation/user pagination đúng tổng, ghi riêng PASS/FAIL/NOT RUN. Không dùng DB thật; không chạy UI test.
- [x] 5.2 [Phase 0/admin P0] Tạo `IMPLEMENTATION_REPORT.md` trong change, ghi mục tiêu, repo/file sửa, API/schema, lệnh và kết quả PASS/FAIL/NOT RUN, giới hạn/việc bàn giao; đối chiếu report với task và trạng thái thực tế trước khi đánh dấu hoàn tất.

## Workflow follow-up

- Không commit, push, deploy hoặc archive trong task apply này. Archive chỉ khi người dùng yêu cầu riêng.
