# Proposal

## Why

Trang chi tiết Community đã có bài viết, trả lời, sửa/xóa của tác giả, nhưng thiếu các tương tác cơ bản của một cộng đồng hỏi đáp học tập: không thích được bài hay câu trả lời, không trả lời trực tiếp một bình luận, không chia sẻ ra ngoài, không báo cáo nội dung xấu, không đánh dấu được câu trả lời đúng, không phân biệt được câu trả lời của giáo viên, và câu trả lời chỉ là văn bản thuần nên rất khó hỏi đáp về code. Ngoài ra bài đăng hiện lên ngay mà không ai kiểm soát, trong khi chủ dự án muốn admin duyệt bài trước khi hiển thị.

Owner **B**, task **B5 / F07** (Community, Phase 4). B phụ trách luôn phần **trang quản trị** `memap-admin-frontend` cho Community (người dùng xác nhận 13/11/2026). Reviewer: **A** (review B; hợp đồng nguồn roadmap trong bài không đổi), **C** chỉ cần xác nhận không có dữ liệu lớp bị lộ. Lượt này chỉ lập kế hoạch.

## Quyết định cho change này

- Phạm vi do người dùng chốt ngày 13/11/2026: thích **bài viết và trả lời**; trả lời một bình luận theo kiểu **trích dẫn, danh sách vẫn phẳng**; chia sẻ bằng **Copy link + Facebook, X, LinkedIn**; báo cáo kèm lý do, **admin xem và xử lý trên trang quản trị**; thêm **đánh dấu câu trả lời đúng (Solved)**, **nhãn Teacher**, **định dạng cơ bản và code trong trả lời**, **sắp xếp trả lời**.
- **Mở rộng D13** (người dùng chốt 13/11/2026, đã ghi vào `docs/implementation-plan/DECISIONS.md`), thay "không có duyệt bài":
  - **Mọi bài mới, kể cả của giáo viên, chờ tài khoản ADMIN duyệt** trước khi hiện với người khác. Trả lời không cần duyệt trước.
  - **Sửa bài đã duyệt** tạo bản sửa chờ duyệt; **bản đã duyệt vẫn hiển thị** tới khi bản sửa được duyệt.
  - **Bị từ chối**: tác giả thấy trạng thái "Rejected" và lý do, sửa rồi gửi lại được.
  - **Bài đã duyệt và trả lời đều báo cáo được**; ADMIN xem xét qua cùng hàng chờ báo cáo và ẩn/giữ/khôi phục.
  - Topic vẫn do giáo viên tạo, không duyệt; khách chỉ đọc nội dung đã duyệt.
- Bài có từ trước change này (thiếu trạng thái duyệt) được coi là **đã duyệt**, không migration.
- Các mặc định ghi trong design và có thể đổi khi review: tác giả vẫn thấy nội dung của mình sau khi bị ẩn (kèm thông báo), báo cáo trùng trả lỗi "đã báo cáo", chỉ người hỏi mới đánh dấu Solved (vai trò TEACHER không tự có quyền trên bài của người khác, theo bất biến của service), chưa gửi thông báo khi bài được duyệt/từ chối (tác giả xem trạng thái trong app).

## What Changes

**Tương tác trên bài và trả lời** (`roadmap-service` gói `learning.community` + `memap-frontend`)
- Thích / bỏ thích bài viết và trả lời; mỗi người một lượt; hiển thị số lượt và trạng thái đã thích của người xem. Khách chỉ xem số lượt.
- Trả lời kèm trích dẫn một trả lời khác cùng bài; hiển thị khối trích dẫn (tác giả + đoạn trích); trả lời gốc bị xóa/ẩn thì hiện "trả lời gốc đã bị gỡ".
- Trả lời có định dạng cơ bản (đậm, nghiêng, link, danh sách, trích dẫn, code, code block), lọc HTML hai lớp như bài viết; trả lời cũ giữ dạng văn bản thuần, không migration.
- Sắp xếp trả lời: cũ nhất (mặc định), mới nhất, nhiều lượt thích nhất.
- Người hỏi đánh dấu / đổi / bỏ một câu trả lời là lời giải; bài hiện "Solved" ở trang chi tiết và danh sách; câu hỏi đã giải quyết không còn nhãn "Needs an answer".
- Nhãn "Teacher" cho bài và trả lời viết bởi tài khoản giáo viên, lưu vai trò tại thời điểm viết; nội dung cũ không có nhãn.
- Chia sẻ: Copy link và liên kết chia sẻ Facebook, X, LinkedIn (chỉ frontend; khách xem được bài đã duyệt qua gateway nên link mở được khi chưa đăng nhập).

**Duyệt bài trước khi hiển thị**
- Bài mới ở trạng thái chờ duyệt: chỉ tác giả và admin xem được; không nhận trả lời, thích, báo cáo hay chia sẻ cho tới khi được duyệt.
- Sửa bài đã duyệt lưu thành bản sửa chờ duyệt; người khác vẫn thấy bản đã duyệt.
- Admin duyệt hoặc từ chối (bắt buộc lý do); tác giả thấy trạng thái trên trang chi tiết và danh sách "bài của tôi" trong Community, sửa và gửi lại bài bị từ chối.
- Mọi thao tác duyệt/từ chối ghi audit qua `AdminAuditOutboxWriter`.

**Báo cáo và kiểm duyệt sau khi hiển thị**
- Người đăng nhập báo cáo bài đã duyệt hoặc trả lời với lý do (Spam, Quấy rối, Nội dung không phù hợp, Gian lận học tập, Thông tin sai, Khác + ghi chú); không tự báo cáo nội dung của mình; mỗi người một báo cáo cho một nội dung; giới hạn tần suất.
- API admin (vai trò ADMIN) xem báo cáo gom theo nội dung, **Ẩn** hoặc **Giữ**, và **Khôi phục** nội dung đã ẩn; mọi thao tác ghi audit.
- Nội dung bị ẩn bị loại khỏi feed và trang chi tiết với người khác; trả lời bị ẩn hiện chỗ trống "Removed by a moderator".

**Trang quản trị** (`memap-admin-frontend`, B phụ trách)
- Màn "Duyệt bài Community" (hàng chờ bài mới và bản sửa, xem nội dung, Duyệt / Từ chối kèm lý do).
- Màn "Báo cáo Community" (danh sách, xem nội dung và lý do, Ẩn / Giữ / Khôi phục).

### Ngoài phạm vi

Duyệt trả lời trước khi hiển thị, duyệt topic, trả lời lồng nhiều cấp, @mention, lượt xem, tag, tìm kiếm bài, thông báo (notification-serice) khi duyệt/từ chối/có trả lời, lưu bài vào My Learning, chỉnh sửa bài của người khác, giáo viên kiểm duyệt, khóa/cấm tài khoản, xem trước link chia sẻ (Open Graph) và ảnh trong trả lời. Không đổi quyền topic, quy tắc tác giả sửa/xóa, nguồn roadmap hay hợp đồng CT về lớp/allocation.

## Capabilities

### New Capabilities

- `community-engagement`: thích bài/trả lời, trả lời trích dẫn, định dạng trả lời, sắp xếp trả lời, câu trả lời được chấp nhận, nhãn giáo viên và chia sẻ bài.
- `community-moderation`: duyệt bài trước khi hiển thị (bài mới và bản sửa, từ chối kèm lý do), báo cáo nội dung, hàng chờ và thao tác kiểm duyệt của admin, ẩn/khôi phục nội dung, audit và các màn quản trị.

Không sửa capability của hai change Community trước (`community-discussions`, `community-forum-ui`, `community-post-rich-content`) vì chúng chưa vào main specs; quy tắc mới (kể cả việc bài mới không còn hiện ngay) được diễn đạt trong hai capability mới.

### Modified Capabilities

Không có (main specs chưa có capability Community).

## Impact

- `roadmap-service`: entity/DTO/service/controller trong `learning.community` (trạng thái duyệt và bản sửa chờ duyệt, lượt thích, báo cáo, trường mới trên bài/trả lời), sanitizer cho trả lời, controller admin mới dưới `/api/admin/community`, index trong `MongoIndexInitializer`, mã lỗi mới. Trường mới đều tùy chọn; dữ liệu cũ đọc được không cần migration.
- **Thay đổi hành vi**: bài mới không còn hiện ngay sau khi đăng; client cũ vẫn tạo bài được nhưng chỉ tác giả thấy cho tới khi admin duyệt. Kịch bản demo/kiểm thử cần tài khoản ADMIN local để duyệt.
- `memap-frontend`: trang chi tiết bài (`CommunityPostPage`, `PostCard`, `ReplyList`, composer trả lời, trạng thái duyệt), feed (Solved, "bài của tôi" kèm trạng thái, thông báo sau khi gửi bài), `community.service.ts`, DTO Community.
- `memap-admin-frontend`: hai màn và service mới (B phụ trách).
- `docs`: `CONTRACTS.md` mục Community khi apply; `DECISIONS.md` D13 đã ghi mở rộng.
- Bên tiêu thụ: chỉ màn Community; không đổi API khác.
