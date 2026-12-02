# Design

## Context

`ClassDetailPage` đang có cả Class assignments và bộ chọn giao nhanh. `ClassActivityPlacementPanel` còn có thao tác tạo assignment thông qua `ClassActivityCreationService.createAndPlace`. API đó tạo asset ẩn và gắn placement ngay. `ClassActivityPublication` loại bài ẩn khỏi luồng học, còn `RoadmapAssetMutationGuard` khóa asset khi đã gắn placement. Dùng thao tác này để lưu nháp sẽ làm giáo viên khó quay lại chỉnh hoặc xuất bản.

## Goals / Non-Goals

- Giữ quy trình tạo, giao và xem kết quả tại một trang theo allocation. Phân biệt việc soạn nội dung, đăng bài và xem kết quả trong API cũng như UI.
- Giữ hợp đồng C2 về quyền lớp/nhóm, Published hiện hành và lịch theo vị trí. Dữ liệu bài nộp giữ bằng chứng gốc theo D08.
- Phạm vi thiết kế gồm assignment riêng lớp, giao bài có sẵn và dọn UI tương ứng. Quiz, Flashcard, Published chung và chính sách nộp sau hạn vẫn dùng các luồng hiện hành.

## Decisions

1. **Một đích giao có sẵn.** Mở Class assignments theo `classId`, `allocationId`, `roadmapId`. UI lấy tên và audience từ chi tiết allocation đã xác thực. Nếu đường vào chưa có allocation, dẫn về chọn lớp và roadmap đã giao. Backend kiểm tra chủ lớp, cặp class/allocation, roadmap Published hiện hành và đích nhóm khi ghi. Một xác nhận tác động đúng một allocation.
2. **Giữ bản soạn tách khỏi placement.** Lưu bản nháp riêng cho màn soạn, gắn owner và allocation, có revision để bảo vệ khi hai tab cùng chỉnh. Bản nháp chứa tiêu đề, hướng dẫn, loại nộp và hạn tùy chọn. Không tái dùng `createAndPlace` cho Lưu nháp vì placement làm asset bất biến. Danh sách nháp có API riêng trong phạm vi lớp. Bản nháp chỉ được đưa vào workspace giáo viên sau kiểm tra quyền.
3. **Một giao dịch khi Đăng và giao.** Bổ sung thao tác dưới `/api/classes/{classId}/allocations/{allocationId}` trong `roadmap-service` theo mẫu controller/response hiện có. API lưu nháp nhận nội dung và revision khi cập nhật. API đăng nhận nội dung hiện tại, draft ID/revision nếu có và `requestId`. Trong cùng giao dịch Mongo, xác nhận quyền và Published, tạo assignment đã đăng, tạo placement cấp roadmap với asset ID và `logicalActivityId` riêng, ghi hạn tùy chọn theo vị trí, và đánh dấu nháp đã giao. Trả về ID các bản ghi và lịch hiệu lực. Nếu cùng request ID và cùng dữ liệu được gửi lại, trả kết quả đã lưu. Cùng ID mà dữ liệu khác hoặc revision cũ thì trả conflict. Luồng này không dùng PUT sửa visibility trên asset đã gắn.
4. **Dùng lịch và kết quả có sẵn.** Áp dụng hạn riêng theo `logicalActivityId` và hợp đồng hiệu lực activity → node → allocation. Với assignment cấp roadmap, dùng activity → allocation. Tái sử dụng kiểm tra thời điểm và timezone của lịch lớp. Lưu hạn cùng giao dịch và cập nhật theo vị trí để tránh ghi đè lịch đã lưu của hoạt động khác. Không tự chọn hành vi khóa nộp trong D14. Trang học sinh tiếp tục dùng inventory và submission đã lọc theo audience, allocation và logical activity.
5. **Chỉ hiển thị hành động phù hợp.** Trang giáo viên sử dụng trạng thái do API xác định theo nguồn hoặc lần giao. Bản nháp có nút tiếp tục soạn. Bài riêng đã giao và bài Published có nút xem bài nộp. **Assign from library** dùng API placement hiện có và giữ xác thực nguồn đã xuất bản. Sau khi các luồng này hoạt động, bỏ nút giao nhanh ở thẻ roadmap và bộ chọn/tạo assignment trùng ở Class-only activities. Giữ chức năng hiện hữu của các loại hoạt động còn lại và đường dẫn lớp tới kết quả.

## Risks / Trade-offs

- Thử lại hoặc bấm hai lần có thể tạo bài trùng nếu chỉ khóa nút trên UI. Dùng khóa yêu cầu ở backend và kiểm thử cả replay lẫn thất bại giữa giao dịch.
- Giáo viên có thể bị mất quyền hoặc nhóm thay đổi khi form đang mở. Kiểm tra lại tại lúc lưu và đăng. Giữ dữ liệu đang gõ và báo lỗi có thể xử lý.
- Các asset ẩn đã gắn vào lớp theo luồng cũ không mặc nhiên là bản nháp mới. Đọc dữ liệu theo hợp đồng cũ để không làm lộ nháp hoặc thay liên kết bài nộp.

## Migration Plan

Bổ sung dữ liệu nháp và API theo hướng tương thích. Kiểm thử với dữ liệu lớp, placement và bài nộp tạo trước thay đổi. Chỉ dọn điểm vào trùng khi màn mới qua nghiệm thu. Nếu phải khôi phục phiên bản UI cũ, giữ bản nháp đã lưu và các placement đã giao trong dữ liệu để dùng lại khi bật lại luồng. Không chuyển đổi hoặc chỉnh dữ liệu thật trong lúc kiểm thử.
