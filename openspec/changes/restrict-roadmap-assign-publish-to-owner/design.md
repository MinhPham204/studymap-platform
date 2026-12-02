# Design

## Context

Xem `proposal.md` - Why. Hiện trạng quan sát ngày 01/12/2026:

- `ClassRoadmapAllocationService.create` gọi `requireOwner(classId)` rồi `requireEditableRoadmap`, chấp nhận `ownerId`, `EDIT` hoặc `OWNER` trong `permissions`. Đây là nơi duy nhất ngoài migration tạo `ClassRoadmapAllocation`.
- Ba đường ghi Published do người dùng gọi đều dùng `@RequireEditAccess`: `POST /api/roadmap/{id}/publish`, `PATCH /api/roadmap/{id}/published/attachments/{logicalActivityId}`, `PUT .../published/attachments/{logicalActivityId}/video-gate`. Hai API đọc phục vụ Publish (`publish-conflicts`, `publish-placement-impacts`) cũng vậy.
- `@CheckRoadmapOwner` đã có và chỉ chấp nhận `ownerId` của roadmap chưa xóa.
- `getMyRoadmap` chỉ trả roadmap sở hữu, nên hộp giao ở trang lớp và Content Library không cần đổi. `RoadmapAssetUsageService` cũng chỉ liệt kê DRAFT/PUBLISHED của roadmap người gọi sở hữu.
- Dữ liệu local: 9 roadmap đều có `ownerId`, không có mục `OWNER` trong `permissions` lệch `ownerId`.

## Goals / Non-Goals

**Goals:** một định nghĩa chủ sở hữu duy nhất (`RoadMap.ownerId`) cho giao lớp và thay đổi Published, kiểm tra ở server.

**Non-Goals:** đổi mô hình quyền (`ERoadMapPermission`), đổi schema/API, sửa lượt giao cũ, đổi quyền Draft hoặc quản lý lớp.

## Decisions

1. **Chủ sở hữu là `ownerId`, không phải mục `permissions[].OWNER`.** `ownerId` luôn có và đang là căn cứ của xóa roadmap. Nhận cả hai sẽ tạo hai nguồn chân lý.

2. **Thay `@RequireEditAccess` bằng `@CheckRoadmapOwner` trên năm endpoint Published**, giữ `hasRole('TEACHER')`. Không tạo annotation mới; không đặt kiểm tra trong `RoadmapVersionService` vì lớp này đang có thay đổi chưa commit của change khác và các đường gọi người dùng đều qua controller. Hệ quả: roadmap không tồn tại hoặc đã xóa trên các endpoint này trả `CANNOT_ACCESS_RESOURCE` thay vì `ROADMAP_NOT_EXISTED`, và roadmap đã xóa mềm không còn Publish được.

   Phát hiện khi apply: `VideoQuizGateController` không nằm trong `assignableTypes` của `shared.exception.GlobalExceptionHandler`, nên mọi `AppException` của controller này thành lỗi 500. Thêm controller vào danh sách để từ chối trả đúng 403; các lỗi cấu hình video khác của controller cũng trả đúng mã.

3. **Giao lớp:** thay `requireEditableRoadmap` bằng kiểm tra `ownerId` trong cùng service, giữ thứ tự kiểm tra (chủ lớp trước, roadmap sau) và mã lỗi `CANNOT_ACCESS_RESOURCE`. Không kiểm tra lại quyền ở luồng đọc lượt giao, nhờ đó lượt giao cũ giữ nguyên.

4. **Frontend tự so `ownerId` với người dùng hiện tại**, không thêm trường API. Người dùng hiện tại là `sub` của token Keycloak (hook `useIsRoadmapOwner`), không phải `profile.id`: khi apply, dữ liệu local cho thấy `ownerId` khớp `users.user_id`, còn `profile.id` là khóa riêng của profile-service.
   - Trình soạn: `RoadmapDraftResponse.ownerId` đã có.
   - `LearningKitPanel`: thêm prop `canManagePublished` (mặc định `false`) quyết định `VideoGateEditor` cho attachment dùng chung. Bài riêng của lớp vẫn hiện cho giảng viên như trước.
   - Published Preview: lấy `ownerId` từ Draft; lỗi tải thì giữ `false`.
   - Trang học ngoài lớp: dùng `ownerId` của chi tiết roadmap.
   - Trang học theo lớp: luôn `false` cho attachment dùng chung, vì `ownerId` ở đây đang được dựng từ `publishedBy` và có thể là người đồng biên soạn. Chủ roadmap cấu hình ở Published Preview.
   - Phương án thêm `ownerId` vào `RoadmapPublishedResponse` bị loại: đổi hợp đồng CT-01 chỉ để hiện một điều khiển đã có chỗ khác.

5. **Hợp đồng:** ghi delta quyền vào CT-01 trong `docs/codex/CONTRACTS.md`; C là bên tiêu thụ ở giao lớp.

## Risks / Trade-offs

- Người đồng biên soạn đang quen Publish sẽ nhận 403 → ẩn nút và nêu lý do; đường thay thế là nhân bản roadmap.
- Chủ lớp của lượt giao cũ không phải chủ roadmap không còn tự đưa nội dung mới ra → được chấp nhận; chủ roadmap Publish.
- Chủ roadmap Publish ảnh hưởng lượt giao cũ ở lớp người khác, và hộp thoại redo bỏ qua lớp mà họ không đọc được danh sách học sinh. Hành vi này đã có từ trước; chủ lớp đó dùng bảng redo của lớp.
- Không có chức năng chuyển chủ roadmap → nếu chủ vắng mặt, không ai Publish được roadmap đó. Ngoài phạm vi.
- Script seed gọi API giao roadmap bằng tài khoản không phải chủ sẽ thất bại → rà trong tasks. Dữ liệu chèn thẳng vào Mongo không bị ảnh hưởng.

## Migration Plan

Không migration dữ liệu. Triển khai backend trước hoặc cùng frontend; nếu backend đi trước, người đồng biên soạn thấy lỗi Publish chung cho tới khi frontend cập nhật. Khôi phục bằng cách quay lại phiên bản code cũ, không cần xử lý dữ liệu.
