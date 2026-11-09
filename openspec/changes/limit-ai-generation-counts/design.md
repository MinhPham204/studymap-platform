# Design

Request bổ sung `counts` theo từng `types`, mỗi số nguyên từ 1 đến 10, tổng không quá 10. Request cũ không có counts mặc định một mục mỗi loại. Frontend cho chọn số lượng theo loại trong luồng quiz, số thẻ trong luồng flashcard; kiểm tra trước khi gửi. Backend kiểm tra độc lập trước AI, truyền counts tới AI và kiểm tra số mục theo từng loại trước lưu/thay thế. AI service kiểm tra lại request, yêu cầu số lượng trong prompt và từ chối kết quả không đúng. Tạo lại lỗi giữ nguyên draft cũ. Không thay quyền, nguồn, schema lưu trữ hay publication. Test dùng mock/stub, không DB/provider thật.

Ví dụ phần bổ sung trong request tạo hoặc tạo lại: `"types":["MULTIPLE_CHOICE","TRUE_FALSE"], "counts":{"MULTIPLE_CHOICE":3,"TRUE_FALSE":2}`. Các key của `counts` phải khớp chính xác `types`; giá trị là số nguyên JSON, không phải chuỗi hay số thập phân. Các client cần triển khai đồng thời ở frontend, roadmap-service và roadmap-ai-service để lựa chọn số lượng hoạt động xuyên suốt.
