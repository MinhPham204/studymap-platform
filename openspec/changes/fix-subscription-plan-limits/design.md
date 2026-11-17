# Design

## Context

Xem proposal. Category không có owner; lỗi hiện tại nằm ở hợp đồng quota bị thiếu. Bugfix hỗ trợ A1, người thực hiện B theo chỉ định người dùng; reviewer dự kiến C và payment maintainer, chưa có review. payment không có AGENTS.md riêng; tuân root và kiến trúc ports/services/catalog hiện hữu.

## Goals / Non-Goals

Goals: endpoint quota hiện tại read-only, consumer typed/validated và lỗi upstream 503 rõ. Không đổi dữ liệu DB, subscription, category hoặc giới hạn ở roadmap khi provider không sẵn sàng. Không khởi động app/Stripe/Testcontainers hoặc triển khai container trong phiên này.

## Decisions

- GET `/api/v1/subscriptions/current/plan-limits` trong servlet `/payment`, yêu cầu authenticated JWT; chỉ dùng subject, không nhận userId từ query. Trả ApiResponse hiện hữu `{code:1000,data:{maxRoadmaps,maxStoragePerRoadmap}}`; dung lượng là bytes, -1 chỉ dành maxRoadmaps không giới hạn.
- GetCurrentSubscriptionUseCase tái sử dụng synthetic FREE nếu không có active subscription, không save. GetCurrentPlanLimitsService đọc PlanCatalogPort từ PlanType của subscription; không truy cập DB roadmap, không suy quota từ credits/giá/lượt AI.
- Thêm maxRoadmaps nullable vào catalog config/domain để thiếu cấu hình bị báo lỗi, không âm thầm thành 0/unlimited. maxRoadmaps theo tài liệu 3/25/-1. Theo yêu cầu tiếp tục tận dụng cấu hình hiện có, storage trả từ storageGb 1/20/100 × 1024^3 bytes; không áp dụng quota 1/2/3 GB từ tài liệu cũ, không tự coi storageGb là một quota tổng tài khoản mới. Đây là projection tương thích tên maxStoragePerRoadmap của consumer, không triển khai cộng dồn dung lượng tài khoản. Các field catalog cũ giữ nguyên. Giữ constructor Plan cũ cho compatibility call sites, quota mới chỉ đầy đủ qua catalog đã cấu hình.
- Roadmap giữ path/forward JWT; typed envelope/payload với trường nullable, kiểm tra code 1000/quota hợp lệ. Lỗi HTTP/timeout/schema/config → PAYMENT_PLAN_LIMITS_UNAVAILABLE (1033/503), không expose upstream body. Không fallback sang bỏ kiểm tra hoặc lấy plan từ client.
- Không bổ sung endpoint internal tra userId của storage-service trong bugfix này, tránh mở quyền không được thiết kế. Không ảnh hưởng B1 Published/revision.

## Risks / Trade-offs

- Catalog maxRoadmaps mới phải đi cùng code payment; giữ storageGb và ghi rõ projection bytes trong docs.
- Service đang chạy vẫn là image cũ → cần rebuild/restart riêng sau khi người dùng cho phép; không coi test mock là đã sửa container live.
- Luồng subscribe/Stripe/DB integration và tạo roadmap ghi DB không chạy → kiểm thử bằng mocked ports/controller/HTTP adapter và unit roadmap create.

## Migration Plan

Không migration hoặc DB write. Triển khai payment code+config rồi roadmap consumer khi được giao deploy riêng. Rollback bằng code/config trước đó; không có bước revert dữ liệu. Không thay image/container ở lượt này.
