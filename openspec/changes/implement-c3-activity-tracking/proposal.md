# Proposal

> **Cập nhật hợp đồng 07/11/2026:** D05 và D04 mới được ghi trong `docs/implementation-plan/DECISIONS.md` và change `a5-activity-tracking-video-quiz-gate`. Các mô tả 30 giây đọc/YouTube bên dưới phản ánh đề xuất C3 cũ, không phải tiêu chí nghiệm thu A5 hiện hành.

## Why

C2 đã tách phiên bản/lần giao nhưng chưa tính node hoàn thành từ dữ kiện học. Người dùng đã chốt D01/D02/D04/D05/D11 ngày 29/10/2026, cho phép triển khai phần C3 còn lại trong `task_nguoi_c.md`.

## What Changes

- C3/F01/F03/F06: cấu hình Activity bắt buộc theo allocation/version; cờ câu hỏi yêu cầu trả lời trước submit.
- Tính tiến độ từ quiz >=50%, assignment đã nộp (reject thì làm lại), flashcard và tài liệu/video; không nhận DONE tự khai.
- Tài liệu mở/đọc 30 giây/xác nhận tách biệt; video tính hợp đoạn phát thực, đủ 2/3 mới mở quiz liên quan.
- Heartbeat tương tác timeout 2 phút; phạm vi lớp/lần giao/phiên bản/node, không cộng đôi nhiều tab và không coi giáo viên chấm là học sinh hoạt động.
- API/UI/bằng chứng kiểm thử riêng. C4 dashboard và C5 cảnh báo là các change tiếp theo, dùng hợp đồng của C3; không gom nghiệm thu các phase vào change này.

## Capabilities

### New Capabilities

- `class-learning-progress`: yêu cầu học, dữ kiện tài liệu/video, hoạt động học và hoàn thành node trong phạm vi lớp.

### Modified Capabilities

Không có main spec hiện hữu (`openspec list --specs`: không có).

## Impact

Owner C, reviewer B; A/B review hợp đồng (người dùng yêu cầu coi review đã hoàn tất). Repo: `roadmap-service`, `memap-frontend`, repo tổng. Phụ thuộc C2 và engine learning hiện hữu. Không thêm service. Các nguồn video dùng player hiện hữu cần có khả năng đo thời gian; nguồn không đo được không được tự coi đạt. Không thay dữ liệu legacy thành kết quả lớp.
