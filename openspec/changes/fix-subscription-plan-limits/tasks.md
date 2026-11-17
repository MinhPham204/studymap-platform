# Tasks

Owner thực hiện B theo yêu cầu người dùng; hỗ trợ A1, reviewer dự kiến C/payment maintainer, chưa có review. Repo: payment-service, roadmap-service, docs và OpenSpec root. Không sửa DB/seed/migration/commit/push/deploy. Không phụ thuộc Dxx của B1.

## 1. API provider payment

- [x] 1.1 [B/A1 bugfix] Bổ sung catalog maxRoadmaps 3/25/-1 và read-only current plan-limits dùng JWT/current subscription/storageGb; unit/controller tests chứng minh FREE synthetic không save, đúng ba gói, auth/config fail closed; ghi hợp đồng/config trong docs.

## 2. Consumer roadmap

- [x] 2.1 [B/A1 bugfix] Đồng bộ typed/validated envelope và lỗi PAYMENT_PLAN_LIMITS_UNAVAILABLE 503; HTTP mock tests kiểm tra JWT/path/payload/lỗi; unit create giữ quota và không save khi upstream lỗi; cập nhật hợp đồng consumer.

## 3. Kiểm chứng hợp đồng và bàn giao

- [x] 3.1 [B/A1 bugfix] Chạy selected unit/controller/HTTP tests hai service và strict OpenSpec, ghi evidence PASS/FAIL/NOT RUN và cách rebuild riêng; không chạy DB/Stripe hoặc container integration. Không gọi health/mock là create roadmap E2E.

## Workflow follow-up

- Chạy kiểm thử tạo roadmap trên môi trường DB thử riêng khi được giao; rebuild/restart payment và roadmap là bước triển khai riêng, chưa thực hiện.
