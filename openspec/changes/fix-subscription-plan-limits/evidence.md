# Evidence — fix-subscription-plan-limits

Ngày 23/10/2026, người thực hiện B theo yêu cầu người dùng, hỗ trợ A1/create roadmap. Reviewer dự kiến C/payment maintainer; không ghi đã review. API/runtime code trong payment-service và roadmap-service; tài liệu trong submodule docs, artifacts tại root OpenSpec. Không đổi dữ liệu DB, category, subscription, seed/migration; không commit/push/deploy/restart hoặc archive.

## Nguyên nhân và thay đổi

- Log chẩn đoán trước đó: roadmap gọi payment `GET /payment/api/v1/subscriptions/current/plan-limits`, payment chưa có route → NoResourceFoundException/500. Roadmap generic handler biến RestTemplate exception thành 400/code9999. Category model là danh mục chung, không có owner teacher; không gán lại category để xử lý lỗi này.
- Payment: thêm GetCurrentPlanLimitsUseCase/Service và PlanLimitsController GET `/api/v1/subscriptions/current/plan-limits` trong context `/payment`. Identity từ JWT subject, không lấy query userId; reuse GetCurrentSubscriptionUseCase và PlanCatalogPort, synthetic FREE read-only. Response code/data hiện hữu, chỉ quota, không stripe/customer/secret.
- Catalog: thêm nullable maxRoadmaps vào properties/Plan với YAML FREE=3, PRO=25, ENTERPRISE=-1 theo tài liệu hiện hữu. Constructor Plan cũ giữ để không phá call sites; quota thiếu bị từ chối, không mặc định unlimited. storageGb=1/20/100 hiện hữu giữ nguyên, maxStoragePerRoadmap=storageGb×1024^3 bytes theo yêu cầu tận dụng cấu hình. Không áp dụng mức 1/2/3 GB trong user-manual cũ hoặc tự xây policy cộng dồn tổng tài khoản. Credits/AI/pricing không đổi.
- Roadmap: giữ path/forward bearer và timeouts hiện hữu; typed envelope với JSON creator validate số nguyên int32/int64, không nhận fractional/string/tràn miền thành quota hợp lệ. HTTP/body/code/data/quota sai → AppException PAYMENT_PLAN_LIMITS_UNAVAILABLE code1033/HTTP503, không lộ raw upstream body hoặc bypass quota. Thiếu JWT cục bộ vẫn dùng lỗi auth hiện hữu.
- Controller/unit create kiểm tra quota hiện hữu (đúng giới hạn từ chối, dưới giới hạn cho tạo, -1 không count); upstream lỗi không save roadmap hoặc publish notification; endpoint thật với MockMvc + shared advice xác minh 503/1033 thay vì generic400/9999.
- Fixture cũ của RoadmapServiceTest được sửa từ UsernamePasswordAuthenticationToken chứa mock Jwt sang JwtAuthenticationToken có subject thật trong token giả; request dùng builder thay mock/unused stubs. Giữ các assertion quota cũ, không skip/xóa test hoặc giảm assertion. Không sửa baseline test khác.

## Lệnh và kết quả

Môi trường JDK21, Maven wrapper hiện hữu. Dùng descriptor tạm `.plan-limits-verification.pom.xml` copy pom gốc chỉ đổi build.directory thành `target/plan-limits-verification` để tách output IDE; không sửa pom/dependency. Descriptor đã xóa trong finally.

| Repo / lệnh | Kết quả |
| --- | --- |
| payment-service: `./mvnw.cmd -f .plan-limits-verification.pom.xml -Dtest=CurrentPlanLimitsTest test` | PASS 6, failures/errors/skipped 0 |
| roadmap-service: `./mvnw.cmd -f .plan-limits-verification.pom.xml -Dtest=PaymentRestClientTest,RoadmapServiceTest test` | PASS 9 (4 HTTP adapter + 5 service/controller), failures/errors/skipped 0 |
| `openspec validate fix-subscription-plan-limits --strict` | PASS |
| git diff --check tại payment-service, roadmap-service và docs | PASS; Git cảnh báo CRLF ở các docs có sẵn không phải lỗi test |
| Unit/config/controller/HTTP mock tổng | PASS 15/15; không cộng lần chạy lặp vào tổng |
| Full suite/Testcontainers, DB/Stripe/Redis, real JWT/gateway, E2E create roadmap qua UI | NOT RUN theo giới hạn task |
| Rebuild/restart container và ghi DB/create roadmap thật | NOT RUN |

Báo cáo từng service: `target/plan-limits-verification/surefire-reports`; log `target/plan-limits-verification.log`. Tests mới kiểm tra YAML binding catalog sản xuất bằng Binder/YamlPropertiesFactoryBean trong bộ nhớ, synthetic FREE không gọi save, PRO/ENTERPRISE, config override/invalid, auth principal/query isolation, bearer/path, invalid/fractional/string/empty/upstream500/timeout, create/no-save/status503. Không SpringBootTest hoặc start DB/container trong các test được chọn. Warnings Mockito dynamic agent/MapStruct/MockBean có sẵn không làm test fail; không tuyên bố baseline suite khác đã đạt.

## Bàn giao và trạng thái runtime

Hợp đồng/config tại [payment README](../../../docs/payment-service/README.md#đồng-bộ-plan-limits-cho-create-roadmap--23102026), [CONTRACTS](../../../docs/codex/CONTRACTS.md#6-bugfix-hợp-đồng-quota-create-roadmap--23102026). Source gồm PlanLimitsController/GetCurrentPlanLimitsService/PlanCatalogAdapter và PaymentRestClient.

Code đã hoàn tất và kiểm chứng trong phạm vi mock/read-only. Container hiện tại vẫn dùng image cũ; cần rebuild/restart **payment-service và roadmap-service** ở bước triển khai riêng trước khi thử giao diện thực. Không chạy thử submit tạo roadmap vào DB hiện dùng. Không có migration hoặc bước sửa category. Internal plan-limits-for-user của storage-service vẫn là task khác, không tự mở endpoint tra userId tùy ý trong bugfix này. OpenSpec B1 giữ 18/21, không bị đóng/đổi trạng thái vì sửa quota.
