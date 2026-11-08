# Proposal

## Why

Admin Payment Catalog hiện chỉ cho chỉnh sửa PRO dù payment-service hỗ trợ FREE, PRO và PREMIUM. Điều này khiến FREE không thể được vận hành đúng chính sách và PREMIUM bị ẩn khỏi giao diện, lịch sử và thống kê.

## What Changes

- Render và quản lý đúng ba plan FREE, PRO, PREMIUM từ catalog backend.
- Cho chỉnh quyền lợi FREE nhưng khóa giá, active và visible; cho chỉnh đầy đủ giá, quyền lợi, active và visible của PRO/PREMIUM.
- Siết validation backend để catalog bắt buộc có đúng ba loại plan và các bất biến FREE luôn miễn phí, hoạt động, hiển thị.
- Giữ nguyên versioning, snapshot đơn hàng và snapshot quyền lợi theo kỳ.
- Đồng bộ lịch sử, thống kê gói ẩn và tài liệu hợp đồng public catalog.

## Capabilities

### New Capabilities

- `payment-plan-catalog`: catalog quản trị và công khai ba tier FREE, PRO, PREMIUM cùng tính bất biến của order/entitlement snapshot.

### Modified Capabilities

## Impact

- Repo `memap-admin-frontend`: trang catalog, service types và giao diện responsive theo hệ thống admin hiện có.
- Repo `payment-service`: validation catalog, public read và test bảo toàn snapshot.
- Repo `docs`: contract catalog/payment và mô tả API public.
- Không thay đổi API shape, PayOS, credit ledger hoặc logic sử dụng/khấu trừ tài nguyên.
