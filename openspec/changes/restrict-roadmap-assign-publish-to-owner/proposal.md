# Proposal

## Why

Hiện giảng viên chỉ được cấp quyền `EDIT` trên roadmap vẫn giao roadmap đó vào lớp của mình và vẫn thay được nội dung Published đang dùng chung. Một người đồng biên soạn bấm Publish thì lớp của giảng viên khác đổi theo mà chủ roadmap không quyết định. Ngày 01/12/2026, người dùng (owner B) chốt: **chỉ chủ roadmap (`ownerId`) được giao roadmap vào lớp mình phụ trách và được đưa nội dung ra Published**.

Phù hợp với D09 (đã xác nhận 23/10/2026: "chủ roadmap bấm Xuất bản thủ công").

## Thông tin change

- **Task nhóm:** A1 (Draft/Publish) và C2 (giao lớp); liên quan F05.
- **Owner chính:** B (người dùng giao trực tiếp). **Reviewer:** A (quyền Publish), C (quyền giao lớp).
- **Repo bị tác động:** `roadmap-service`, `memap-frontend`, `docs` (ghi hợp đồng).
- **Dxx còn OPEN chặn change:** không có.

## What Changes

- **BREAKING** Giao roadmap vào lớp yêu cầu người gọi vừa là chủ lớp (đã kiểm tra) vừa là chủ roadmap. Quyền `EDIT` không còn đủ.
- **BREAKING** Mọi thao tác thay đổi Published chung chỉ dành cho chủ roadmap: Publish (kể cả hai API xem trước xung đột và placement), thay trực tiếp attachment trên Published, cấu hình điều kiện xem video trên Published.
- Người có quyền `EDIT` vẫn đọc và sửa Draft (gồm điều kiện video trên Draft), xem Published, và nhân bản thành roadmap của riêng mình.
- Giao diện ẩn nút Publish và điều khiển sửa Published với người không phải chủ roadmap, kèm thông báo lý do ở trình soạn.
- Các lượt giao đã tạo trước change được **giữ nguyên**, kể cả khi chủ lớp không phải chủ roadmap.

## Ngoài phạm vi

- Không gỡ, chuyển chủ hoặc sửa dữ liệu lượt giao cũ; không migration.
- Không đổi quản lý lớp theo lượt giao đã có (lịch, hạn, nhóm, bài riêng của lớp, thay bài riêng cho lớp, yêu cầu làm lại).
- Không đổi quyền chia sẻ, cấp `EDIT`, xóa roadmap, glossary hoặc thông tin roadmap.
- Không thêm tính năng chuyển quyền sở hữu hay đồng giảng dạy.
- Gộp thẻ trùng ở "Shared with me" và lỗi "0 topics" là việc riêng.

## Capabilities

### New Capabilities

- `roadmap-release-authority`: ai được đưa nội dung roadmap tới người học, gồm giao vào lớp và thay đổi Published chung; phạm vi còn lại của quyền `EDIT`.

### Modified Capabilities

- `roadmap-versioned-publishing`: quyền Publish chuyển từ "có quyền chỉnh sửa" sang chủ roadmap.
- `reusable-learning-content`: thay tài nguyên trực tiếp trên Published chỉ dành cho chủ roadmap.

## Impact

- **Tái sử dụng:** `@CheckRoadmapOwner`/`RoadmapOwnerAspect` đã có (đang dùng cho xóa roadmap); mã lỗi `CANNOT_ACCESS_RESOURCE`. Danh sách chọn roadmap ở trang lớp và Content Library đã chỉ gồm roadmap của chính giảng viên.
- **Cần sửa:** `ClassRoadmapAllocationService`, `RoadmapVersionController`, `VideoQuizGateController`; `EditorHeader`, `LearningKitPanel` và hai trang dùng nó.
- **API:** không đổi URL hoặc schema; sáu thao tác từ chối thêm người chỉ có quyền `EDIT`.
- **Dữ liệu:** không đổi schema. Dữ liệu demo local ngày 01/12/2026 có 5/12 lượt giao mà chủ lớp không phải chủ roadmap; sau change, chủ các lớp đó không còn tự Publish nội dung của roadmap.
- **Phụ thuộc:** `implement-c2-class-allocation` (chưa archive) đặc tả giao lớp và chỉ ghi nguồn trái quyền bị từ chối; change này chốt rõ "trái quyền".
