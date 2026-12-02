# Design

## Context

Khảo sát ngày 2026-11-27 trên code đang có trong workspace (gồm phần chưa commit của `add-ai-credit-metering`). Chỉ đọc code/cấu hình, chưa chạy thử khai thác.

| Điểm | Hiện trạng | Hệ quả |
| --- | --- | --- |
| `NodeSummaryService` ← `NodeAIController` | Đọc node từ Mongo của AI qua `RoadMapService`, không kiểm quyền; trả `originalContent` | Người đăng nhập bất kỳ đọc được node riêng |
| `NodeScopeHandler` GENERATE | Cùng nguồn, không kiểm quyền; phát `IngestNodeMessage` ngay sau khi sinh | Lộ tên/mô tả qua kết quả sinh; xóa và ghi lại vector legacy của node |
| `TestSendMessageController` | Nhận nguyên `IngestNodeMessage` từ client, đi được qua gateway (`/ai/**`) | Người đăng nhập bất kỳ ghi đè vector legacy bằng nội dung tùy ý |
| `TestRoadmapGrpcController` | Trả tên roadmap theo ID | Lộ tên roadmap riêng |
| `RoadmapScopeHandler` QUIZ | Chỉ dùng `options.title` | Không đọc dữ liệu roadmap; không cần sửa |
| `TrustedGatewayJwtDecoder` | Chỉ parse; không kiểm chữ ký, issuer, hạn | Ai gọi được `:8085` giả được mọi `sub` và role |
| `docker-compose.yml`, `roadmap-ai-service/docker-compose.yml` | `"8085:8085"` | Cổng mở trên mọi interface của host |

Mức ảnh hưởng thật của việc ghi đè RAG: hai đường ghi trên chỉ đặt metadata `roadmapId`, `nodeId`. Node chat hiện tại lọc theo `sourceRevision` và chỉ nhận đoạn có trong nội dung nguồn (`NodeChatRagFactory.retrieve`), nên theo code, dữ liệu bị chèn **không đi vào câu trả lời chat**; `RagAdvisorFactory.buildNodeAdvisor` không có nơi gọi. Tác hại còn lại là sửa/xóa dữ liệu bảng `ai.vector_store` và tiêu chi phí embedding.

Compose đặt `MONGODB_URL` của AI vào DB riêng, không phải DB của `roadmap-service`. Vì vậy hai đường node hiện có thể đọc bản sao cũ hoặc không thấy roadmap (suy ra từ cấu hình, chưa kiểm chứng trên stack).

Các hợp đồng liên quan: CT-01 trong `docs/codex/CONTRACTS.md`; `RoadmapNodeChatSourceController`; `RequireEditAccessAspect`.

## Goals / Non-Goals

**Goals:**
- Mọi đường AI đọc hoặc sinh theo node đều được `roadmap-service` quyết định quyền, theo danh tính đã xác minh.
- `sub` dùng để tính credit và lượt chat không giả được qua AI service.
- Thay đổi nhỏ, không đổi frontend, không migrate dữ liệu.

**Non-Goals:**
- Sửa decoder/cổng của bốn service còn lại; RabbitMQ, Redis, actuator.
- Gỡ consumer legacy, đồng bộ embedding mới.
- Quyền theo lớp/allocation; role mới; đổi giá credit/hạn mức.

## Decisions

### D1. Tóm tắt dùng lại `chat-source`
`NodeSummaryService` gọi `NodeChatSourceClient.load` (JWT người gọi) trước `creditGate`; dùng `nodeLabel` và `plainText`. Lỗi dùng sẵn `NODE_CHAT_FORBIDDEN/SOURCE_NOT_FOUND/SOURCE_UNAVAILABLE/SOURCE_TOO_LARGE` (403/404/503/413). `originalContent` giữ tên trường nhưng là văn bản thuần. Không tải lại nguồn sau khi sinh vì kết quả không được lưu.
- Không chọn: tự kiểm `permissions` trên bản sao Mongo của AI (bản sao không đảm bảo đồng bộ, lặp quy tắc quyền).
- Không chọn: gỡ endpoint (change credit đã tính phí cho nó; xem Q3).

### D2. Endpoint quyền sửa mới cho GENERATE
`chat-source` chỉ chứng minh quyền xem nên không dùng cho GENERATE. Thêm vào `roadmap-service`:

```
GET /road-map/api/roadmap/{roadmapId}/nodes/{nodeId}/authoring-context
Authorization: Bearer <JWT người dùng>
200 { "code": 1000, "result": { "roadmapId", "nodeId", "roadmapName", "roadmapDescription", "nodeLabel" } }
401 chưa xác thực · 403 không phải owner/EDIT · 404 roadmap đã xóa/không có, hoặc node không có
```

- Thứ tự kiểm: roadmap chưa xóa → owner hoặc `EDIT` → node. Người không có quyền không dò được node.
- Tìm node trong `RoadmapDraft` trước, không có mới dùng `RoadMap` hiện tại; tên và mô tả roadmap cũng ưu tiên Draft. Editor (Hocuspocus) chỉ phát `DRAFT_CHECKPOINT` và sự kiện này chỉ ghi vào Draft, nên Draft giữ nhãn mới nhất. Chỉ đọc, không gọi `getOrInitialize`.
  - Sửa ngày 2026-11-28 (B duyệt): bản đầu ưu tiên `RoadMap` hiện tại nên node đổi tên trong editor trả tên cũ.
- Controller mới trong `com.techmap.roadmap`, đăng ký vào `sharedGlobalExceptionHandler.assignableTypes`.
- AI thêm `NodeAuthoringContextClient` cùng cách cấu hình với `NodeChatSourceClient` (`app.node-chat.roadmap-base-url`, timeout, ánh xạ lỗi, đối chiếu `roadmapId`/`nodeId` trả về).
- Không chọn: `GET .../draft` có sẵn (yêu cầu role `TEACHER`, khởi tạo Draft khi đọc, trả cả bản nháp); gRPC mới (thêm proto và truyền danh tính mà không lợi hơn).

### D3. Bỏ ingest ở GENERATE
Xóa lời gọi `ingestNodePublisher` trong `NodeScopeHandler`. Giữ `IngestNodePublisher`, `IngestNodeListener` và queue legacy để `automate-node-embedding-sync` ngừng có kiểm soát (không purge message). Change đó vẫn giữ phần "đồng bộ sau khi lưu"; khi apply, task 5.1 của nó chỉ còn phần này.

### D4. Gỡ hai controller test
Xóa `TestSendMessageController`, `TestRoadmapGrpcController`. Xóa `RoadMapService` và `RoadMapRepository` của AI nếu không còn nơi dùng, để không tái sử dụng đường đọc không kiểm quyền; giữ dữ liệu Mongo.
- Không chọn: giữ sau profile/flag (vẫn là đường ghi không kiểm quyền khi bật nhầm).

### D5. AI service tự xác minh JWT, kèm bind loopback (đã chốt phương án C)

| Phương án | Chặn giả `sub` từ ngoài host | Chặn từ máy host / container khác | Chi phí |
| --- | --- | --- | --- |
| A. Chỉ không publish / bind loopback | Có | Không | Sửa Compose; môi trường không dùng Compose vẫn hở |
| B. Chỉ kiểm chữ ký theo Keycloak | Có | Có | Thêm cấu hình, AI cần tới JWKS, token giả khi test hết dùng được |
| **C. B + bind loopback** | Có | Có; thêm lớp chặn vì gọi thẳng còn bỏ qua kiểm tài khoản bị khóa ở gateway | Tổng của A và B |

Chọn C: B sửa nguyên nhân, A thu hẹp bề mặt.

- Thay bean trong `SecurityConfig` bằng `NimbusJwtDecoder.withJwkSetUri(...)` với `JwtValidators.createDefaultWithIssuer(...)` cộng validator bắt buộc `exp`, `sub`; thuật toán mặc định RS256. Xóa `TrustedGatewayJwtDecoder` của AI.
- Thuộc tính `spring.security.oauth2.resourceserver.jwt.{issuer-uri,jwk-set-uri}` lấy từ `KEYCLOAK_ISSUER_URI`, `KEYCLOAK_JWK_SET_URI`, mặc định localhost giống gateway; rỗng thì dừng khởi động. Dùng `jwk-set-uri` để khởi động không phụ thuộc Keycloak.
- Không kiểm `aud` (gateway và payment-service hiện không kiểm; xem Q5).
- Giữ nguyên `CustomAuthoritiesConverter`, `sseAwareBearerTokenResolver`, `/callback/**`.
- Compose: thêm hai biến cho `roadmap-ai-service` ở `docker-compose.yml` và các override đang đặt chúng cho gateway/payment (`dev`, `local`, `internal-key`); issuer là URL công khai, JWKS dùng địa chỉ mà container tới được. Đổi publish thành `"127.0.0.1:8085:8085"` ở cả hai file Compose.

### Ảnh hưởng tới service khác

| Bên | Ảnh hưởng |
| --- | --- |
| `api-gateway` | Không đổi. Cùng realm/issuer nên token đã qua gateway vẫn qua AI; AI phải cấu hình **cùng issuer** |
| `roadmap-service` → AI (knowledge check) | Vẫn chuyển JWT giáo viên + internal key. Token hết hạn giữa chừng giờ bị AI từ chối, hiện ra như lỗi AI |
| AI → `roadmap-service` (`chat-source`, `authoring-context`) | Chuyển token đã xác minh; `roadmap-service` chưa đổi decoder |
| AI → `payment-service` | Không đổi (internal key). `sub` gửi sang đã đáng tin |
| AI → `roadmap-service` embedding (client credentials), n8n callback, RabbitMQ | Không đổi |
| Spring Boot Admin, healthcheck, ngrok | Không đổi (mạng nội bộ / gateway) |
| Frontend | Đi qua gateway, không đổi. Stream `?token=` hết hạn đã bị gateway từ chối từ trước |
| `profile`, `notification`, `storage`, `roadmap` | Không đổi và **vẫn tin JWT chưa kiểm chữ ký** |

## Risks / Trade-offs

- [`:8083` vẫn nhận JWT giả và đang publish, nên nội dung node riêng vẫn đọc được qua đó] → Ghi rõ trong bàn giao; xử lý ở change `verify-jwt-across-services` (Q6). Không tuyên bố đã đóng lỗ hổng ở mức hệ thống. Token giả đi qua `:8083` tới AI vẫn bị AI từ chối.
- [Issuer lệch giữa Keycloak, gateway và AI làm mọi request AI 401] → Cấu hình cùng biến; smoke test token thật cho từng biến thể Compose; log lý do từ chối, không log token.
- [Keycloak đổi khóa hoặc tạm ngừng] → Nimbus tự tải lại khi gặp `kid` mới; khi không tải được thì từ chối, không hạ cấp.
- [Node vừa thêm chưa kịp lưu qua realtime → GENERATE trả 404 và không trừ credit] → Kiểm trên stack thật; nếu xảy ra thường xuyên, mở change frontend để lưu trước khi sinh. Không nhận tên node từ client.
- [Người đang dùng GENERATE/summary mà không có entry quyền, ví dụ giáo viên lớp chỉ được truy cập qua allocation, sẽ bị 403] → Đúng theo quy tắc quyền hiện hữu; xác nhận ở Q2.
- [Script kiểm thử thủ công dùng JWT tự tạo ngừng hoạt động] → Dùng token Keycloak của tài khoản demo; unit test dùng cặp khóa sinh trong test.

## Migration Plan

1. Commit code `add-ai-credit-metering` trong `roadmap-ai-service` trước; không gom hai change vào một commit.
2. Triển khai `roadmap-service` có `authoring-context` (chỉ thêm, không phá caller).
3. Triển khai AI service cùng cấu hình Keycloak và Compose. Nếu AI lên trước `roadmap-service`, GENERATE bị lỗi nhưng không mở thêm quyền.
4. Smoke test trên môi trường thử.
5. Rollback: quay lại image/commit AI trước đó và Compose cũ; endpoint mới ở `roadmap-service` để lại được. Không đặt flag tắt xác minh. Không có dữ liệu cần khôi phục.

## Open Questions

Đã xác nhận (người dùng B): ngày 2026-11-27, B thực hiện toàn bộ phần sửa (Q6), A và C vẫn review; ngày 2026-11-28, Q1–Q3. Q4, Q5 chưa xác nhận.

| # | Câu hỏi | Đề xuất / đã chốt | Chặn |
| --- | --- | --- | --- |
| Q1 | Chọn phương án A, B hay C cho JWT/cổng? Có ai cần gọi `:8085` từ máy khác? | **Đã chốt 2026-11-28: C** | Nhóm task 4 |
| Q2 | GENERATE chỉ cần owner/`EDIT`, hay thêm role `TEACHER` như các API Draft? | **Đã chốt 2026-11-28: chỉ owner/`EDIT`** | 2.1, 3.2 |
| Q3 | `originalContent` đổi sang văn bản thuần, bỏ trường, hay gỡ cả endpoint tóm tắt (frontend chưa gọi)? | **Đã chốt 2026-11-28: văn bản thuần** | 3.1 |
| Q4 | Môi trường deploy thật publish cổng ra sao, issuer/JWKS nào, ai cấu hình? | Chủ dự án xác nhận | Deploy, không chặn code |
| Q5 | Có cần kiểm `aud`/`azp`? | Chưa, làm chung cho mọi service sau | Không |
| Q6 | Ai nhận change tiếp theo cho decoder/cổng của bốn service còn lại, RabbitMQ, Redis, actuator? | **Đã chốt: B.** Decoder, cổng và actuator ở `verify-jwt-across-services`; xác thực Redis/RabbitMQ/gRPC chưa có change | Không |
