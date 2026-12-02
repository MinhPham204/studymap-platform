# Tasks

Owner: B. Review: A (nguồn, quyền ở `roadmap-service`), C (quyền đọc/sửa). Đang apply từ 2026-11-28 trên nhánh `b/ai-credit-metering` (repo tổng, `roadmap-ai-service`, `roadmap-service`).

## 1. Điều kiện bắt đầu

- [x] 1.1 [B/B1] Xác nhận code `add-ai-credit-metering` trong `roadmap-ai-service` và `roadmap-service` đã được commit, chốt nhánh làm việc; kiểm chứng `git status` không còn file chung chưa commit.
- [x] 1.2 [B/B1] Chốt Q1–Q3 trong `design.md` và ghi người xác nhận, ngày; cập nhật specs/tasks nếu chọn khác đề xuất.

## 2. Quyền soạn node ở roadmap-service

- [x] 2.1 [B/B1] Thêm `GET /api/roadmap/{roadmapId}/nodes/{nodeId}/authoring-context` theo D2 (chỉ đọc, `RoadMap` rồi `RoadmapDraft`), đăng ký vào exception handler dùng chung. Cần Q2.
- [x] 2.2 [B/B1] Test endpoint: owner, `EDIT`, `VIEW`, người ngoài trên roadmap `PUBLIC`/riêng, chưa đăng nhập, roadmap đã xóa, node chỉ ở Draft, node không tồn tại, không tạo Draft khi đọc. Chạy `./mvnw.cmd -Dtest=<lớp test mới> test` trong `roadmap-service`.
- [x] 2.3 [B/B1] Sửa `authoring-context` ưu tiên Draft theo D2 (phát hiện khi smoke test 28/11); test node đổi tên trong Draft, node thiếu trong Draft, không có Draft; build lại và kiểm trên stack thử.
  - 2026-11-28: `NodeAuthoringContextTest` 12 và `NodeChatSourceTest` 7 PASS (không chạy lại cả suite sau sửa này); trên stack, node đổi tên trong editor dùng tên mới sau 2154 ms (4/4 PASS).

## 3. Quyền trên node ở roadmap-ai-service

- [x] 3.1 [B/B1] Chuyển `NodeSummaryService` sang `NodeChatSourceClient` theo D1; test cả `POST`/`GET`: thành công, node rỗng không trừ credit, 403/404/503 không gọi credit và provider, response lỗi không chứa dữ liệu node; cập nhật `AiCreditMeteredTasksTest` đang dựa trên `RoadMapService`. Cần Q3.
- [x] 3.2 [B/B1] Thêm `NodeAuthoringContextClient` và dùng trong `NodeScopeHandler` GENERATE trước `creditGate`; thiếu ID trả 400; test thành công, 403/404/503, response lệch ID, hoàn credit khi provider lỗi vẫn đúng. Cần 2.1.
- [x] 3.3 [B/B1] Bỏ phát `IngestNodeMessage` trong GENERATE và test không có sự kiện ingest; ghi vào task 5.1 của `automate-node-embedding-sync` phần đã làm, giữ publisher/listener/queue legacy.
- [x] 3.4 [B/B1] Xóa `TestSendMessageController`, `TestRoadmapGrpcController` và `RoadMapService`/`RoadMapRepository` của AI nếu hết tham chiếu; kiểm chứng bằng tìm kiếm toàn workspace không còn caller và service compile được.

## 4. Xác minh JWT và cổng

- [x] 4.1 [B/B1] Thay `TrustedGatewayJwtDecoder` bằng decoder theo D5, thêm cấu hình Keycloak vào `application.yaml`, dừng khởi động khi rỗng. Cần Q1.
- [x] 4.2 [B/B1] Test với cặp khóa sinh trong test và JWKS giả: token hợp lệ giữ `sub`/role; sai khóa, sai issuer, hết hạn, thiếu `exp`/`sub`, `alg=none`, sửa payload, `?token=` sai trên đường stream, JWKS không phản hồi, internal knowledge check với token sai không trừ credit.
- [x] 4.3 [B/B1] Thêm `KEYCLOAK_ISSUER_URI`/`KEYCLOAK_JWK_SET_URI` cho AI trong `docker-compose.yml` , các override `dev`, `local`, `internal-key` và `roadmap-ai-service/docker-compose.yml`; publish `127.0.0.1:8085:8085` ở cả hai file Compose. Chỉ sửa dòng liên quan vì file đang có thay đổi chưa commit; kiểm chứng bằng `docker compose ... config --quiet` cho từng tổ hợp, không in output đã nội suy.
  - 2026-11-28: PASS cho base, `dev`, `local`, `local`+`internal-key`, +`stripe` và Compose standalone của AI. Biến thể `auth` không hợp lệ từ trước change (`depends_on` tới `profile-db` bị đưa vào profile; lỗi y hệt với `docker-compose.yml` ở HEAD).
- [x] 4.4 [B/B1] Cập nhật README của `roadmap-ai-service`, README repo tổng (mục xác thực) và CT-01 trong `docs/codex/CONTRACTS.md` với endpoint mới, cấu hình mới và rủi ro còn lại ở các service khác.

## 5. Kiểm chứng và bàn giao

- [x] 5.1 [B/B1] Chạy `./mvnw.cmd test` trong `roadmap-ai-service` và `roadmap-service`; ghi PASS/FAIL/NOT RUN, tách lỗi baseline.
  - 2026-11-28, `roadmap-ai-service`: 217 test, 0 fail, 0 error, 2 skipped (integration cần biến môi trường). `AiserviceApplicationTests` NOT RUN (loại bằng `-Dtest`: context test cần hạ tầng và cấu hình thật).
  - 2026-11-28, `roadmap-service`: 930 test, 4 failure, 5 error, 92 skipped → FAIL. 6 lỗi có sẵn, tái hiện y hệt trên bản `git archive HEAD` (`A5VideoGateApiTest` 1, `LegacyCompletionGuardTest` 2, `RoadmapActivityCreationServiceTest` 2, `RoadmapDraftAttachmentTest` 1). 3 error còn lại do không có MongoDB tại `localhost:27017` (`CommunityLegacyMongoIT` 1, `AdminRoadmapOverviewServiceIT` 2). `RoadmapServiceApplicationTests` NOT RUN (cùng lý do). 17 test của `NodeAuthoringContextTest` và `NodeChatSourceTest` PASS.
- [ ] 5.2 [B/B1] Trên stack thử với token Keycloak thật và dữ liệu giả: chat, sinh node, tóm tắt, knowledge check, stream job đi qua gateway; người ngoài bị 403 và số dư không đổi; token tự tạo gọi `:8085` bị 401; máy khác không kết nối được 8085; sinh cho node vừa thêm trong editor.
  - 2026-11-28: một phần, xem `LOCAL-5.2-REPORT.md`. Token, cổng, quyền, tóm tắt, chat, stream, sinh node, node mới thêm qua máy chủ cộng tác và đường knowledge check tới credit gate PASS. NOT RUN: truy cập từ máy khác thật, sinh knowledge check thành công. Phát hiện: `authoring-context` trả tên cũ khi node đã đổi tên trong Draft (D2 ưu tiên roadmap hiện tại).
- [ ] 5.3 [B/B1] Chạy `openspec.cmd validate secure-ai-service-access --strict --no-interactive`, gửi A và C review, ghi kết quả và liên kết change `verify-jwt-across-services` cho phần còn lại (Q6).
