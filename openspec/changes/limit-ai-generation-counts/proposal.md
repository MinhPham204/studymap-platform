# Proposal

## Why
Giáo viên cần chọn số lượng nội dung AI tạo trong một lần, tránh kết quả không kiểm soát.

## What Changes
- Chọn số lượng theo loại câu hỏi hoặc số thẻ, tối đa 10 mục mỗi lần tạo và tạo lại.
- Kiểm tra đầu vào và số lượng đầu ra tại frontend, roadmap-service và AI service; giữ draft cũ khi thất bại.
- Request cũ thiếu số lượng tương thích bằng một mục cho mỗi loại.

## Capabilities

### New Capabilities
- `ai-generation-counts`: giới hạn và kiểm tra số lượng nội dung AI theo từng loại.

### Modified Capabilities
Không có main spec hiện hữu.

## Impact
B1/F04, owner B; A review nguồn/revision, C review quyền. Các repo: memap-frontend, roadmap-service, roadmap-ai-service. Dùng nguồn, quyền và draft B1 hiện hữu; không đổi schema DB, gọi provider thật hoặc thay quyết định nghiệp vụ.
