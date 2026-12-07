# Design

## Context

`AssignmentSubmission` đã có `submissionRound`; API submit hiện tái sử dụng bản nháp chưa gửi và tạo round mới khi có yêu cầu làm lại. Truy vấn bài của học sinh đã sắp xếp theo round mới nhất. Màn tạo Assignment từ Content Library dùng `LearningActivityStartDialog`, component này cũng được dùng để tạo Flashcard.

## Goals / Non-Goals

**Goals:**

- Tạo một `AssignmentSubmission` mới cho mỗi lần nộp sau khi round trước đã submit; giữ nguyên bài, điểm và feedback cũ.
- Tiếp tục dùng các kiểm tra quyền, scope allocation/activity, version và cửa sổ nộp hiện có.
- Ẩn trường Roadmap chỉ trong luồng tạo Assignment của Content Library; các lựa chọn roadmap của Flashcard và luồng Roadmap Kit giữ cách hoạt động hiện tại.

**Non-Goals:**

- Đổi công thức điểm/hoàn thành lớp, grading, thời hạn, hoặc quyền truy cập bài lịch sử.
- Thay đổi API submit hoặc định dạng lưu kết quả.
- Thay đổi luồng tạo Flashcard.

## Decisions

- Dùng `submissionRound` hiện có để lưu từng lần nộp. Nếu round mới nhất chưa submit, submit tiếp tục cập nhật round đó; nếu đã submit, tạo round tiếp theo. Khi có yêu cầu redo, round mới tiếp tục liên kết `redoRequirementId`; round thường không cần redo được lưu với trường này rỗng.
- Giữ nguyên toàn bộ thứ tự xác thực quyền, version và thời hạn trước khi lưu round mới. Kết quả round cũ không bị sửa; API `getMySubmission` tiếp tục trả round có số thứ tự cao nhất.
- Thêm prop tùy chọn `hideRoadmap` cho dialog dùng chung. Content Library đặt prop này riêng cho Assignment; handler bỏ `roadmapId` để backend lưu asset vào Library. Flashcard và Roadmap Kit không đặt prop nên giữ giao diện hiện tại.

## Risks / Trade-offs

- Hai request nộp đồng thời có thể cùng tính một `submissionRound` kế tiếp; unique index round hiện có sẽ ngăn ghi trùng nhưng một request có thể cần thử lại. Giữ kiểm tra unique hiện có và ghi nhận khả năng này; không đổi cơ chế đồng thời trong phạm vi hiện tại.
- Tiến độ lớp vẫn theo hợp đồng hiện có: Assignment hoàn tất khi có bài nộp. Round mới nhất chi phối trạng thái/feedback bài nộp của học sinh; lịch sử round trước vẫn còn.

## Migration Plan

- Không cần migration: dùng field `submissionRound` và index round hiện có. Không sửa dữ liệu lịch sử.
- Rollback ứng dụng chỉ khôi phục quy tắc chặn round mới; dữ liệu các round đã tạo vẫn giữ nguyên và có thể đọc theo API lịch sử hiện có.
