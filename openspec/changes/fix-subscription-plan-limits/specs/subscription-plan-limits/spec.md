# Spec Delta

## Purpose

Khôi phục hợp đồng quota giữa payment-service và roadmap-service để tạo roadmap dùng đúng gói hiện tại, trả lỗi rõ khi không đọc được quota mà không thay đổi dữ liệu subscription.

## ADDED Requirements

### Requirement: Read current plan limits
Payment SHALL trả maxRoadmaps và maxStoragePerRoadmap theo catalog của gói hiện tại cho JWT subject; request không được chọn tài khoản khác. Đọc quota SHALL không ghi subscription, người chưa có active subscription dùng synthetic FREE hiện hữu. Dung lượng SHALL tính bytes.

#### Scenario: User without subscription
- **WHEN** tài khoản không có active subscription gọi endpoint
- **THEN** trả quota FREE từ cấu hình và không gọi save subscription

#### Scenario: Paid or unlimited plan
- **WHEN** current subscription là PRO hoặc ENTERPRISE
- **THEN** quota lấy đúng catalog của gói đó, không dùng FREE hoặc giá trị từ client

#### Scenario: Unauthenticated request
- **WHEN** không có JWT hợp lệ
- **THEN** security từ chối trước khi trả quota, không mở endpoint public hoặc nhận userId tùy ý

### Requirement: Fail closed on unavailable or invalid quota
Roadmap SHALL validate payment envelope/data/quota trước khi cho create tiếp tục. Upstream error hoặc response thiếu/sai SHALL trả mã lỗi dịch vụ 503 rõ và không ghi roadmap; không ngầm cho unlimited hoặc lộ body upstream.

#### Scenario: Valid quota response
- **WHEN** payment trả code 1000 và quota hợp lệ
- **THEN** consumer chuyển đúng quota và existing create kiểm tra count hoặc unlimited theo hợp đồng

#### Scenario: Payment failure or malformed response
- **WHEN** HTTP lỗi/timeout hoặc thiếu quota/code sai/giá trị không hợp lệ
- **THEN** trả PAYMENT_PLAN_LIMITS_UNAVAILABLE và không ghi roadmap

### Requirement: Preserve existing plan configuration
Implementation SHALL tái sử dụng PlanCatalog và giữ các field credits/storageGb/AI/pricing cũ. Quota bổ sung SHALL cấu hình rõ, không suy từ lượt AI hoặc giá, không ghi plan/subscription vào DB để sửa lỗi.

#### Scenario: Catalog projection
- **WHEN** cấu hình quota từng gói được bind vào catalog
- **THEN** endpoint trả quota mới mà các giá trị pricing/credits/storage cũ không đổi
