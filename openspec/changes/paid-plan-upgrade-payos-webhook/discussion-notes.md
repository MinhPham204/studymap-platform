# Ghi chú thảo luận: paid-plan-upgrade-payos-webhook

Tài liệu này ghi lại quyết định nghiệp vụ và vấn đề còn mở để cùng thảo luận. Đây không phải proposal, spec, design hoặc danh sách task; chưa cho phép triển khai.

## Đã chốt

- Chỉ public API Gateway cổng `8090` bằng ngrok để payOS gọi webhook `/payment/webhooks/payos`; chưa cần public frontend. `returnUrl` và `cancelUrl` của trình duyệt là hai URL riêng.
- Quyền lợi plan theo kỳ gồm Credit AI, số lượt **tạo roadmap mới**, và số **byte upload mới**. Roadmap và file từ kỳ trước được giữ nguyên và không chiếm quota kỳ mới.
- Xem/chỉnh sửa roadmap cũ không trừ lượt tạo. Xóa roadmap không hoàn lượt. Upload file mới vào roadmap cũ vẫn trừ quota upload kỳ hiện tại; xóa file không hoàn byte upload đã dùng.
- Theo dõi riêng `periodUploadedBytes` (chỉ tăng) và `totalStoredBytes` (dung lượng file còn lưu, có thể tăng/giảm). Việc tham chiếu file cũ mà không tạo bản sao vật lý không tính upload mới.
- Credit subscription theo kỳ tách khỏi Credit mua thêm. Credit mua thêm không hết hạn và không bị ảnh hưởng khi nâng cấp. Credit subscription cũ đã quy đổi thành khấu trừ phải hết hiệu lực; kỳ mới cấp đầy đủ quyền lợi sau khi payOS xác nhận thanh toán.
- Nâng cấp PRO lên plan cao hơn là mua một kỳ plan mới thay thế kỳ cũ. Kỳ cũ đóng lại và lưu lịch sử; kỳ mới bắt đầu từ lúc thanh toán được xác nhận và có đầy đủ quota plan mới. Giá thanh toán bằng giá plan mới trừ khoản khấu trừ đã chốt.
- Không tự động xóa roadmap hoặc file khi plan hết hạn. Không âm thầm nâng cấp theo giá khấu trừ đã lỗi thời.

## Đang phân tích, chưa chốt

- Mức giới hạn tổng dung lượng file còn lưu và/hoặc chính sách retention; giới hạn tổng chỉ bổ sung, không thay thế quota upload theo kỳ. Chưa chọn ngưỡng hay thời hạn xóa.
- Tỷ trọng giá trị của Credit, byte upload, lượt tạo roadmap; có xét thời gian còn lại hay không; quy tắc làm tròn VND, mức khấu trừ tối đa và giá tối thiểu.
- Cách tính quota khi thay file, versioning, deduplication và upload thất bại/gián đoạn.
- Giữ chỗ quyền lợi chưa dùng khi order đang chờ thanh toán so với kiểm tra lại tại webhook; cách xử lý payment đã thành công nhưng giá trị khấu trừ không còn hợp lệ.
- Nâng cấp liên tiếp, order trùng/đồng thời, webhook trùng, thanh toán thất bại, order hết hạn và đồng thời tiêu quota trong lúc checkout.
- Cấu hình ngrok URL ổn định và đăng ký webhook với payOS; cần xác định frontend return/cancel URL dùng được trong môi trường demo.

## Phạm vi phân tích tiếp

Đánh giá mô hình quota theo kỳ, chi phí lưu dữ liệu cũ lâu dài, phương án định giá khấu trừ ba loại quyền lợi kèm ví dụ, cơ chế order an toàn giữa các service và các trường hợp có thể bị lợi dụng. Chưa viết `proposal.md`, `design.md`, `specs/` hoặc `tasks.md` và chưa sửa code.
