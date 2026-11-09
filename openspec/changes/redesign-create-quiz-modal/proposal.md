# Proposal

## Why
Modal tạo quiz AI hiện khó theo dõi cấu hình, kiểm tra và xuất bản. Áp dụng thiết kế Stitch để giáo viên thao tác rõ ràng hơn.

## What Changes
- Thiết kế lại modal tạo quiz theo mẫu Stitch, sử dụng theme MeMap và dữ liệu thật.
- Sắp xếp cấu hình, review và publish thành các bước; giữ API và quyền hiện tại.
- Giữ tạo thủ công, kiểm tra tổng 10, trạng thái lỗi, bảo vệ nội dung chưa lưu.

## Capabilities

### New Capabilities
- `quiz-creation-modal`: luồng tạo và duyệt quiz trong modal.

### Modified Capabilities
Không có main spec tương ứng.

## Impact
B1/B2, owner B; A review nguồn/revision, C review quyền. Repo memap-frontend. Tái sử dụng các change integrate-ai-creation-modals, publish-reviewed-ai-knowledge-check và limit-ai-generation-counts; không sửa DB, gọi AI thật, backend hay quyết định OPEN.
