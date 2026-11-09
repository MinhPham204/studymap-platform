# Proposal

## Why
Node đang chứa toàn bộ trình biên soạn AI gây chật và trộn quiz/flashcard. Giáo viên cần không gian Học liệu riêng, vẫn vào nhanh từ bài học.

## What Changes
- B/B1/F03, reviewer A; C review quyền. Trang /materials dành teacher: chọn roadmap/node, nguồn Draft/Published, danh sách bản cần duyệt, tạo quiz hoặc flashcard riêng, mở/sửa/xóa/lưu/tạo lại bằng API B1.
- Node chỉ giữ link truy cập nhanh, kiểm tra HTML đã lưu trước khi mở. Tab mới giữ editor chưa lưu.
- Thêm GET /drafts theo nguồn đã xác thực owner vì latest không đủ để tìm nhiều bộ độc lập. Không đổi storage/schema hay policy.
- Giữ bản mixed cũ, mở đầy đủ, không tự lọc rồi lưu làm mất dữ liệu.

## Capabilities
### New Capabilities
- learning-materials: workspace biên soạn học liệu theo nguồn cho giáo viên.
### Modified Capabilities
Không có main spec cần sửa; tái sử dụng change B1 đang mở.

## Impact
memap-frontend routes/header/knowledge-check/page; roadmap-service controller/store/test; docs. Phụ thuộc B1 đã triển khai. D02/D09 giữ nguyên, D03 OPEN không ảnh hưởng bản nháp. Không B2 approve/publish, multi-node, số lượng câu chính xác, provider thật, DB writes, commit/push.
