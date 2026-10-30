# Design

## Context

Xem proposal.md. C3 có progress/missing/deadline, C4 có lastActivity và roster; publisher Redis Streams cùng notification consumer/SSE đã có. D12 xác nhận 08:00; dùng Asia/Bangkok (UTC+7).

## Goals / Non-Goals

Tái sử dụng dữ kiện học phía server; không thêm microservice hay endpoint cho phép tự kích lịch gửi. Không sửa lịch sử kết quả, không tự thêm email hoặc thông báo abandoned.

## Decisions

- Scheduler trong roadmap-service gọi báo cáo theo owner thật của lớp; tìm node chưa xong có deadline, chỉ lấy allocation đã bắt đầu. Inactive tính từ hoạt động học, không từ chấm bài.
- LearningAlert là outbox Mongo riêng. ID băm scope/type/receiver/enrollment/deadline hoặc inactivity basis; insert trước publish, cập nhật sentAt sau publish. Nếu crash giữa hai bước, consumer dedup theo eventId. Loại mới dùng notification _id ổn định và insert nguyên tử, duplicate-key chỉ acknowledge, tránh race nhiều worker và không cần thêm index vào DB hiện hữu. Không dùng ID Redis làm khóa nghiệp vụ.
- Trước retry/read tính lại scope hiện tại. Hết quyền, đổi phiên bản/hạn, đã hoàn thành hoặc có hoạt động mới thì cảnh báo không còn hiệu lực. Học sinh chỉ đọc cảnh báo của mình trong enrollment hiện tại; owner đọc cảnh báo của lớp.
- Template CLASS_LEARNING_ALERT riêng trong notification-serice; nội dung chuông chỉ chung chung, chi tiết lấy từ GET /api/classes/{classId}/learning-alerts. Link chứa classId và alertId, không gửi nội dung riêng vào inbox còn lưu sau khi rời lớp.
- Thời gian server injectable trong test; scheduler chỉ phát lúc 08:00. Retry lịch kế tiếp, không phát ngoài lịch do API người dùng.

## Risks / Trade-offs

Lịch quét không chạy khi service ngừng → lần chạy ngày sau xét điều kiện hiện tại, không bù cảnh báo đã hết hiệu lực. Nhiều instance → eventId và consumer dedup bảo vệ inbox. Đồng thời đổi quyền trong lúc publish → chi tiết luôn kiểm tra lại khi đọc. Tính báo cáo toàn lớp có chi phí theo dữ liệu hiện tại; không mở truy cập DB chéo.

## Migration Plan

Collection mới được tạo khi ghi, không backfill kết quả. Scheduler ở roadmap-service và consumer/chuông dùng hệ thống hiện hữu; không dựng stack/container/helper kích riêng cho C. Unit/API tests dùng clock và database kiểm thử đã xác định; nghiệm thu qua ứng dụng chung, không seed DB thay luồng nghiệp vụ. Không triển khai môi trường thật trong task này.
