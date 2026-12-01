# Proposal

Task nhóm: B1 (Phase 1; liên quan F03 và CT-01). Đây là sửa lỗ hổng bảo mật có từ trước change `add-ai-credit-metering`.
Owner: B. B thực hiện toàn bộ phần sửa, gồm endpoint mới trong `roadmap-service` (người dùng B xác nhận ngày 2026-11-27). Reviewer chính: A (đồng thời owner endpoint nguồn trong `roadmap-service`). C review quyền đọc/sửa node.
Repo bị tác động: `roadmap-ai-service`, `roadmap-service`, repo tổng (`docker-compose*.yml`), `docs`.

## Why

`roadmap-ai-service` tin mọi định danh mà client đưa vào: tóm tắt và sinh nội dung node không kiểm quyền trên roadmap, còn JWT được chấp nhận mà không kiểm chữ ký trong khi cổng 8085 mở ra máy host. Người biết ID có thể đọc nội dung node riêng; người gọi được cổng 8085 có thể giả `sub` để tiêu credit và lượt chat của người khác.

Mức độ bằng chứng: kết luận từ đọc code và cấu hình, **chưa thử khai thác**. Riêng việc `:8085` nhận JWT tự tạo đã được dùng để kiểm thử credit trên stack local (`add-ai-credit-metering/LOCAL-6.1-REPORT.md`).

## What Changes

- Tóm tắt node (`POST /ai/node/summary`, `GET /ai/node/summary/{roadmapId}/{nodeId}`) lấy nguồn từ `roadmap-service` bằng JWT của người gọi, theo quyền xem giống node chat. Không còn đọc bản sao `RoadMap` trong DB của AI.
- Sinh nội dung node (`POST /ai`, `NODE`/`GENERATE`) yêu cầu quyền sửa roadmap (owner hoặc `EDIT`), kiểm ở `roadmap-service` qua một endpoint chỉ đọc mới.
- Từ chối quyền xảy ra trước khi trừ credit và trước khi gọi provider.
- Sinh nội dung node không còn tự phát sự kiện ghi chỉ mục RAG.
- **BREAKING**: gỡ `POST /ai/test/ingest-node` và `GET /ai/test/grpc/roadmap/{id}` (cả hai không kiểm quyền; không thấy frontend gọi).
- **BREAKING**: `roadmap-ai-service` chỉ chấp nhận JWT có chữ ký, issuer và hạn hợp lệ theo Keycloak. JWT tự tạo dùng trong kiểm thử thủ công sẽ bị từ chối.
- **BREAKING** (vận hành): Compose chỉ mở cổng 8085 trên loopback của máy host.
- **BREAKING** (dữ liệu trả về): `originalContent` của tóm tắt là văn bản thuần thay vì HTML đang lưu.

### Hiện trạng: tái sử dụng, sửa, bổ sung

- Tái sử dụng: `NodeChatSourceClient` và endpoint `chat-source` (đã kiểm quyền xem); quy tắc quyền sửa của `RequireEditAccessAspect`; cách cấu hình Keycloak của gateway và payment-service.
- Cần sửa: `NodeSummaryService`, `NodeScopeHandler` (GENERATE), `SecurityConfig` của AI, Compose.
- Cần bổ sung: endpoint ngữ cảnh soạn nội dung node trong `roadmap-service`; client tương ứng trong AI; test từ chối truy cập và test token.
- Đã kiểm, không cần sửa: quiz cấp roadmap (`ROADMAP`/`QUIZ`) chỉ dùng `options.title`, không đọc dữ liệu roadmap nào; credit trừ vào người gọi.

### Ngoài phạm vi

- `profile-service`, `roadmap-service`, `notification-serice`, `storage-service` cũng dùng `TrustedGatewayJwtDecoder` và đang publish cổng. Change này **không** đóng đường giả JWT vào các service đó; trong đó `:8083` vẫn cho đọc nội dung node riêng bằng JWT giả. Thuộc change `verify-jwt-across-services`.
- Cổng RabbitMQ, Redis và `/actuator/**` mở không xác thực của AI service.
- Gỡ consumer/queue ingest legacy và đồng bộ embedding sau khi lưu (thuộc `automate-node-embedding-sync`).
- Giao diện frontend; đổi giá credit hoặc hạn mức chat; kiểm quyền theo lớp/allocation.

## Capabilities

### New Capabilities

- `ai-node-content-authorization`: quyền trên roadmap/node cho mọi tác vụ AI đọc hoặc sinh nội dung node, và giới hạn tác dụng phụ của tác vụ đó.
- `ai-service-token-verification`: điều kiện để `roadmap-ai-service` tin danh tính người gọi và phạm vi mạng mở cổng của service.

### Modified Capabilities

Không có. `openspec/specs/` chưa có capability nào về quyền hoặc xác thực của AI service.

## Impact

- API: thêm `GET /road-map/api/roadmap/{roadmapId}/nodes/{nodeId}/authoring-context` (A review, cập nhật CT-01). Tóm tắt và sinh nội dung node trả thêm 403/404/503.
- Cấu hình: AI service cần `KEYCLOAK_ISSUER_URI`, `KEYCLOAK_JWK_SET_URI` trong mọi biến thể Compose; AI phải truy cập được JWKS.
- Phụ thuộc: thực hiện sau khi code của `add-ai-credit-metering` trong `roadmap-ai-service` đã được commit (sửa chung file). Trùng một phần task 5.1 của `automate-node-embedding-sync` (bỏ trigger ingest của GENERATE).
- Không migrate hay xóa dữ liệu. Không có Dxx OPEN nào chặn change; câu hỏi cần chốt nằm ở `design.md`.
