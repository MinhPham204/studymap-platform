# Proposal

## Why

Hiện tại `ClassService.leave/remove` xóa embedded membership bằng `$pull`, vì vậy hệ thống không thể phân biệt học sinh đang học với người đã rời lớp. Class cũng chưa có trạng thái vòng đời, khiến UI không thể cung cấp Archived/Former an toàn; thay đổi riêng giao diện sẽ không thu hồi nhất quán quyền allocation và các thao tác học tập.

## What Changes

- Lưu trạng thái ACTIVE/LEFT/REMOVED trên membership hiện tại; giữ record cũ thiếu trạng thái là ACTIVE, giữ lịch sử học và cấp `enrollmentId` mới khi rejoin/restore.
- Chỉ ACTIVE membership được tính là thành viên hiện tại và được bắt đầu thao tác học/ghi dữ liệu mới; Teacher có thể xem historical results của Former Student trong lớp mình sở hữu.
- Thêm trạng thái lớp ACTIVE/ARCHIVED trên `Classroom`, archive/restore cùng Class ID và giữ nguyên dữ liệu liên quan.
- Thêm roster Active/Former, quản lý leave/remove/restore, lifecycle filter, enrollment/settings và thông báo read-only cho Archived Class.
- Permanent Delete chỉ được chấp nhận khi backend chứng minh không có membership, allocation, activity, learning record, legacy data hay protected file reference; mọi trường hợp không xác minh được phải fail closed.
- Bảo vệ Quiz Attempt đã bắt đầu hợp lệ trước Archive theo thời hạn hiện có; membership rời/bị remove luôn thu hồi submit.
- Rà soát mọi consumer class membership và lifecycle, bao gồm allocation, group, announcement, quiz, assignment, flashcard, progress, results, reminders và Storage gRPC.

## Capabilities

### New Capabilities

- `class-membership-lifecycle`: Trạng thái membership bền vững, rejoin/restore và quyền Active/Former.
- `class-archive-lifecycle`: Archive, restore, giới hạn thao tác và protected permanent delete của lớp.

### Modified Capabilities

- `class-workspace-navigation`: Lọc Active/Archived/All và quản lý Former Student theo lifecycle API.

## Impact

- **Task nhóm/owner/reviewer:** C/C1–C6, owner C; reviewers B cho class/learning result và A cho roadmap/file contract.
- **Repository:** `roadmap-service`, `memap-frontend`, `storage-service` và các service sở hữu API ghi học tập; root OpenSpec.
- **Tái sử dụng:** `Classroom`, `ClassService`, class/allocation authorization, `ClassStudentRoster`, `ClassSettings`, API/results hiện hữu. Không tạo microservice hoặc permission engine mới.
- **Phải sửa sau impact audit:** mọi caller dựa trên `Classroom.students`, các read/write gate theo `allocationId`, quiz attempt submit, assignment submission, flashcard/resource progress, metrics/reminders và Storage gRPC. Không đổi semantics group/announcement legacy ngoài việc former member mất class access.
- **Phụ thuộc:** `finalize-classes-workspace` cho UI hiện tại; C2–C5, activity/quiz/video/PDF tracking changes và hợp đồng Storage hiện hữu phải được reconcile trước khi hoàn tất consumer gates.
- **Rủi ro:** không thể triển khai membership status riêng lẻ trước các access gate; mọi endpoint chưa được audit phải tiếp tục bị chặn khỏi phần lifecycle rollout, và permanent delete phải từ chối khi không chứng minh được absence of dependencies.
- **Giới hạn đầu vào:** tệp yêu cầu kết thúc giữa câu ở phần Storage Access. Quyết định B về Personal File Access có nhưng phần điều kiện sở hữu tiếp theo bị cắt, vì vậy chi tiết đó cần đối chiếu với tài liệu đầy đủ trước khi thay đổi storage semantics.
