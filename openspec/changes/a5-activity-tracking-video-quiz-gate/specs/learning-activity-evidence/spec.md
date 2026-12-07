# Spec Delta

## Purpose

Lưu bằng chứng học tài nguyên theo người học và đúng snapshot nội dung để trạng thái hoàn thành, độ phủ video và thời gian học không bị trộn giữa các lớp hoặc thay đổi khi Publish lại.

## ADDED Requirements

### Requirement: Trạng thái mở và hoàn thành độc lập
Hệ thống MUST ghi `openedAt` đầu tiên khi học sinh mở tài nguyên được phép; `completedAt` đầu tiên MUST chỉ được ghi sau xác nhận hợp lệ hoặc đạt điều kiện tracking của loại tài nguyên. PDF tuân theo `pdf-learning-tracking`; tài nguyên đặc biệt `__node_content__` tuân theo `node-content-reading-tracking` và không tạo session chỉ vì mở. Mở hoặc cuộn đến cuối MUST NOT tự hoàn thành tài nguyên nếu chưa đạt điều kiện tương ứng.

#### Scenario: Reader legacy xác nhận hoàn thành
- **WHEN** học sinh dùng một reader tài nguyên ngoài PDF và `__node_content__`, đến cuối rồi chủ động xác nhận
- **THEN** backend lưu `openedAt`, `reachedEndAt` và `completedAt` theo thứ tự, với loại bằng chứng `READER_VERIFIED`

#### Scenario: Mở nhưng chưa hoàn thành
- **WHEN** học sinh chỉ mở tài liệu hoặc bắt đầu phát video mà chưa đạt điều kiện hoàn thành
- **THEN** trạng thái là đã mở nhưng chưa hoàn thành

#### Scenario: Yêu cầu hoàn thành không hợp lệ
- **WHEN** client tự khai hoàn thành video chưa đủ độ phủ, hoặc gửi định danh tài nguyên/snapshot không thuộc scope được phép
- **THEN** backend từ chối và không ghi `completedAt`

### Requirement: Reader xác nhận đã đến cuối và lưu vị trí
Với các reader tài nguyên legacy ngoài PDF và `__node_content__`, backend MUST ghi `reachedEndAt` từ session reader hợp lệ và chỉ cho phép xác nhận hoàn thành sau đó. Reader MUST lưu `lastReadPosition` và khôi phục khi học sinh mở lại cùng revision. PDF dùng page coverage tự động theo `pdf-learning-tracking`; node content dùng block coverage tự động theo `node-content-reading-tracking`.

#### Scenario: Reader legacy đến cuối nhưng chưa xác nhận
- **WHEN** reader legacy ghi đã đến cuối nhưng học sinh chưa xác nhận
- **THEN** `reachedEndAt` có giá trị còn `completedAt` vẫn trống

#### Scenario: Bỏ dở rồi học tiếp
- **WHEN** học sinh dừng ở giữa tài liệu, đóng reader rồi mở lại cùng revision
- **THEN** reader khôi phục vị trí đã lưu và tiếp tục session mới, không yêu cầu bắt đầu từ đầu

#### Scenario: Request giả hoặc lặp
- **WHEN** client gửi xác nhận đến cuối không gắn session reader hợp lệ, hoặc gửi lại cùng event
- **THEN** backend từ chối request không hợp lệ và xử lý request lặp idempotent

### Requirement: Tự xác nhận tài nguyên không tracking
DOCX tải xuống và link ngoài không có reader theo dõi MUST cho học sinh tự xác nhận hoàn thành, đồng thời MUST ghi loại bằng chứng `SELF_CONFIRMED` khác với `READER_VERIFIED`.

#### Scenario: DOCX và link ngoài
- **WHEN** học sinh mở DOCX tải xuống hoặc link ngoài rồi xác nhận hoàn thành
- **THEN** backend ghi `completedAt` với `SELF_CONFIRMED` và không tạo `reachedEndAt` giả

#### Scenario: Nguồn bằng chứng hiển thị
- **WHEN** học sinh hoặc bên được phép đọc trạng thái tài nguyên
- **THEN** phản hồi phân biệt rõ hoàn thành do reader ghi nhận với tự xác nhận

### Requirement: Bằng chứng gắn đúng nội dung và scope
Hệ thống MUST phân biệt evidence theo học sinh, allocation hoặc scope tự học riêng, `contentId` và revision/snapshot của nội dung. Publish lại MUST giữ nguyên evidence cũ và MUST NOT tự công nhận nội dung mới từ evidence của snapshot khác.

#### Scenario: Một học sinh học cùng tài liệu ở hai lớp
- **WHEN** cùng học sinh mở một `resourceId` trong hai allocation
- **THEN** mỗi allocation có trạng thái và thời gian học độc lập

#### Scenario: Publish không đổi tài nguyên
- **WHEN** Published thay đổi node khác nhưng tài nguyên đã có evidence giữ nguyên nội dung
- **THEN** trạng thái của tài nguyên đó tiếp tục dùng revision cũ và evidence đã lưu

#### Scenario: Nội dung tài nguyên được thay
- **WHEN** Published thay file hoặc nội dung của tài nguyên đã có evidence
- **THEN** evidence cũ vẫn đọc được theo identity đã lưu, còn revision mới được tính trạng thái riêng

#### Scenario: Tự học và lớp
- **WHEN** một học sinh xem cùng video trong scope tự học rồi mở video đó trong allocation
- **THEN** độ phủ và hoàn thành của hai scope không cộng hoặc kế thừa lẫn nhau

#### Scenario: Mất quyền học
- **WHEN** học sinh bị thu hồi quyền lớp hoặc thay `allocationId`/`resourceId` trong request
- **THEN** backend từ chối ghi evidence mới và không lộ evidence của học sinh khác

### Requirement: Video tracking tuần tự
Backend MUST lưu frontier `maxWatchedMillis` trong `ResourceStudyState`; giá trị MUST chỉ tăng khi pulse hợp lệ nối tiếp frontier hiện tại. Video event intervals MUST NOT được dùng để tính tiến độ hoặc completion. Mọi pulse MUST được xác thực bằng server clock, sequence/idempotency, trạng thái phát/visibility/buffering/seeking và mức tăng phù hợp với playback rate 1x. Client MUST NOT quyết định phần trăm hoặc completion.

#### Scenario: Tua và xem lặp
- **WHEN** học sinh tua qua frontier hoặc xem lại đoạn đã xem
- **THEN** seek/replay không làm frontier tăng; chỉ phát liên tục hợp lệ từ frontier có thể mở rộng frontier

#### Scenario: Reload và gửi lại
- **WHEN** trang tải lại hoặc heartbeat được retry/sai thứ tự
- **THEN** frontier backend được phục hồi, retry idempotent và frontier không giảm hoặc tăng trùng

#### Scenario: Video không đo được
- **WHEN** nguồn video không có player hoặc thời lượng tin cậy để ghi đoạn phát
- **THEN** hệ thống không ghi độ phủ giả và không đánh dấu video đạt gate

### Requirement: Video hoàn thành tuần tự và có thể resume
Backend MUST tự đánh dấu video Completed một lần khi frontier đạt ít nhất 80% duration server. Generic confirm/reached-end MUST NOT hoàn thành video. Evidence MUST trả `maxWatchedMillis` và `completedAt`; resume MUST bắt đầu từ frontier khi chưa Completed. Sau completion, player MUST cho seek tự do và ngừng heartbeat.

#### Scenario: Ngưỡng completion
- **WHEN** video dài 9000 ms nhận frontier 7199 ms rồi 7200 ms hợp lệ
- **THEN** video chưa Completed ở 7199 ms và được backend hoàn thành ở 7200 ms

#### Scenario: Seek trước và sau completion
- **WHEN** người học tìm tới vị trí vượt frontier trước completion hoặc tua sau completion
- **THEN** frontend trả vị trí hợp lệ trước completion; sau completion cho phép tua tự do

#### Scenario: Không đi đường generic completion
- **WHEN** client gọi `/complete` hoặc `/reached-end` cho video chưa đủ 80%
- **THEN** backend không ghi `completedAt`

### Requirement: Thời gian học chủ động theo ngữ cảnh
Hệ thống MUST ghi thời gian học chủ động của cả tài liệu và video theo người học, scope và node; chỉ tính khoảng tương tác hợp lệ hoặc phát video hợp lệ. Khoảng từ nhiều tab, nhiều ngữ cảnh, request lặp hoặc lúc không hoạt động MUST NOT được cộng đôi.

#### Scenario: Nhiều lần học cùng file
- **WHEN** học sinh học cùng revision trong hai session ở hai ngày khác nhau
- **THEN** backend giữ từng session và cộng các khoảng hợp lệ, còn `openedAt`/`completedAt` đầu tiên không bị ghi lại

#### Scenario: Chuyển lớp hoặc node
- **WHEN** học sinh chuyển giữa hai lớp, node hoặc hai tab đang mở
- **THEN** một khoảng thời gian chỉ thuộc một ngữ cảnh được xác thực

#### Scenario: Trang ẩn hoặc phát dừng
- **WHEN** trang bị ẩn, mất tương tác hoặc video dừng phát
- **THEN** thời gian sau điểm dừng không được tính là học chủ động

#### Scenario: Giáo viên chấm bài
- **WHEN** giáo viên chấm hoặc cập nhật kết quả của học sinh
- **THEN** thao tác đó không tăng thời gian học hay `lastActiveAt` của học sinh

#### Scenario: Thời gian học không quyết định completion
- **WHEN** tổng thời gian học tăng nhưng học sinh chưa xác nhận tài liệu hoặc video chưa đủ độ phủ
- **THEN** tài nguyên chưa hoàn thành và gate Quiz không tự mở

### Requirement: Giáo viên đọc tổng hợp hoạt động trong allocation được giao
Hệ thống MUST cung cấp cho giáo viên sở hữu lớp dữ liệu hoạt động của học sinh hiện còn trong allocation đó, theo node và tài nguyên/revision. Tổng thời gian node MUST hợp các khoảng hoạt động của tài nguyên để không đếm chồng. API MUST NOT trả hoạt động của lớp/allocation khác hoặc người đã rời lớp.

#### Scenario: Đọc hoạt động của allocation
- **WHEN** giáo viên chủ sở hữu lớp gọi API hoạt động node với classId và allocationId đúng
- **THEN** hệ thống trả từng học sinh hiện trong lớp, thời gian chủ động node, lastActiveAt và trạng thái bằng chứng theo tài nguyên/revision

#### Scenario: Sai lớp hoặc giáo viên không sở hữu
- **WHEN** giáo viên dùng classId không khớp allocation hoặc không sở hữu lớp
- **THEN** backend từ chối yêu cầu và không tiết lộ learner evidence
