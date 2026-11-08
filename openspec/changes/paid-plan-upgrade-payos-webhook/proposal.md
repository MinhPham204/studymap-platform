# Proposal

## Why

Billing hiện chỉ có FREE/PRO và giới hạn tổng roadmap, dung lượng đang lưu theo roadmap. Giáo viên cần gói cao hơn PRO, quota tạo/upload theo từng kỳ và một luồng nâng cấp PayOS công bằng, không cấp trùng quyền lợi hoặc tính lại giá sau khi thanh toán. Domain API chưa hoạt động nên cần đưa webhook qua ngrok vào API Gateway; PayOS không có sandbox riêng, vì vậy webhook connectivity test dùng payload mẫu từ confirm-webhook và không tạo giao dịch thật.

## What Changes

- **BREAKING**: Đổi `maxRoadmaps` từ số roadmap đang sở hữu thành số lượt tạo mới trong kỳ; đổi `storageGb` từ sức chứa mỗi roadmap thành GB upload mới trong kỳ. API/DTO/UI, kiểm tra quota và dữ liệu hiện có phải chuyển theo hợp đồng mới, không âm thầm diễn giải số liệu cũ.
- Bổ sung plan trả phí cao hơn PRO trong catalog và Billing; hiển thị gợi ý nâng cấp khi Credit không đủ hoặc chạm quota tạo/upload, giữ tùy chọn mua Credit riêng khi thiếu Credit.
- Quản lý kỳ subscription và quota Credit, lượt tạo roadmap, byte upload theo kỳ; lưu snapshot giá, quyền lợi, tỷ trọng Credit 50% / upload 30% / roadmap 20% theo plan. Credit mua riêng giữ độc lập.
- Nâng cấp chỉ lên plan giá cao hơn: định giá theo giá trị ba quyền lợi trả tiền chưa dùng, không có trần theo thời gian; giữ chỗ trước khi tạo payment link, chuyển đúng một lần giá trị còn lại sang kỳ mới sau webhook hợp lệ. Kỳ mới bắt đầu lúc nâng cấp thành công và nhận đầy đủ quyền lợi; kỳ cũ đóng lại.
- Theo dõi `totalStoredBytes` và giới hạn tổng có thể cấu hình như điều kiện bổ sung cho upload. Chưa đặt ngưỡng mặc định bắt buộc, chưa tự xóa dữ liệu; hành vi khi chưa cấu hình phải giữ tương thích.
- Dùng ngrok public API Gateway `8090` và đăng ký `/payment/webhooks/payos` cho PayOS live; frontend vẫn chạy local. Tách webhook khỏi return/cancel URL. Kiểm tra callback bằng sample payload từ confirm-webhook, không tạo payment thật.

## Capabilities

### New Capabilities

- `subscription-period-entitlements`: Quota theo kỳ, snapshot quyền lợi, lịch sử và giới hạn tổng storage bổ sung.
- `paid-plan-upgrade`: Báo giá, giữ chỗ, thanh toán, chuyển giá trị và cấp kỳ mới an toàn qua PayOS.

### Modified Capabilities

Không có main spec payment hiện hữu; change này kế thừa và thay thế các quyết định tương ứng trong `payos-payment-integration` khi triển khai, chưa sync vào main specs.

## Impact

- Owner chính: payment/billing tích hợp; phối hợp A cho `roadmap-service`, `storage-service`, `memap-frontend`; reviewer hợp đồng do chủ dự án chỉ định. Không suy đoán người dùng là A/B/C. Repo: `payment-service`, `roadmap-service`, `storage-service`, `memap-frontend`, `api-gateway`/Compose và tài liệu hợp đồng.
- Phụ thuộc: change `payos-payment-integration`, PayOS live key/checkout/webhook hiện có, admin catalog thuộc task riêng; không đưa màn quản trị catalog vào phạm vi này.
- Giới hạn tổng storage chưa có ngưỡng được duyệt. Cần cấu hình optional và giữ dữ liệu cũ; không seed/migration vào DB thật trong task này.
