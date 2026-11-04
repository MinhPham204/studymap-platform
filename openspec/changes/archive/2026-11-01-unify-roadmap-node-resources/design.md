# Design

## Context

`ResourceProperties` ghi `node.data.resources` qua Hocuspocus nhưng chỉ hiện cho `CustomeNodeTypes.RESOURCE`. `RoadmapResourcesPanel` trong `ViewRoadmapPage` gọi REST `addResource/getResources` để ghi/đọc `RoadMap.resources`. Reader node đọc Published `nodes[].resources`; hai nguồn không đồng bộ. F01 yêu cầu tài liệu theo node và A1 giữ một Draft/một Published hiện hành.

## Goals / Non-Goals

**Goals:** Một đường tạo tài liệu học tập tại node; danh mục đầu roadmap chỉ là phép chiếu Published; quyền file nhất quán.

**Non-Goals:** Opened/completed và video tracking (A5); tự Publish; xóa bytes; thay đổi allocation, kết quả học hoặc quy tắc deadline.

## Decisions

1. **Nguồn dữ liệu:** `node.resources` là nguồn tài liệu học tập; Topic và Resource node đều có thể sở hữu danh sách. Dùng cùng editor component thay vì thêm REST writer vào `RoadMap.resources`. Resource node vẫn hữu ích để trình bày một cụm tài liệu riêng trên sơ đồ.
2. **Danh mục đầu roadmap:** Tính từ Published hiện hành theo thứ tự node rồi `resource.order`, kèm tên node và đường dẫn điều hướng. Có thể tính ở frontend từ payload Published đang đọc; không tạo collection hoặc bản sao lưu riêng. Phải giữ identity `nodeId/resourceId` để điều hướng ổn định.
3. **Dữ liệu dev:** Chủ dự án không cần giữ roadmap/resource/Draft/checkpoint hiện tại. Change loại bỏ UI/API tạo `RoadMap.resources`; không viết migration. Trước khi reset dev DB, kiểm kê collection phụ thuộc như allocation, progress, submission và file metadata để chọn phạm vi reset nhất quán. Reset là bước vận hành riêng, không chạy chỉ vì apply change.
4. **Quyền file:** `CanAccessRoadmapFile` xét Draft/Published/evidence theo tham chiếu node; tham chiếu legacy có thể giữ tương thích trong code cho đến khi reset/cleanup xong. Không chuyển quyền file chỉ vì xuất hiện trong danh mục; Storage kiểm tra theo request như A3.
5. **Giao diện:** Dùng component, khoảng cách, trạng thái và kiểu trình bày hiện có của editor/ViewRoadmapPage. Tuân thủ bắt buộc `memap-frontend/.github/instructions/typography.instructions.md` và `color-palette.instructions.md`; UI dùng Nunito, nội dung học dài dùng Noto Serif theo rule. Nút, link và hàng tài liệu tương tác ưu tiên trạng thái hover rõ; đồng thời giữ focus-visible, disabled và phản hồi lỗi để thao tác keyboard/touch vẫn hiểu được. Không yêu cầu chạy test giao diện cho change này theo quyết định chủ dự án.

## Risks / Trade-offs

- Reset riêng roadmap mà bỏ sót allocation/evidence hoặc storage metadata sẽ tạo tham chiếu mồ côi → kiểm kê dependency, dùng môi trường dev xác định và lưu checklist reset.
- Header tổng hợp có thể dài → nhóm theo node và liên kết tới vị trí trên sơ đồ, không tải bytes trong danh mục.
- Code legacy có thể còn đường đọc ngoài UI → xác định rõ API nào ngừng ghi và giữ guard quyền file trong giai đoạn chuyển tiếp.

## Migration Plan

Đầu tiên bổ sung editor Topic và danh mục tổng hợp, sau đó khóa đường tạo legacy mới. Chuẩn bị checklist reset dev gồm RoadMap, Draft, checkpoint, Published, allocation và các dữ liệu học/file liên quan; chỉ thực hiện reset trên môi trường dev được chủ dự án chỉ định sau khi code và checklist sẵn sàng. Không chạy reset trong task lập proposal.
