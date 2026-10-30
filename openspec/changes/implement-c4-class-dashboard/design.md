# Design

## Context

Xem proposal. `StudyProgressService` đã đọc dữ kiện class/allocation/version từ MongoDB của roadmap-service. D10/D11 đã chốt. `Dashboard.tsx` hiện là danh sách roadmap; trang chi tiết lớp là nơi tích hợp báo cáo, thêm link vào dashboard hiện hữu.

## Goals / Non-Goals

Một kết quả: báo cáo lớp/cá nhân có mẫu số đúng, có API/UI/CSV/so sánh đối chiếu được. Scheduler và cảnh báo tự động thuộc C5; Community thuộc B.

## Decisions

- Chỉ đọc current enrollment và allocations/version hiện được giao; phiên bản cũ giữ tại C3, không trộn vào báo cáo bản hiện tại. Học sinh không nhận array người khác hoặc câu sai của lớp. Group targeting được kiểm tra trước tính tiến độ của học sinh; học sinh không có bài giao vẫn có tiến độ 0 trong mẫu số toàn sĩ số.
- Từng học sinh: trung bình các highest quiz score đã nộp trong phạm vi; lớp: trung bình các học sinh có điểm quiz, công bố `quizContributors`. Assignment grades giữ theo từng Activity với số bài có điểm/chờ chấm, không giả định cùng thang 100.
- Câu sai thống kê trên tất cả đáp án của các lượt đã nộp, tách allocation/version/questionId và công bố số trả lời/sai; không âm thầm dùng một tie-break HIGHEST chưa được yêu cầu để chọn bộ đáp án.
- `lastActiveAt` lấy dữ kiện học sinh; không có thì tính inactive từ thời điểm enrollment. Không lấy updatedDate khi giáo viên chấm.
- ALL_TIME và `generatedAt` được hiển thị rõ; CSV/compare dùng cùng service để không lệch công thức. CSV escape và chống formula injection. Mọi request kiểm tra quyền hiện tại; không lấy dữ liệu lớp từ DB service khác.

## Risks / Trade-offs

- Lớp nhiều node/hoạt động: dùng indexes và giới hạn phạm vi hiện tại, không đọc kết quả legacy ngoài lớp.
- Khác thang điểm assignment: giữ riêng dữ kiện và không tạo điểm tổng hợp chưa được duyệt.
- Nguồn không đủ dữ kiện: hiển thị chưa cấu hình/chưa có điểm, không tự tạo số liệu.

## Migration Plan

Bổ sung read APIs/UI, không sửa dữ liệu lịch sử. Rollback màn hình/API không mất evidence. Test database riêng với clock kiểm soát cho mốc 3/7 ngày.
