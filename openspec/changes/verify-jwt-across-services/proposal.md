# Proposal

Task nhóm: hạng mục bảo mật xuyên service, không thêm Fxx; truy vết vào nghiệm thu quyền Phase 5 (B6).
Owner change: B. B thực hiện toàn bộ phần sửa ở mọi repo, gồm `storage-service` (người dùng B xác nhận ngày 2026-11-27); review giữ theo bảng:

| Repo | Người làm | Reviewer | Ghi chú |
| --- | --- | --- | --- |
| `roadmap-service` | B | A (roadmap, Draft, gRPC), C (quyền lớp) | Service dùng chung A/B/C |
| `profile-service` | B | C (tài khoản, quyền) | `TEAM_PLANS.md` chưa ghi owner |
| `notification-serice` | B | C (thông báo lớp, cảnh báo) | `TEAM_PLANS.md` chưa ghi owner |
| `storage-service` | B | A (owner theo `AGENTS.md`, file/tài nguyên), C (quyền người học) | B sửa trong change này |
| Repo tổng (`docker-compose*.yml`) | B | C (môi trường thử) | |
| `roadmap-ai-service`, `payment-service` | B | A hoặc owner service | Chỉ cấu hình actuator |
| `memap-frontend` | B | A | Làm mới token trước yêu cầu dài |
| `docs` | B | A | |

## Why

`profile-service`, `roadmap-service`, `notification-serice` và `storage-service` tin JWT mà không kiểm chữ ký, issuer hay hạn, trong khi Compose mở cổng của chúng trên mọi interface. Ai gọi được các cổng đó có thể giả `sub` và role; Hocuspocus nhờ `roadmap-service` xác minh token nên cũng bị ảnh hưởng. Cùng file Compose còn mở Redis không mật khẩu, RabbitMQ, gRPC, Spring Boot Admin và các endpoint actuator cho phép đổi cấu hình log không cần đăng nhập, tạo đường đi vòng qua mọi kiểm tra quyền.

Mức độ bằng chứng: đọc code và cấu hình ngày 2026-11-27, **chưa thử khai thác**.

## What Changes

- **BREAKING**: bốn service chỉ chấp nhận JWT có chữ ký, issuer và hạn hợp lệ theo Keycloak; token tự tạo hoặc hết hạn bị từ chối, kể cả trên endpoint công khai nếu request có gửi token.
- Frontend làm mới token đủ hạn trước các yêu cầu AI chạy lâu.
- **BREAKING** (vận hành): Compose chỉ mở trên loopback các cổng nội bộ 8082, 8083, 9083, 8087, 8088, 8091, 8095, 6382, 5672, 15672. Gateway 8090 và Hocuspocus 1234 giữ nguyên.
- **BREAKING** (vận hành): actuator của các service nghiệp vụ không còn expose `env`; `loggers` chỉ đọc.

### Hiện trạng: tái sử dụng, sửa, bổ sung

- Tái sử dụng: cách cấu hình Keycloak của gateway và `payment-service`; decoder đã xác minh `EmbeddingServiceIdentity` và test của nó; filter `?token=` của notification; kiểm tra trạng thái tài khoản của profile.
- Cần sửa: `SecurityConfig` của bốn service, `application.yaml` (actuator), Compose.
- Cần bổ sung: test token cho từng service; cấu hình `KEYCLOAK_ISSUER_URI`/`KEYCLOAK_JWK_SET_URI`.

### Ngoài phạm vi

| Phần | Lý do |
| --- | --- |
| Xác minh JWT, quyền node và cổng 8085 của `roadmap-ai-service` | Thuộc change `secure-ai-service-access` |
| Xác thực/TLS cho gRPC | Cần thiết kế danh tính service-to-service; change này chỉ thu hẹp cổng |
| Mật khẩu Redis, đổi tài khoản mặc định RabbitMQ, giá trị mặc định của internal API key trong Compose | Đổi secret ảnh hưởng mọi client và môi trường đang chạy; cần change vận hành riêng |
| Cổng MinIO 9000/9001 | Có thông tin đăng nhập riêng; chưa khảo sát client nào truy cập trực tiếp |
| `POST /profile/email/test` mở công khai | Lỗi riêng, không liên quan JWT; đề xuất sửa nhanh riêng |
| `health` hiển thị chi tiết thành phần | Spring Boot Admin và chẩn đoán đang dùng |
| Quy tắc phân quyền theo roadmap/lớp, kiểm `aud` | Không đổi trong change này |

## Capabilities

### New Capabilities

- `service-token-verification`: điều kiện để service nghiệp vụ và cộng tác realtime tin danh tính người gọi.
- `internal-surface-exposure`: cổng và endpoint vận hành nào được truy cập từ ngoài mạng nội bộ, và quyền thay đổi chúng.

### Modified Capabilities

Không có. `openspec/specs/` chưa có capability nào về xác thực hoặc bề mặt mạng.

## Impact

- API: không đổi đường dẫn hay DTO. Request mang token không hợp lệ nhận 401.
- Cấu hình: bốn service cần issuer/JWKS trong mọi biến thể Compose và truy cập được JWKS.
- Phụ thuộc: dùng cùng cách cấu hình với `secure-ai-service-access` (còn là đề xuất, chưa chốt phương án); hai change cùng sửa `docker-compose.yml` nên apply lần lượt.
- Dữ liệu: không migrate, không xóa. Không có Dxx OPEN nào chặn change.
