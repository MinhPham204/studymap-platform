# Ảnh chụp giao diện — add-ai-credit-metering (2026-11-27)

Stack local, tài khoản demo `teacher-test` và `student-test` (ảnh 12–15), đăng nhập bởi chủ máy trong khung Browser, dữ liệu `[DEMO LOCAL]`.

| Ảnh | Nội dung |
| --- | --- |
| `01-roadmap-cost.jpg` | Modal sinh lộ trình hiện "Costs 10 credits" |
| `02-roadmap-insufficient.jpg` | Số dư 0: thông báo thiếu credit, link mua thêm, chủ đề đã nhập còn nguyên |
| `03-node-cost.jpg` | Trình soạn node hiện "Costs 2 credits" dưới nút Generate Draft |
| `04-knowledge-check-cost.jpg` | Sinh knowledge check hiện "Costs 3 credits" |
| `05-knowledge-check-insufficient.jpg` | Qua gateway → roadmap-service: 402, thông báo tự cuộn vào tầm nhìn |
| `06-chat-quota-full.jpg` | Chat hiện "100 of 100 questions left today" |
| `07-chat-answer-99.jpg` | Câu trả lời thật, còn 99 lượt |
| `08-chat-429-locked.jpg` | Hết lượt: khóa ô nhập, giờ đặt lại, giữ lịch sử, trả câu hỏi về ô nhập |
| `09-payment-down.jpg` | payment-service tắt: 503, thông báo tạm thời (ảnh chụp trước khi đổi câu chữ) |
| `10-node-draft-insufficient.jpg` | Generate Draft khi số dư 0: thông báo kèm link mua thêm, bài giữ nguyên |
| `11-node-draft-payment-down.jpg` | Generate Draft khi payment-service tắt: thông báo tạm thời |
| `12-student-chat-quota-full.jpg` | Học sinh: "20 of 20 questions left today" |
| `13-student-chat-answer-19.jpg` | Học sinh: câu trả lời thật, còn 19 |
| `14-student-chat-429.jpg` | Học sinh hết lượt: khóa ô nhập |
| `15-student-chat-429-other-lesson.jpg` | Sang bài khác vẫn khóa |
| `16-node-draft-success.jpg` | Generate Draft thành công sau khi sửa: nội dung mới, nút Undo bật |
