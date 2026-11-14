# Proposal

## Why

Khi Quiz đang được dùng trong Roadmap, editor hiện tạo bản sao vào Content Library nhưng không thể áp dụng bản đó vào đúng Draft node. Giáo viên phải tự tìm và thay attachment, trong khi Published và dữ liệu học tập cũ phải tiếp tục bất biến.

## What Changes

- Phân biệt chỉnh sửa phát sinh từ Roadmap Editor với Content Library.
- Với Roadmap Editor, tạo Quiz Draft-only cùng toàn bộ câu hỏi rồi thay attachment đúng logical activity trong một thao tác có kiểm tra checkpoint; không đưa bản mới vào Library.
- Với Content Library, tiếp tục tạo bản mới trong Library và không tự thay bất cứ attachment nào.
- Chỉ lưu trực tiếp khi mutation guard cho phép; giữ nguyên bảo vệ với Quiz đã Published/được allocation sử dụng.
- Hiển thị lý do tạo bản mới và tác động theo ngữ cảnh; cập nhật editor sau thành công, giữ nội dung người dùng đang sửa khi lỗi.
- Bảo đảm transaction, idempotency, quyền và compare-and-set để tránh asset mồ côi hoặc ghi đè Draft mới hơn.

## Capabilities

### New Capabilities

### Modified Capabilities
- `reusable-learning-content`: xác định nơi tạo bản sao theo nguồn chỉnh sửa, thay đúng Draft attachment khi thao tác từ editor và giữ nguyên hành vi Library/Published.

## Impact

- Repositories: `memap-frontend` (Quiz editor, Roadmap node activities, services/tests), `roadmap-service` (Draft attachment API/service/tests).
- Owner chính: A (Roadmap editor/attachment flow); phối hợp B cho Quiz/question payload. Reviewer chính: C; B review hợp đồng Quiz.
- API mới thuộc `roadmap-service`, được frontend gọi qua `RoadmapService`; không thêm service, dependency hay mô hình versioning.
- Tái sử dụng `RoadmapAssetMutationGuard`, Draft attachment, endpoint replacement, quiz creation/question batch, Mongo transaction manager và D08/D09/D16 đã xác nhận.
