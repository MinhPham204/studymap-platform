# Design

## Context

Xem `proposal.md` về động cơ. Khảo sát ngày 2026-11-27, chỉ đọc code và cấu hình, chưa chạy thử.

### Xác thực hiện tại

| Service | Đường công khai đáng chú ý | Kiểm tra bổ sung |
| --- | --- | --- |
| `profile` (3.5.4) | `/internal/users/*/status` (controller kiểm internal key), lời mời, quên mật khẩu, `/email/test` | `ActiveProfileAccountFilter` tra trạng thái theo `sub` |
| `roadmap` (3.5.4) | `/api/roadmap/public/**`, GET published, GET Community | Chain riêng cho `/internal/embedding-sources/**` đã xác minh bằng `EmbeddingServiceIdentity` |
| `notification` (3.5.4) | `/api/v1/notifications/internal` (filter internal key), `/ws/**` (không thấy cấu hình websocket) | `JwtFromQueryParamFilter` cho SSE |
| `storage` (3.5.10) | GET `/file/{id}[/access\|/download]`, `/file/internal/**` (filter internal key) | Quyền file trong service, dựa trên `sub` |

Bốn `TrustedGatewayJwtDecoder` giống nhau: chỉ parse. Gateway và `payment-service` đã xác minh theo Keycloak.

### Đường gọi chuyển tiếp token người dùng

- Trình duyệt → gateway → service.
- Trình duyệt → `storage-service` trực tiếp: `downloadUrl` do service dựng từ `STORAGE_BASE_URL`, mặc định `http://localhost:8088/storage`, và frontend gọi nguyên URL đó kèm token. URL này có thể đã lưu trong bài nộp, câu hỏi.
- Hocuspocus → `roadmap-service` `GET .../draft`. Hocuspocus tự đọc `sub` không xác minh, nhưng chỉ tin sau khi lời gọi này thành công; token lấy mới qua `updateToken(30)` mỗi lần kết nối. Theo code, hiện token tự tạo mang `sub` của owner vào được phòng soạn qua `:1234`.
- `roadmap-service` → AI (knowledge check); AI → `roadmap-service` (`chat-source`).
- Các lời gọi khác giữa service dùng internal API key hoặc gRPC; gateway kiểm tài khoản bằng internal key. Không thấy service nào tự tạo JWT.

### Bề mặt mạng

| Đường | Hiện trạng theo cấu hình |
| --- | --- |
| Redis 6382 | Không mật khẩu. `roadmap-service` áp snapshot từ stream `roadmap-document-updates`, nên ghi được vào stream là ghi được nội dung roadmap; còn có `notification_stream`, kênh khóa tài khoản và bộ đếm |
| RabbitMQ 5672/15672 | Tài khoản có giá trị mặc định trong Compose |
| gRPC 9083 | `security.enabled: false`; tra cứu roadmap theo user, kiểm quyền file |
| Spring Boot Admin 8095 | `anyRequest().permitAll()` |
| `/actuator/**` | `permitAll` trên bốn service, AI và payment; expose `env`, `loggers`. Qua gateway, người đăng nhập bất kỳ tới được `/<service>/actuator/loggers` |
| Compose của submodule | `profile` publish `8084:8082`, `9082`; `roadmap` publish `8083`, `9083`, `8099`; `notification` publish `8091` |

## Goals / Non-Goals

**Goals:**
- Một cách xác minh thống nhất với gateway và với D5 của `secure-ai-service-access`.
- Triển khai và rollback được từng service.
- Không đổi API, DTO, dữ liệu hay quy tắc quyền.

**Non-Goals:**
- Thư viện bảo mật dùng chung; service identity cho gRPC; đổi secret; các mục ngoài phạm vi trong `proposal.md`.

## Decisions

### D1. Mỗi service tự xác minh, đồng thời thu hẹp cổng
Cùng phương án C của `secure-ai-service-access`.
- Chỉ thu hẹp cổng: không chặn được container khác, tiến trình trên host, Hocuspocus bị lợi dụng, hay môi trường không dùng Compose.
- Chỉ xác minh: Redis, gRPC, Admin vẫn đi vòng được.
- Chuyển xác minh hoàn toàn về gateway kèm mTLS: thay đổi hạ tầng lớn hơn phạm vi.

### D2. Cấu hình decoder
- Bean `NimbusJwtDecoder.withJwkSetUri(...)`, `JwtValidators.createDefaultWithIssuer(...)` cộng validator bắt buộc `exp` và `sub`; RS256 mặc định; không kiểm `aud`.
- `spring.security.oauth2.resourceserver.jwt.{issuer-uri,jwk-set-uri}` lấy từ `KEYCLOAK_ISSUER_URI`, `KEYCLOAK_JWK_SET_URI`; mặc định localhost như gateway; rỗng thì dừng khởi động. Dùng JWKS URI để khởi động không phụ thuộc Keycloak.
- Mỗi service giữ bản cấu hình riêng (không có module chung); xóa `TrustedGatewayJwtDecoder`; giữ `CustomAuthoritiesConverter`, entry point, các filter.
- `roadmap-service`: chain embedding giữ decoder và biến `app.embedding-source.*` riêng.
- `notification`: `JwtFromQueryParamFilter` giữ nguyên; token query đi qua cùng decoder. Test đang thay decoder bằng bean `@Primary` tiếp tục dùng được.

### D3. Endpoint công khai giữ hành vi mặc định của Spring Security
Token không hợp lệ trên đường `permitAll` trả 401. Gateway đã làm vậy nên client đi qua gateway không đổi. Không thêm resolver bỏ qua token trên đường công khai, vì dễ che lỗi và tạo hai chế độ xác thực.

### D4. Hocuspocus không sửa code
`roadmap-service` xác minh là đủ, vì `sub` chỉ được dùng sau khi `/draft` chấp nhận chính token đó. Không thêm JWKS vào Hocuspocus để tránh hai nơi cấu hình. Kiểm bằng E2E.

### D5. Token cho yêu cầu dài
Realm trong `keycloak/tech_map-realm.json` không đặt `accessTokenLifespan` (giả định dùng mặc định của Keycloak, chưa kiểm trên server). Frontend hiện làm mới khi còn dưới 30 giây, trong khi chat và sinh nội dung chờ tới 120 giây và AI đọc lại `chat-source` sau khi LLM trả lời. Với các request đó, interceptor yêu cầu hạn tối thiểu 150 giây.
- Không chọn tăng clock skew hoặc lifespan: nới thời gian dùng token cho mọi request.
- Không chọn token service riêng cho bước đọc lại: mất kiểm quyền theo người dùng.

### D6. Cổng Compose
- Đổi sang `127.0.0.1:<host>:<container>`: 8082, 8083, 9083, 8087, 8088, 8091, 8095, 6382, 5672, 15672; cùng các cổng tương ứng trong Compose của submodule (8084, 9082, 8099).
- Giữ: 8090 (client, ngrok, webhook) và 1234 (trình duyệt kết nối trực tiếp). 8085 thuộc change AI.
- Không bỏ hẳn publish vì script trên host (`backfill-ai-vectors.ps1` dùng 15672), chạy service trong IDE và tải file trực tiếp 8088 đang dùng `localhost`.

### D7. Actuator
Ở `profile`, `roadmap`, `notification`, `storage`, `roadmap-ai`, `payment`: `exposure.include: health,info,metrics,loggers` và `management.endpoint.loggers.access: read-only`.
- Không chọn bắt xác thực cho actuator: Spring Boot Admin và healthcheck đang gọi không kèm danh tính.
- Hệ quả: không còn đổi mức log từ Spring Boot Admin.

### Bàn giao giữa các bên

| Bên tiêu thụ | Tác động |
| --- | --- |
| `api-gateway` | Không đổi; các service phải cấu hình cùng issuer |
| `hocuspocus-server` | Token không hợp lệ giờ bị từ chối ở bước tải Draft |
| `roadmap-ai-service` | Token chuyển tiếp hết hạn bị `roadmap-service` từ chối (D5) |
| `memap-admin-frontend`, seed script | Đi qua gateway bằng token thật, dự kiến không đổi; kiểm ở bước tích hợp |
| Hợp đồng CT-01/CT-03 | Không đổi trường hay endpoint; ghi yêu cầu xác thực vào `CONTRACTS.md` |

## Risks / Trade-offs

- [Issuer lệch làm mọi request 401] → Một cặp biến cho tất cả; smoke test token thật từng biến thể Compose; rollout từng service; log lý do, không log token.
- [Keycloak ngừng hoặc đổi khóa] → Dùng cache JWKS, tải lại theo `kid`; không tải được thì từ chối.
- [Máy khác đang tải file qua `:8088` (URL đã lưu) sẽ hỏng sau khi bind loopback] → Trước khi áp dụng cho môi trường có người dùng từ xa, đặt `STORAGE_BASE_URL` qua gateway và xử lý URL cũ; trên máy demo cục bộ không bị ảnh hưởng. Không tự sửa dữ liệu URL.
- [Direct download không qua gateway nên bỏ qua kiểm tài khoản bị khóa] → Có từ trước; thu hẹp bởi loopback, đổi `STORAGE_BASE_URL` là việc triển khai.
- [Container nào đó gọi nhau qua `host.docker.internal` hoặc IP host sẽ hỏng, nhất là trên Linux] → Kiểm cấu hình URI bằng tên biến và smoke test.
- [Redis, RabbitMQ, gRPC vẫn không xác thực mạnh bên trong mạng Compose] → Ghi là rủi ro còn lại, đề xuất change vận hành.
- [Script hoặc test thủ công dùng token tự tạo ngừng chạy] → Dùng token Keycloak của tài khoản demo; test dùng khóa sinh trong test.

## Migration Plan

1. Chốt nhánh và cách cấu hình; commit hoặc phối hợp các thay đổi đang dở trên file chung.
2. Thêm biến Keycloak vào Compose (service chưa đọc nên không đổi hành vi).
3. Áp actuator và cổng loopback; smoke test.
4. Chuyển decoder lần lượt `notification` → `storage` → `profile` → `roadmap`, smoke test sau mỗi service; `roadmap` cuối vì kéo theo Hocuspocus và AI. Frontend D5 triển khai trước `roadmap`.
5. Rollback: quay lại commit/image của riêng service đó hoặc dòng Compose cũ. Không thêm flag tắt xác minh. Không có dữ liệu cần khôi phục.

Cho tới khi cả bốn service và change AI hoàn tất, không tuyên bố đã đóng đường giả JWT.

## Open Questions

Đã xác nhận ngày 2026-11-27 (người dùng B): B thực hiện toàn bộ phần sửa; A và C vẫn review. Chưa xác nhận: D1, D3, D6, D7. Specs và tasks giả định phương án ở các mục này; đổi thì phải cập nhật artifacts trước khi apply (task 1.1).

- Môi trường deploy thật publish cổng, đặt issuer/JWKS và `STORAGE_BASE_URL` thế nào, ai cấu hình? Không chặn code, chặn deploy.
- Có kiểm `aud`/`azp` cho toàn bộ service sau này?
- Khi nào lập change vận hành tiếp theo (B nhận): xác thực Redis/RabbitMQ/gRPC, giá trị mặc định internal API key, `/profile/email/test`, chi tiết `health`?
