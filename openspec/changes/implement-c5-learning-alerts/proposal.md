# Proposal

## Why

Học sinh cần nhắc bài bắt buộc sắp đến hạn/quá hạn; giáo viên cần biết học sinh ngừng hoạt động. D12 đã chốt kênh In-App và lịch 08:00, cần tích hợp với dữ kiện C3/C4 thay vì suy đoán từ trang đã mở.

## What Changes

- Quét lúc 08:00 Asia/Bangkok: nhắc trước 24h và quá hạn cho học sinh; inactive đủ 7 ngày cho giáo viên.
- Lưu outbox chống lặp, kiểm tra lại enrollment/nhóm/phiên bản/deadline trước gửi lại.
- Mở cảnh báo từ chuông vào trang lớp có kiểm tra quyền, dùng notification-service hiện hữu.

## Capabilities

### New Capabilities
- `class-learning-alerts`: cảnh báo học tập theo lớp, quyền hiện tại và lịch cố định.

### Modified Capabilities

Không có spec chính hiện hữu tương ứng (`openspec list --specs` rỗng).

## Impact

Owner C/C5/F06, reviewer B (được coi đã review theo chỉ dẫn người dùng), phối hợp A/B cho nguồn dữ kiện. Repo roadmap-service, notification-serice, memap-frontend và repo tổng. Phụ thuộc C2/C3/C4, D01/D10/D11/D12 đã chốt; không thêm email/push, không cảnh báo abandoned 3 ngày ngoài yêu cầu. Không deploy hay sửa dữ liệu thật.
