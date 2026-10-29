# Kiểm tra giao diện thủ công — redesign-class-pages

Trạng thái tất cả ca: **NOT RUN — chủ dự án tự kiểm tra trên máy**.

Ghi PASS/FAIL và ghi chú vào cột kết quả sau khi chạy. Dùng teacher và student riêng; không dùng dữ liệu lớp thật nếu không cần.

| ID | Vai trò / bước | Kỳ vọng | Kết quả |
|---|---|---|---|
| UI-01 | Teacher mở `/classes`, tải được nhiều lớp | Tiêu đề, Create class, card rõ tên/mô tả/số học sinh; không tràn chữ | NOT RUN |
| UI-02 | Student mở `/classes` | Có Join a class; không có Create class | NOT RUN |
| UI-03 | Dùng Find a class tìm theo tên/mô tả, xóa query | Kết quả khớp; query không có kết quả có Clear search; xóa lọc khôi phục danh sách | NOT RUN |
| UI-04 | Mở danh sách rỗng và thử lỗi tải/retry | Empty, loading và error/retry phân biệt rõ; không báo empty khi request lỗi | NOT RUN |
| UI-05 | Mở `/classes/:classId` với allocation | Header gọn; Roadmaps là khu vực mặc định; allocation chỉ có thông tin tóm tắt | NOT RUN |
| UI-06 | Mở Details cho allocation rồi đóng; thử nhiều allocation | Placement/history/redo chỉ hiện trong allocation đang mở; mở roadmap và assignments giữ `classId`/`allocationId` | NOT RUN |
| UI-07 | Mở Students & groups | Roster, groups và invite teacher nằm trong khu vực phù hợp; student không thấy chức năng quản trị | NOT RUN |
| UI-08 | Mở Announcements rồi Settings; tải lại URL và Back/Forward | Mỗi khu vực mở đúng theo `?section=...`; form/lỗi và quyền giữ hành vi hiện có | NOT RUN |
| UI-09 | Chỉ dùng bàn phím Tab/Shift+Tab/Enter/Space | Thứ tự focus hợp lý; focus ring dễ thấy; link điều hướng hoạt động; không có thao tác chỉ dùng chuột | NOT RUN |
| UI-10 | Kiểm tra viewport 320, 375, 640, 768, 1024 và 1280 px | Không có cuộn ngang toàn trang; grid chuyển 1 cột sang 2 cột ở `sm` (640px) và 3 cột ở `lg` (1024px); nav cuộn ngang khi thiếu chỗ; nút/form/card vẫn dùng được | NOT RUN |
| UI-11 | So font, màu, tương phản và trạng thái disabled/loading/error | UI dùng Nunito và token Memap hiện hữu; chữ và focus đọc rõ; nút disabled có phân biệt | NOT RUN |
