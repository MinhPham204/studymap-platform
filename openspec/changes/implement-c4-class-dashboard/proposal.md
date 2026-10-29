# Proposal

## Why

C3 đã có dữ kiện scoped nhưng giáo viên chưa có báo cáo tổng hợp đúng mẫu số. Người dùng đã chốt D10/D11 ngày 29/10/2026 và yêu cầu hoàn thành phần C4/F06 trong task Người C.

## What Changes

- Dashboard cá nhân và lớp: tiến độ, thiếu hoạt động, thời gian theo node, điểm quiz/assignment, bỏ dở 3 ngày, inactive 7 ngày.
- Quiz HIGHEST; trung bình điểm chỉ trên người đã nộp, tiến độ trên toàn sĩ số. Hiển thị rõ lớp/allocation/version và thời điểm chụp dữ liệu.
- Tích hợp số liệu câu hỏi từ dữ kiện B hiện có; cung cấp so sánh hai lớp và CSV theo cùng API/quyền phục vụ bàn giao A6/B4.
- API/UI/tests và nghiệm thu thật; không gộp điểm giữa phiên bản hoặc âm thầm cộng pending là điểm 0.

## Capabilities

### New Capabilities

- `class-learning-dashboard`: báo cáo scoped cho học sinh/chủ lớp, so sánh và xuất dữ liệu cùng quyền.

### Modified Capabilities

Không có main spec hiện hữu.

## Impact

Owner C/C4, reviewer B; A6/B4 review hợp đồng dùng chung được coi hoàn tất theo chỉ dẫn người dùng. Repo `roadmap-service`, `memap-frontend`, repo tổng. Phụ thuộc C2/C3 và D10/D11 đã chốt. Tái sử dụng progress và attempts/submissions; không thêm service hoặc DB chéo. Phần tích hợp compare/export/chỉ số tối thiểu phục vụ C4, không tuyên bố hoàn tất toàn bộ A/B.
