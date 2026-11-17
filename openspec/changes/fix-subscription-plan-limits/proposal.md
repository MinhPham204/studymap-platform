# Proposal

## Why

Tạo roadmap gọi payment `/api/v1/subscriptions/current/plan-limits` nhưng payment chưa có endpoint; log hai service cho thấy NoResourceFoundException → HTTP 500/Uncategorized error. Category là danh mục chung, không phải lỗi thiếu owner teacher.

## What Changes

- Bugfix hỗ trợ A1/create roadmap, người thực hiện B theo yêu cầu trực tiếp; reviewer dự kiến C cho A1 và người quản lý payment. Không giả có review, không đổi phân công phase.
- Bổ sung endpoint đọc quota gói hiện tại từ JWT và catalog config; tái sử dụng GetCurrentSubscriptionUseCase với synthetic FREE không ghi DB.
- Bổ sung maxRoadmaps vào cấu hình gói và projection quota storage cho API, giữ các giá trị credits/storageGb/AI/pricing hiện có. maxRoadmaps theo tài liệu hiện hữu 3/25/-1; storage dùng trực tiếp storageGb hiện có đổi sang bytes theo yêu cầu tận dụng cấu hình, không áp dụng mức 1/2/3 GB của tài liệu cũ.
- Đồng bộ consumer roadmap: validate envelope code/data và kiểu/quota, upstream lỗi trả lỗi 503 rõ; không bypass quota khi payment lỗi.
- Unit/controller/HTTP contract tests chỉ mock, không app context/DB/Stripe hoặc gọi hệ thống đang chạy.

## Capabilities

### New Capabilities

- `subscription-plan-limits`: đọc quota gói hiện tại và dùng khi tạo roadmap.

### Modified Capabilities

Không thay capability B1 hoặc chính sách assessment/Dxx.

## Impact

payment-service, roadmap-service, docs và OpenSpec root. Không đổi category ownership, không seed/migration/sửa DB, commit/push hoặc deploy/restart container. Không mở endpoint tra tùy ý userId hoặc thay auth. Storage-service internal quota endpoint là phụ thuộc khác, chưa sửa trong bugfix này.
