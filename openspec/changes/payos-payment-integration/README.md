# Thảo luận: chuyển Stripe sang payOS

Đây là ghi chú quyết định để cùng hoàn thiện change. Chưa phải proposal, spec hoặc task triển khai.

## Đã chốt với chủ dự án

- Chuyển cổng thanh toán từ Stripe sang payOS.
- Luồng thanh toán: tạo order nội bộ → tạo payment link payOS → người dùng thanh toán → xác minh webhook → đối chiếu orderCode và số tiền → ghi nhận thanh toán → cấp credit hoặc kích hoạt gói đúng một lần.
- Giá thanh toán qua payOS sử dụng VND.
- Không dùng subscription tự động kiểu Stripe. Khi gói hết hạn, hệ thống nhắc người dùng thanh toán lại.
- Giá và cấu hình gói do admin quản lý trong một task riêng; change này không xây màn hình quản trị gói.
- Khi gói trả phí hết hạn, quyền lợi trở về FREE.
- Tạm ẩn gói ENTERPRISE khỏi danh mục mua gói.
- Tài nguyên đã tạo vượt hạn mức FREE vẫn được xem; không cho tạo thêm tài nguyên thuộc loại đang vượt hạn mức.
- Nhắc thanh toán lại bằng email và thông báo trong ứng dụng; giao diện web có panel nhắc sau khi hết hạn.
- Hành động “Hủy” trong panel có nghĩa là từ chối gia hạn gói đã hết hạn; cần đặt nhãn rõ nghĩa, ví dụ “Không gia hạn”.
- Credit mua thêm không hết hạn và vẫn dùng được khi người dùng từ PRO trở về FREE.
- Backend theo dõi riêng ba nguồn credit: FREE theo kỳ, PRO theo kỳ và credit mua thêm; giao diện có thể hiển thị tổng số dư khả dụng nhưng lịch sử cần truy vết nguồn.
- FREE được cấp 50 credit mỗi kỳ để trải nghiệm AI; không cộng dồn và hết hạn khi kỳ cấp kết thúc.
- Credit PRO chưa dùng không cộng dồn và hết hạn khi kỳ PRO kết thúc. Mỗi kỳ PRO thanh toán thành công được cấp credit mới đúng một lần.
- Tài khoản FREE nhận quyền lợi credit FREE, tài khoản PRO nhận quyền lợi credit PRO; không cấp đồng thời cả hai quyền lợi.
- Khi tiêu credit, ưu tiên trừ credit còn hiệu lực thuộc quyền lợi gói hiện tại (FREE hoặc PRO), rồi mới trừ credit mua thêm. Một tác vụ có thể trừ từ nhiều nguồn.
- Kỳ FREE theo tháng lịch tại múi giờ Việt Nam: từ 00:00 ngày 1 đến trước 00:00 ngày 1 tháng sau. Mỗi người dùng chỉ được cấp 50 credit FREE một lần trong mỗi tháng khi đang ở FREE.
- Khi FREE → PRO, credit FREE chưa dùng hết hiệu lực lúc PRO được kích hoạt; credit PRO chỉ được cấp sau khi thanh toán được xác nhận.
- Khi PRO → FREE lúc kỳ PRO kết thúc, credit PRO chưa dùng hết hiệu lực. Nếu người dùng chưa được cấp credit FREE trong tháng hiện tại thì cấp 50 credit FREE cho phần còn lại của tháng; nếu đã cấp thì chờ tháng kế tiếp.
- Mỗi lần cấp credit theo gói có khóa duy nhất theo người dùng, nguồn credit và kỳ cấp; refresh, webhook lặp hoặc chuyển gói qua lại không được cấp trùng.
- Tác vụ AI tiêu credit theo chi phí của tác vụ; không áp thêm giới hạn số lượt AI theo gói. Loại bỏ hoặc điều chỉnh metadata `aiGenerationsPerMonth` để giao diện không quảng bá một giới hạn không được thực thi.
- Tích hợp payOS qua môi trường live. Chủ dự án đã có tài khoản pay-in/pay-out, key thật và đã thử nghiệm thành công. Không ghi key vào change hoặc mã nguồn; chỉ dùng cấu hình bí mật của môi trường chạy.
- Mỗi kỳ gói được thanh toán thành công thì cấp credit của kỳ đó đúng một lần; không cấp trước khi xác nhận thanh toán.
- Giá và danh mục gói được xem công khai, không yêu cầu đăng nhập; tạo order và xem dữ liệu cá nhân vẫn yêu cầu xác thực.
- Hoàn tiền xử lý thủ công ở một task sau; change này không xây API/UI hoàn tiền.
- Chấp nhận hướng giải quyết cho cả bảy vấn đề kỹ thuật và hợp đồng liệt kê bên dưới.
- Sau thao tác “Nhắc lại sau”, không mở lại panel trong 24 giờ dù refresh hoặc mở tab mới; email và thông báo trong ứng dụng gửi một lần cho mỗi kỳ gói hết hạn.
- Dự án đang ở giai đoạn phát triển; database hiện chưa có thanh toán Stripe thật, nên không cần di chuyển giao dịch thanh toán cũ.
- Mua credit riêng là một phần của change này, dùng cùng luồng order → payment link payOS → webhook xác minh → cộng credit đúng một lần.
- Khi hoàn tất toàn bộ tasks của change, tạo file báo cáo triển khai trong thư mục change, nêu phạm vi đã làm, repo/file bị sửa, kiểm tra đã chạy và trạng thái PASS/FAIL/NOT RUN, cùng quyết định còn mở.
- Mọi thay đổi giao diện trong change phải dùng lại design system, token, component, kiểu chữ, spacing và pattern tương tác hiện có để đồng nhất với toàn dự án; ưu tiên có hover/focus/active states phù hợp và giao diện cần được hoàn thiện chỉn chu, dễ nhìn, hợp lý trong ngữ cảnh StudyMap.
- Không yêu cầu kiểm thử giao diện cho change này. Không cần B hoặc C review; hoàn thành các task và báo cáo theo yêu cầu là đủ.

## Cần chốt trước khi viết yêu cầu nghiệm thu

- Xác nhận tiếp tục dùng repo payment-service hiện tại cho phần tích hợp payOS.
- Nguồn cấu hình giá VND và thời hạn gói trong thời gian task quản trị gói chưa hoàn thành; giá tại lúc tạo order cần được lưu để không đổi theo catalog về sau.
- Giá và lượng credit của gói nạp thêm trong thời gian task admin quản lý catalog chưa hoàn thành.
- Có cần chức năng pay-out trong change này hay tài khoản pay-out chỉ là khả năng sẵn có của kênh payOS.

## Phạm vi mua credit riêng

- Cho người dùng FREE hoặc PRO mua một gói credit một lần bằng VND; giá và số credit của từng gói được cấu hình, giao diện admin cấu hình làm ở task riêng.
- Tạo order nội bộ loại `CREDIT_TOP_UP`, tạo payment link payOS, chỉ cộng vào ví sau khi webhook hợp lệ và đối chiếu orderCode/số tiền; cùng một order chỉ cộng một lần.
- Credit nạp thêm vào nguồn riêng với credit FREE/PRO và không hết hạn; giao diện có thể hiển thị tổng khả dụng. Ledger ghi rõ nguồn `PURCHASE` và orderId để truy vết.
- Không tự gia hạn hoặc tự nạp lại credit. Khi thiếu credit, người dùng có thể chọn mua gói nạp thêm.

## Vấn đề cũ cần giải quyết trong cùng change

1. Giới hạn quyền gọi API consume credit: hiện request mang userId tự khai, JWT không buộc khớp user hoặc xác nhận caller nội bộ.
2. Ràng buộc referenceId và kiểm tra lại user, amount, featureType khi nhận request lặp; tránh trả transaction của user khác.
3. Giữ nhất quán balance, ledger và sự kiện RabbitMQ khi một bước ghi hoặc publish lỗi; thiết kế retry/idempotency và outbox hoặc giao dịch phù hợp.
4. Hoàn thiện vòng đời order, payment, kích hoạt/hết hạn gói và đối soát; webhook payOS đã xác minh là tín hiệu cập nhật, xử lý event lặp, đến muộn hoặc sai thứ tự. Hoàn tiền thủ công ở task sau.
5. Xác định và thực thi cấp credit FREE/PRO theo kỳ, nạp thêm credit, hết hạn/không cộng dồn, thứ tự tiêu từ các nguồn và giới hạn tài nguyên; tác vụ AI trừ credit, không có hạn mức lượt AI riêng theo gói.
6. Đồng bộ hợp đồng frontend/backend (planId và planType, route plan-limits), bỏ/sửa mô tả API cũ không có trong controller.
7. Cho khách chưa đăng nhập xem giá và danh mục gói; trả payment history qua DTO chỉ chứa trường được phép hiển thị và chỉ cho chủ dữ liệu xem.

## Context kỹ thuật đã đối chiếu

- `docs/payos` mô tả payment link, returnUrl/cancelUrl và webhook có signature; Java SDK hỗ trợ tạo link và xác minh webhook.
- payment-service hiện có quản lý credit, plan, subscription và lịch sử thanh toán. Các luồng subscribe/change/cancel và handler nghiệp vụ Stripe webhook còn pending.
- payOS không có sandbox riêng theo tài liệu hiện hành; khi cần thử thanh toán đầu cuối sẽ dùng môi trường live với dữ liệu và số tiền thử phù hợp.
