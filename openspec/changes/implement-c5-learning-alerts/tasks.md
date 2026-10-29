# Tasks

Owner C/C5/F06, reviewer B coi đã review theo người dùng; phối hợp A/B, phụ thuộc C2/C3/C4 và D11/D12. Repo roadmap-service, notification-serice, memap-frontend, repo tổng.

## 1. Lịch quét và dữ kiện

- [x] 1.1 [C/C5] Thêm outbox và lịch 08:00 UTC+7 cho due-soon 24h/overdue và inactive 7 ngày; kiểm thử clock, optional/pending, sửa hạn, enrollment/nhóm/version, lỗi gửi/retry/dedup và phân quyền API PASS; tài liệu hợp đồng cùng mã.

## 2. Kênh và giao diện

- [x] 2.1 [C/C5] Thêm template/consumer dedup và chuông dẫn đúng cảnh báo lớp, API/UI có lý do/hạn và kiểm tra quyền; test consumer và UI lỗi/quyền/link PASS, build/lint/TypeScript không thêm lỗi baseline; ghi hợp đồng transport.

## 3. Nghiệm thu tích hợp

- [ ] 3.1 [C/C5, C6] Kiểm tra scheduler/outbox/consumer/SSE/API/UI hiện hữu trên cấu hình chung với hai lớp tạo qua ứng dụng, không dùng container/helper kích riêng hoặc seed DB. Giữ kiểm thử clock trong test của service; ghi riêng lịch thực 08:00 đã/chưa kiểm chứng vào ACCEPTANCE.md, chạy hồi quy và OpenSpec strict. Không dừng Redis chung khi nhóm đang sử dụng.
