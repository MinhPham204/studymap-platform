# Báo cáo triển khai — Admin P1 vận hành, catalog, hỗ trợ và giám sát

Ngày cập nhật: 07/11/2026
Change: `admin-p1-operations-catalog-support-and-observability`

## Mục tiêu và kết quả

Hoàn thiện công cụ admin P1 theo các capability catalog Payment, tra cứu/case hỗ trợ giao dịch, metadata roadmap, giám sát Storage, dashboard vận hành và audit tập trung. Các service tiếp tục sở hữu dữ liệu của mình; API admin kiểm soát quyền phía backend. Không thêm quyền xem nội dung private, thao tác tài chính, xóa file hay hoàn tiền.

## Repo và khu vực thay đổi

- `payment-service`: catalog versioned với kiểm tra phiên bản, admin API/lịch sử, order snapshot giữ nguyên; API tra cứu order/payment/subscription/credit và case hỗ trợ; metrics; audit outbox cho catalog/case; confirm/retry khi phát audit.
- `profile-service`: metrics user/invitation/email delivery; audit projection/query mở rộng từ P0, allowlist trường/action, khử trùng lặp và seed chuyển tiếp từ bảng P0; audit cho account/invitation mutations.
- `roadmap-service`: metadata roadmap admin, metrics, audit outbox cho thao tác danh mục và metrics job import.
- `storage-service`: metrics usage/quota và tổng quan file/candidate, trạng thái UNKNOWN khi không xác minh được, không xóa dữ liệu.
- `memap-admin-frontend`: màn catalog, hỗ trợ giao dịch/case, roadmap/storage, dashboard độc lập từng nguồn, audit và operations jobs; menu, service client, README route và style hover/focus/keyboard/responsive theo giao diện MeMap.
- `api-gateway`: xác minh route/prefix hiện có để nối các endpoint service.
- `docs` và change: hợp đồng API/metrics/audit trong `API_CONTRACTS.md`; bổ sung báo cáo này.
- `profile-service`, `roadmap-service`, `storage-service`: đặt cấu hình protobuf không xóa output Java đã sinh khi chạy `compile-custom`, tránh Maven lifecycle làm mất generated messages.

## Hợp đồng/API và schema

Các endpoint metrics, audit, quyền truy cập, phân trang và allowlist event được mô tả trong [API_CONTRACTS.md](API_CONTRACTS.md). Catalog Payment dùng phiên bản active trong Mongo, optimistic concurrency, publish hiệu lực ngay; order giữ snapshot. Case hỗ trợ không sửa order/payment/grant/balance. Roadmap chỉ trả metadata; Storage scan chỉ đọc. Audit dùng outbox của service phát sinh và projection idempotent ở Profile; migration `V20261107_02__admin_audit_projection.sql` tạo bảng/index và seed audit P0. Migration chưa chạy trên database thật.

## Kiểm chứng

| Phạm vi | Lệnh/kiểm tra | Kết quả |
| --- | --- | --- |
| Payment | `./mvnw '-Dtest=PlanCatalogVersionPersistenceIT,AdminPlanCatalogControllerTest,AdminPlanCatalogSecurityTest,AdminPaymentSupportReadServiceIT,AdminPaymentSupportSecurityTest,AdminPaymentMetricsServiceTest' test` | PASS — 12 tests; Mongo replica-set môi trường local thử nghiệm |
| Payment order snapshot | `./mvnw '-Dtest=CreatePaymentOrderServiceTest' test` | PASS — 3 tests |
| Profile | `./mvnw '-Dtest=InvitationServiceAdminExpiryTest,AdminOperationsMetricsControllerTest,AdminAuditEventProjectorTest,AdminUserServiceTest,AdminAuditQueryServiceTest,InvitationControllerAuditTest' test` | PASS — 22 tests, gồm duplicate projection, allowlist/secret filtering, outcome/correlation sanitization, event timestamp đến muộn, paging/security; PostgreSQL persistence/migration chưa chạy |
| Roadmap | `./mvnw '-Dtest=AdminRoadmapMetricsServiceTest,AdminRoadmapOverviewServiceIT,AdminAuditOutboxWriterTest' test` | PASS — 4 tests; metadata integration dùng Mongo thử nghiệm |
| Storage | `./mvnw '-Dtest=AdminStorageMetricsServiceTest,AdminStorageOversightServiceIT,AdminStorageOversightSecurityTest' test` | PASS — 4 tests; các kiểm tra quota/A3 liên quan trước đó PASS — 29 tests |
| Admin frontend | `npx tsc --noEmit`; ESLint tập trung các trang/service admin; `npm run build` | PASS; build có cảnh báo lockfile root và React 18 hiện có |
| OpenSpec | `openspec validate admin-p1-operations-catalog-support-and-observability --strict` | PASS — `Change ... is valid` |

## PASS / FAIL / NOT RUN cho tích hợp

- PASS: catalog publish/version/history, quyền admin, order snapshot và tra cứu giao dịch/case ở môi trường Mongo thử nghiệm; metrics service Payment.
- PASS: roadmap metadata query/metrics/audit writer và Storage quota/oversight/security ở các test backend; Profile metrics/list/audit query/projector qua test.
- PASS: dashboard tải độc lập theo nguồn và hiển thị `UNAVAILABLE` khi không có durable job source; kiểm tra bằng typecheck/lint/build và code path.
- PASS: audit projection khử trùng lặp theo event ID, allowlist loại secret/raw payload, outcome an toàn, query phân trang/sắp xếp ổn định/quyền; writer/outbox theo service.
- NOT RUN: chạy đồng thời toàn bộ stack qua API Gateway/Rabbit/PostgreSQL và xác nhận luồng xuyên service trên một môi trường tích hợp hoàn chỉnh; các service được kiểm chứng riêng bằng unit/integration tests.
- NOT RUN: áp dụng migration PostgreSQL `V20261107_02` lên database (kể cả database thật); cần chạy theo quy trình triển khai migration có kiểm soát.
- NOT RUN: kiểm thử browser/UI/screenshot theo quyết định chủ dự án.
- NOT RUN: giao dịch PayOS live, deploy, commit hoặc archive.
- NOT RUN: đo SLO/độ trễ dashboard và projection; SLO vẫn là câu hỏi mở của change.

Không có UI test nào được chạy. Các test backend, typecheck, lint và production build không thay thế kiểm tra UI trực quan.

## Giới hạn và bàn giao

- Nguồn durable cho lỗi background jobs chưa tồn tại ở Payment/Storage; API trả `UNAVAILABLE`/`null` như đã định nghĩa, dashboard không hiển thị số 0 giả.
- Audit projection có thể trễ theo queue/outbox. Unit test xác nhận sự kiện đến muộn giữ nguyên `occurredAt`; migration và consumer Rabbit/PostgreSQL chưa được rehearsal xuyên stack.
- Chạy migration Profile, cấu hình Rabbit/Gateway production, so sánh baseline trên môi trường staging và triển khai cần quy trình vận hành riêng. Không thực hiện migration live, deploy hay archive trong task này.
- Không yêu cầu B/C review; giao diện được rà qua code và build, không qua trình duyệt.

## Hoàn tất checklist

Đối chiếu báo cáo với checklist: 16/16 task đã hoàn tất, gồm báo cáo này; các giới hạn/chưa kiểm chứng được liệt kê rõ ở trên. `openspec validate admin-p1-operations-catalog-support-and-observability --strict` PASS trước và sau khi đánh dấu task cuối. Change chưa được archive.
