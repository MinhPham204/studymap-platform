# Bằng chứng triển khai dở dang — 31/10/2026

Owner B, hỗ trợ A/A1; A/C chưa có review được ghi nhận. Không triển khai, migrate hay ghi DB đang dùng. Các container Mongo/RabbitMQ/Redis dưới đây được tạo riêng, không gắn volume của dự án. Các giá trị dùng cho môi trường thử là giả. Không gọi embedding provider thật.

| Kiểm tra | Kết quả | Giới hạn |
| --- | --- | --- |
| `roadmap-service`: `NodeSourceProjectionTest,NodeChatSourceTest` | PASS | Projection và chat source; không phải E2E. |
| `roadmap-service`: `EmbeddingServiceIdentityTest,EmbeddingSourceControllerTest,EmbeddingSourceSecurityTest` | PASS | Test service identity, snapshot và security. |
| `api-gateway`: `EmbeddingSourceGatewaySecurityTest` | PASS | MockMvc: caller đăng nhập bị chặn snapshot nội bộ, route roadmap khác vẫn truy cập được. |
| `roadmap-service`: `EmbeddingOutboxMongoIntegrationTest` | PASS | Mongo 7 replica set tạm: create/edit/delete/soft-delete, CAS, rollback, transaction lồng, realtime duplicate/out-of-order; không có worker AI. |
| `roadmap-service`: `EmbeddingPendingStreamRecoveryTest,EmbeddingPendingStreamRecoveryIntegrationTest` | PASS | Redis tạm, xử lý lỗi giữ pending và reclaim thành công; processor giả lập. |
| `roadmap-service`: `EmbeddingOutboxDispatcherTest` | PASS | Confirm, nack, broker lỗi và fixture JSON. |
| `roadmap-service`: `EmbeddingOutboxDispatcherIntegrationTest` | PASS | Mongo/RabbitMQ tạm: mandatory return, gửi lại, lease hết hạn, kết nối bị từ chối và dừng/khởi động lại RabbitMQ; crash sau confirm được mô phỏng bằng lease hết hạn. Không tuyên bố E2E. |
| `roadmap-ai-service`: `EmbeddingPointerTest,EmbeddingV2TopologyIntegrationTest` | PASS | RabbitMQ tạm: topology v2, retry TTL, DLQ, giữ queue legacy; không chạy consumer embedding. |
| `roadmap-ai-service`: `EmbeddingSourceClientTest` | PASS | OAuth mock, ACTIVE/DELETED, 404/timeout, revision sai, không có service identity. |
| `roadmap-ai-service`: `EmbeddingChunkPlannerTest` | PASS | Model giả: đổi metadata tái dùng vector, sửa một node, node rỗng, đổi model và provider lỗi; planner chưa được nối với worker hoặc DB. |
| SQL `embedding_sync_v2.sql` và `embedding-schema-isolated-test.sql` | PASS | PostgreSQL/pgvector tạm: lưu vector, kiểm tra ràng buộc revision và head khác roadmap bị từ chối, các bảng lịch sử/vector giả còn nguyên. Chưa gắn schema với worker; không chạy lên DB hiện có. |
| `roadmap-ai-service`: `EmbeddingWorkStateIntegrationTest` | PASS | PostgreSQL tạm, source/model giả: revision 5 trước 4, lease hai worker, fencing, staging lỗi rollback, head, tái dùng vector, provider lỗi giữ head cũ, tombstone, nguồn đổi trong lúc xử lý, xóa và tạo lại node. Chưa có listener RabbitMQ hoặc API/editor thật. |
| `EmbeddingRetryPolicyTest,NodeChatRagTest,NodeChatTemperatureTest` cùng test PostgreSQL head | PASS | Backoff/Retry-After bằng đồng hồ giả; retrieval head đúng roadmap/node/revision và fallback. Retry policy chưa nối worker/DLQ. |
| Fixture publisher/consumer | PASS | Hai file JSON giống nhau từng byte và test từng service khớp fixture. |

Tạm dừng theo yêu cầu người dùng: **7/20 task hoàn tất, 13/20 còn lại**. Các ca retry/DLQ của worker, legacy cutover, backfill, và E2E API/editor → CHAT: **NOT RUN/chưa triển khai**. Các lớp reconcile/retrieval và schema hiện là phần việc dở dang, chưa có listener/scheduler nối toàn luồng, các flag mặc định tắt; không chạy script schema vào DB hiện có. Ca restart broker đầu tiên FAIL ở fixture kiểm tra nhãn container trên Windows; đã sửa fixture và chạy lại PASS. Chưa có review thật hoặc smoke provider thật. Trạng thái cụ thể theo checklist `tasks.md`; không hiểu artifacts OpenSpec `done` là tính năng xong.
