# Proposal

## Why

F01 yêu cầu người học mở một node và thấy ngay tài liệu cần học. Hiện Topic node mở `ContentView` chỉ có nội dung văn bản; tài liệu gắn trên chính node chỉ xuất hiện qua Actions → Resources. Ở editor, giáo viên soạn bài trong `Edit Content` nhưng thêm tài liệu trong bảng thuộc tính node, khiến một bài học bị chia thành hai nơi quản lý.

## What Changes

- Topic node trên màn học hiển thị phần **Learning Resources** ngay trong panel nội dung, lấy `node.resources` từ Published hiện hành, đúng thứ tự, đủ metadata và hành vi mở/xem/tải theo loại file.
- Resource node trên màn học có lối mở danh sách tài liệu của chính node bằng cùng component đọc; tài liệu đang hiển thị trên thẻ node vẫn có thể mở trực tiếp.
- Editor Topic đặt phần quản lý tài liệu trong panel **Edit Content** bên cạnh nội dung bài học. Bảng thuộc tính node hiện số tài liệu và nút **Manage Resources** mở đúng phần này. Editor Resource node dùng cùng component quản lý qua lối **Manage Resources**; chỉ có một editor cho `node.resources`.
- Danh mục Actions → Resources tiếp tục tổng hợp Published toàn roadmap và dẫn tới node; từ node có thể xem tài liệu mà không cần mở danh mục toàn roadmap.
- Giữ autosave/checkpoint/Publish, `resourceId`/`fileId`, quyền file và nguồn dữ liệu `node.resources`; không thêm REST writer hoặc collection tài liệu cấp roadmap.

## Capabilities

### New Capabilities

- `roadmap-node-resource-presentation`: Hiển thị tài liệu ngay tại node cho người học và quản lý tài liệu cùng nội dung bài học cho giáo viên.

### Modified Capabilities

Không có.

## Impact

Owner A / A3 / F01, Phase 2. Phụ thuộc `unify-roadmap-node-resources` và A1 Draft/Published. Theo quyết định của chủ dự án, change này không cần B/C review và không cần test giao diện. Repo dự kiến: `memap-frontend`, tài liệu trong `docs`, OpenSpec root; chỉ sửa `roadmap-service`/`storage-service` nếu khi triển khai phát hiện hợp đồng hiện có không cung cấp đủ dữ liệu hoặc quyền. Giao diện bắt buộc tuân thủ các rule typography/color và component hiện có để đồng nhất toàn project; ưu tiên hover rõ, giữ focus/keyboard/touch. Sau khi hoàn thành task phải tạo file báo cáo triển khai riêng. Dữ liệu roadmap/resource/Draft/checkpoint của môi trường dev hiện không quan trọng, chưa có tiến độ hay submission theo chủ dự án; change không yêu cầu migration legacy. Reset dev nếu cần là thao tác riêng sau khi xác định đúng database/stack. Không gồm opened/completed hoặc theo dõi video.
