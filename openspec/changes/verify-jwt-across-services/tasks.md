# Tasks

Owner và người thực hiện: B. Reviewer theo bảng trong `proposal.md`. Chưa bắt đầu; chỉ apply khi được yêu cầu.

## 1. Điều kiện bắt đầu

- [ ] 1.1 [B/B6] Xác nhận D1, D3, D6, D7; ghi người và ngày vào `design.md`, cập nhật artifacts nếu chọn khác.
- [ ] 1.2 [B/B6] Chốt nhánh cho từng submodule và thứ tự với `secure-ai-service-access`; kiểm chứng bằng `git status` từng repo, liệt kê file đang dở và không gom vào commit của change.

## 2. Cấu hình Keycloak dùng chung

- [ ] 2.1 [B/B6] Thêm `KEYCLOAK_ISSUER_URI`, `KEYCLOAK_JWK_SET_URI` cho bốn service trong `docker-compose.yml` và các override `dev`, `local`, `internal-key`, cùng Compose của submodule; kiểm chứng `docker compose ... config --quiet` cho từng tổ hợp, không in output đã nội suy.

## 3. notification-serice

- [ ] 3.1 [B/B6] Thay decoder theo D2, thêm cấu hình vào `application.yaml`, cập nhật README; test với khóa sinh trong test và JWKS giả: hợp lệ giữ `sub`/role, sai khóa/issuer/hạn, thiếu `exp`/`sub`, `alg=none`, sửa payload, cấu hình rỗng, JWKS không phản hồi, SSE `?token=` đúng và giả, đường internal bằng key. Chạy `./mvnw.cmd test`.

## 4. storage-service

- [ ] 4.1 [B/B6] Thay decoder theo D2, cập nhật cấu hình và README; test bộ token như 3.1, khách đọc file công khai, token giả trên đường file công khai, `/file/internal/**` bằng key, upload và download có quyền. Chạy `./mvnw.cmd test`. Cần 1.1.

## 5. profile-service

- [ ] 5.1 [B/B6] Thay decoder theo D2, cập nhật cấu hình và README; test bộ token như 3.1, tài khoản không hoạt động vẫn bị từ chối, đường status bằng internal key, đường công khai không token. Chạy `./mvnw.cmd test`.

## 6. Token cho yêu cầu dài ở frontend

- [ ] 6.1 [B/B3] Interceptor trong `memap-frontend` yêu cầu hạn token tối thiểu 150 giây cho chat và sinh nội dung node, các request khác giữ nguyên; test cả hai nhánh và lỗi làm mới token. Chạy `npm.cmd test -- --run`, `type-check`, `lint`; tách lỗi baseline. Làm trước 7.2.

## 7. roadmap-service

- [ ] 7.1 [B/B6] Thay decoder của chain chính theo D2, giữ chain embedding; cập nhật cấu hình và README; test bộ token như 3.1, khách đọc Community/published/public, token giả trên đường công khai, Draft theo quyền, `EmbeddingServiceIdentityTest` vẫn đạt. Chạy `./mvnw.cmd test`.
- [ ] 7.2 [B/B6] Trên stack thử, kiểm Hocuspocus không sửa code: người có quyền sửa và lưu được, token tự tạo bị từ chối, kết nối lại sau khi token cũ hết hạn thành công; ghi bằng chứng.

## 8. Cổng và actuator

- [ ] 8.1 [B/B6] Áp D6 cho `docker-compose.yml` và Compose của submodule, chỉ sửa dòng cổng vì file đang có thay đổi cục bộ; kiểm trên stack thử: `localhost` vẫn gọi được, máy khác không kết nối được, healthcheck đạt, đọc được API quản trị RabbitMQ tại `127.0.0.1:15672` (địa chỉ `backfill-ai-vectors.ps1` dùng khi `-Apply`; không chạy `-Apply`).
- [ ] 8.2 [B/B6] Áp D7 cho `application.yaml` của sáu service; test hoặc smoke test: POST `loggers` bị từ chối cả trực tiếp lẫn qua gateway, `env` không còn, `health` đạt và Spring Boot Admin hiển thị service.

## 9. Kiểm chứng tích hợp và bàn giao

- [ ] 9.1 [B/B6] Với token Keycloak thật và dữ liệu giả, qua gateway và trực tiếp: đăng nhập, hồ sơ, roadmap, lớp, quiz, Community, upload/download, thông báo SSE, editor, chat và knowledge check; token tự tạo nhận 401 ở 8082, 8083, 8088, 8091 và qua Hocuspocus. Ghi PASS/FAIL/NOT RUN.
- [ ] 9.2 [B/B6] Cập nhật README repo tổng (mục xác thực và cổng) và `docs/codex/CONTRACTS.md`; ghi rủi ro còn lại, điều kiện `STORAGE_BASE_URL` cho môi trường từ xa; chạy `openspec.cmd validate verify-jwt-across-services --strict --no-interactive` và gửi A, C review.
