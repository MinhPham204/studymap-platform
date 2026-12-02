# Proposal

## Why

Hiện một Assignment chỉ nhận bài nộp đầu tiên; round tiếp theo chỉ mở sau khi giáo viên yêu cầu làm lại. Quy trình tạo Assignment từ Content Library cũng cho chọn roadmap, dù mong muốn hiện tại là luôn lưu asset vào Library trước.

## What Changes

- Cho phép người học nộp Assignment không giới hạn số round trong cửa sổ nộp hiện hành. Mỗi lần nộp sau tạo round riêng, giữ nguyên lịch sử; round mới nhất là trạng thái hiện tại.
- Trong màn tạo Assignment từ Content Library, ẩn lựa chọn Roadmap và luôn lưu Assignment vào Library. Giáo viên có thể gắn asset vào roadmap sau khi tạo.
- Giữ nguyên quy tắc quyền, allocation, snapshot, lịch nộp và chấm hiện có; yêu cầu làm lại do giáo viên tiếp tục được hỗ trợ.

## Capabilities

### New Capabilities

- `assignment-submissions`: Nộp nhiều round, bảo toàn lịch sử và xác định round hiện tại.

### Modified Capabilities

- `reusable-learning-content`: Assignment tạo từ Content Library mặc định chỉ lưu trong Library.

## Impact

- **Owner B / B-P2, F03**; reviewer chính A, phối hợp C cho allocation và tiến độ lớp.
- **Repos:** `roadmap-service` (tạo round và truy vấn trạng thái hiện tại), `memap-frontend` (nút nộp lại và luồng tạo assignment), OpenSpec root.
- Tái sử dụng `AssignmentSubmission`, `submissionRound`, API submit hiện tại, `AssignmentSubmissionServiceImpl`, `LearningActivityStartDialog` và `ContentLibraryService`. Không đổi chữ ký API; tạo round mới bằng endpoint submit hiện hữu.
- Ngày hết hạn, scope version/allocation và D01 về completion sau khi nộp vẫn áp dụng; không mở bài nộp mới vào version lịch sử đã khóa.
