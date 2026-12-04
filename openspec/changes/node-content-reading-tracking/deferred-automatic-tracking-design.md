# Thiết kế tự động theo dõi đọc được hoãn

Nội dung dưới đây được giữ làm lịch sử thiết kế, không phải yêu cầu vận hành hiện hành.

# Spec Delta


## Purpose

Theo dõi bằng chứng đọc nội dung HTML của node Published theo các khối có trọng số, cho phép tiếp tục đúng vị trí và tự hoàn tất khi coverage đọc đạt ngưỡng đã duyệt mà không sửa trạng thái node hoặc tracking PDF/video.

## ADDED Requirements

### Requirement: Temporary mode suspends resource and node-content reading tracking
With the frontend temporary switch disabled, Learning Mode MUST render node content without mounting `NodeContentStudy`. It MAY fetch read-only node-content completion evidence to restore the saved confirmation state, but MUST NOT open a reading session or send activity/coverage. PDFs remain readable with tracker sampling disabled and explicit end-of-scroll confirmation. Video resources continue to use the existing sequential video tracker and may load video evidence; other resources open directly. This mode MUST NOT change Published/Draft source rules, completion thresholds, unlocks, or D1–D12.

#### Scenario: Open node content or a reference resource
- **WHEN** the learner opens HTML content or a non-video/non-PDF reference while temporary mode is active
- **THEN** content/resource remains available; a read-only completed-state lookup may occur, but no node-content/reference reading session/activity is started

#### Scenario: Watch a video in temporary mode
- **WHEN** the learner opens and watches a Published video
- **THEN** the existing sequential video tracker records valid pulses and the resource becomes `Done` only when backend evidence returns `completedAt`

#### Scenario: Open and confirm a PDF or node content
- **WHEN** the learner opens a PDF or node HTML in temporary mode
- **THEN** it is rendered without tracking requests; only reaching the relevant scroll end and activating `Confirm complete` sends the explicit completion request

#### Scenario: Re-enable PDF and node-content tracking
- **WHEN** the temporary switch is enabled again
- **THEN** the existing PDF, video and node-content trackers remain callable with their existing validation and business rules

### Requirement: Learning Mode luôn dùng Published và chỉ tracking trong learning context được phép
Learning Mode MUST use current Published regardless of OWNER/EDIT/VIEW. Edit Draft MUST use Draft. Previews/history MUST use their matching source and MUST NOT create evidence. Tracker MUST mount only in valid learning context and preserve backend role authorization; allocation `contentReadOnly` does not disable valid STUDENT tracking. Open/GET does not create a session; valid reading evidence is required.

#### Scenario: Mở nội dung nhưng chưa đọc
- **WHEN** người học mở node rồi đóng ngay, hoặc client chỉ gọi GET evidence
- **THEN** backend không tạo state/session/event và không có thời gian đọc được ghi nhận

#### Scenario: OWNER hoặc EDIT học khi Draft khác Published
- **WHEN** OWNER, EDIT hoặc VIEW mở Learning Mode
- **THEN** frontend hiển thị Published hiện hành và backend manifest, revision, block identity cùng thuộc Published; Draft khác Published không gây manifest mismatch

#### Scenario: Draft editing và các chế độ Preview
- **WHEN** người dùng sửa Draft, xem Draft Preview/Published Preview, xem lịch sử hoặc mở community preview
- **THEN** Draft editing/preview dùng Draft khi phù hợp; Published Preview dùng Published; các chế độ này không mount NodeContentStudy và không tạo learning evidence

#### Scenario: Student allocation read-only
- **WHEN** STUDENT học trong allocation có `contentReadOnly=true`
- **THEN** nội dung vẫn không thể sửa nhưng NodeContentStudy được mount trong Learning Mode và backend scope allocation tiếp tục xác thực quyền

#### Scenario: Vai trò không được backend cho phép tạo CONTENT session
- **WHEN** TEACHER hoặc ADMIN mở preview/chế độ chỉ xem, hoặc backend chưa cho role đó tạo CONTENT session/activity
- **THEN** frontend không gửi POST session/activity; không thay đổi global role hoặc permission model

#### Scenario: Nội dung rỗng hoặc Published chưa tồn tại
- **WHEN** Published không tồn tại hoặc không có khối đọc hợp lệ
- **THEN** Learning Mode không fallback sang Draft và không tạo tracking state, progress hay completion; editor vẫn có thể mở Draft theo quyền

### Requirement: Manifest xác định khối đọc ổn định theo revision
Backend MUST tạo manifest và trọng số từ HTML Published; client MUST ánh xạ cùng các khối render được theo cùng thứ tự và quy tắc chuẩn hóa. Khối rỗng, whitespace, đường kẻ/ngắt dòng, định dạng inline, hyperlink nằm trong đoạn và layout MUST NOT tạo đơn vị riêng.

#### Scenario: Fingerprint heading giữ nguyên toàn bộ văn bản hiển thị đã chuẩn hóa
- **WHEN** heading Published có dấu câu, ký hiệu, Unicode, emoji, inline formatting, HTML entity hoặc whitespace cần chuẩn hóa
- **THEN** frontend fingerprint toàn bộ visible text sau cùng quy tắc chuẩn hóa với backend; logic xác định DOM Range/geometry không được tách từ rồi làm thay đổi fingerprint

#### Scenario: Nội dung có nhiều loại khối
- **WHEN** Published HTML có heading, paragraph, list, image, table, code, blockquote, embed được hỗ trợ hoặc custom learning block thật
- **THEN** manifest đánh số ổn định theo thứ tự DOM trong `contentRevision`, không đếm đồng thời parent và child

#### Scenario: Nội dung chỉ có bố cục hoặc văn bản trắng
- **WHEN** một phần nội dung chỉ chứa whitespace, `<hr>`, line break, inline markup hoặc layout
- **THEN** phần đó không có block index, trọng số hoặc thời gian yêu cầu

### Requirement: Trọng số phản ánh loại và kích thước nội dung
Mỗi block MUST có `requiredMillis` do backend tính và MUST dùng cùng quy tắc văn bản đã chuẩn hóa. Paragraph/list/blockquote dùng `min(30,max(3,ceil(wordCount/10)))` giây; heading 3 giây, image/embed 5 giây, table/code 10 giây. Phân khối dài MUST giữ tổng trọng số của block cha.

#### Scenario: Text và khối phi văn bản
- **WHEN** backend tính manifest cho text có `wordCount` từ 1 trở lên hoặc một block phi văn bản
- **THEN** thời gian yêu cầu khớp công thức/loại ở trên, lưu và trao đổi dưới dạng milliseconds; client không thể đặt thời gian hay trọng số

#### Scenario: Khối dài được chia nhỏ
- **WHEN** paragraph, list, code, table hoặc quote vượt ngưỡng chia đã định
- **THEN** đơn vị con dùng khoảng 120 từ, 5 mục, 20 dòng, 10 hàng hoặc đoạn quote tương ứng; trọng số cha được chia giữa con, không có mức tối thiểu làm tăng tổng

### Requirement: Thời gian chỉ cộng khi có bằng chứng đọc hợp lệ
Thời gian block MUST chỉ cộng khi ít nhất 70% diện tích đọc bình thường đang hiển thị trong đúng scroll container, document visible, window focused, learning content active, không bị modal che, và block đã render/ready. Timer MUST dừng khi bất kỳ điều kiện nào mất, tích lũy được phép gián đoạn và nhiều block hiển thị có thể cùng tích lũy.

#### Scenario: Đọc trong vùng nhìn hợp lệ
- **WHEN** các điều kiện hiển thị/focus/active/ready được giữ liên tục hoặc gián đoạn
- **THEN** thời gian đủ điều kiện của từng block được cộng trong các khoảng hợp lệ mà không cần di chuyển chuột

#### Scenario: Ẩn tab, blur, che modal hoặc browser bị treo
- **WHEN** document/window mất trạng thái hợp lệ, modal che nội dung, block ra khỏi vùng nhìn hoặc timer bị browser suspend
- **THEN** khoảng thời gian đó không được tính; một active-study interval không bị cộng trùng vì nhiều block cùng hiện

#### Scenario: Chỉ đo unit có khả năng tích lũy
- **WHEN** timer chung lấy mẫu
- **THEN** chỉ unit có target đang intersect, chưa đạt `requiredMillis` và vẫn đạt đủ geometry/focus/visibility/readiness mới được đo/đếm; geometry được kiểm tra lại trước khi cộng để không dùng intersection state cũ

### Requirement: Tích lũy coverage và tự hoàn tất ở 90 phần trăm
Coverage MUST cộng dồn theo cùng scope, `contentRevision` và block; mỗi block được tính đủ trọng số chỉ khi đạt `requiredMillis`, thời gian block bị cap ở mức yêu cầu và partial time vẫn được lưu. Hệ thống MUST tự ghi `completedAt` đúng một lần khi `completedWeight * 100 >= totalWeight * 90` và `totalWeight > 0`.

#### Scenario: Đạt đúng ngưỡng
- **WHEN** coverage hợp lệ đạt đúng hoặc vượt 90% tổng trọng số
- **THEN** backend đặt `completedAt` một lần, giữ coverage thực tế, trả evidence đã xác nhận và không cần đọc block cuối hoặc tới cuối trang

#### Scenario: Chưa đạt ngưỡng hoặc khối rỗng
- **WHEN** coverage dưới 90%, hoặc không có block hợp lệ
- **THEN** không báo hoàn thành; không áp dụng ngưỡng thời lượng toàn bài, idle timeout, bắt buộc đọc block cuối hoặc suy ra coverage từ vị trí cuộn

### Requirement: Session và activity an toàn khi retry hoặc đồng thời
Session chỉ MUST bắt đầu từ bằng chứng đọc đầu tiên; thời gian trước thời điểm backend tạo session MUST NOT được ghi như thời gian của session. Activity gửi snapshot tích lũy theo session với `eventId`, sequence và trạng thái visible/focused; backend MUST xác thực quyền, scope, revision, block, thời gian và thứ tự, đồng thời cập nhật aggregate/checkpoint không mất hoặc cộng trùng khi retry, đảo thứ tự, ghi đồng thời hay lỗi một phần.

#### Scenario: Snapshot lặp hoặc đến sai thứ tự
- **WHEN** một event được retry cùng ID/sequence, hoặc snapshot cũ đến sau snapshot mới
- **THEN** backend xử lý idempotent, không cộng trùng và không làm lùi checkpoint hay vị trí mới hơn

#### Scenario: Hai session hoặc tab cập nhật cùng state
- **WHEN** các session hợp lệ cùng cập nhật một revision
- **THEN** backend hợp nhất delta theo checkpoint riêng từng session, không làm mất hay cộng trùng trong cùng session; overlap giữa thiết bị được chấp nhận ở MVP

#### Scenario: Request giả mạo hoặc truy cập bị thu hồi
- **WHEN** request có user/scope/session/revision/index không khớp, thời gian không hợp lệ hoặc user không còn quyền
- **THEN** backend từ chối request, không thay đổi coverage/completion và không tin giá trị trọng số/completion do client gửi

### Requirement: Resume tách vị trí khỏi coverage
Evidence MUST lưu vị trí đọc riêng coverage. Khi mở lại, trạng thái mới hoặc revision mới mở ở đầu; đang học tiếp tục theo `blockIndex` và offset tương đối, fallback scroll offset rồi đầu; nội dung đã hoàn thành mở đầu để ôn tập. Khôi phục sau render và trước tracking, không cuộn tự động qua nội dung hoặc suy ra block đã đọc từ vị trí.

#### Scenario: Tiếp tục và ôn lại
- **WHEN** người học mở lại cùng revision đang dở hoặc đã hoàn thành
- **THEN** trạng thái dở khôi phục vị trí gần nhất; trạng thái hoàn thành mở đầu; cả hai không khôi phục khi người dùng đã bắt đầu tương tác

#### Scenario: Lưu vị trí và cập nhật lại layout
- **WHEN** heartbeat/flush lưu vị trí hoặc resize/zoom làm thay đổi geometry
- **THEN** vị trí mới hơn không bị retry cũ ghi đè; tracking tính lại geometry mà không đổi block identity/coverage

### Requirement: Thay revision dừng tracking cũ
Tracking MUST dùng SHA-256 identity của nội dung HTML Published hiện hành; chỉnh Draft không đổi identity, nội dung Publish giống hệt giữ evidence, HTML revision mới bắt đầu coverage từ 0. Khi revision thay giữa session, client MUST dừng observer/timer/retry cũ, giữ nội dung đang hiển thị và báo có bản cập nhật kèm thao tác reload.

#### Scenario: Revision thay đổi
- **WHEN** backend phát hiện session/evidence không khớp revision Published hiện hành
- **THEN** activity cũ bị từ chối, client không gửi tiếp; sau reload, client tải evidence đúng revision và chỉ mở session khi có bằng chứng đọc mới

### Requirement: Giao diện progress không khẳng định sớm
Màn CONTENT MUST bỏ “Mark as completed” và “Save position”, hiển thị progress bar 3–4px trong header học; progress là `100` chỉ khi backend trả `completedAt`, nếu chưa thì `min(99,floor(readingCoverage/90*100))`. Khi hoàn thành, giữ nội dung mở và dừng tracking, không tự điều hướng hoặc mở quiz. Progress UI MUST giữ cách phân biệt tiến độ cục bộ, đang chờ ACK, backend đã xác nhận và lỗi/revision ở cấp reader; chỉ backend-confirmed completion mới là Completed.

#### Scenario: Đồng bộ và hoàn thành
- **WHEN** người học đọc nội dung hoặc backend xác nhận hoàn thành
- **THEN** UI hiển thị tiến độ thật, cập nhật cache cần thiết, dừng observer/timer/heartbeat khi hoàn thành và không phát toast/confetti/modal

#### Scenario: Đồng bộ lỗi hoặc retry
- **WHEN** request đang đồng bộ, lỗi ngắn hạn hoặc offline kéo dài
- **THEN** UI báo trạng thái đồng bộ/lỗi gọn trong nội dung, retry ngắn im lặng; sau grace offline thì dừng timer nhưng vẫn cho đọc

### Requirement: Guided Node Content progress exposes mapped segments
Learning Mode MUST show a collapsible outline grouped by Published headings, or fallback groups of 20, with weighted section progress. Segment rows MUST reference validated manifest blocks. First/Next unread skip completed/pending units; navigation adds no evidence. A current-segment rail shows tracker-derived remaining time and obeys existing tracker gates. There is no per-segment timer. Backend confirmation defines Completed.

#### Scenario: Learner skips a segment
- **WHEN** a learner completes segment 1 and segment 3 while segment 2 remains incomplete
- **THEN** segment 2 remains unread/incomplete in the outline, First unread/Next unread can navigate to its mapped text range, and the navigation itself adds no evidence

#### Scenario: Heading and fallback grouping
- **WHEN** Published content has headings
- **THEN** mapped segments are grouped under their nearest preceding heading; when it has no headings, consecutive segments are grouped in bounded sections of 20

#### Scenario: Long manifest
- **WHEN** the manifest contains more than 1,000 segments or a section contains many segments
- **THEN** the outline renders at most 20 section headers and 20 segment rows at a time, while First unread/Next unread can still target any eligible mapped segment

#### Scenario: Local completion awaits the server
- **WHEN** local block time reaches its required weight but the backend has not acknowledged it
- **THEN** that block is shown as Syncing and is skipped by unread navigation; it becomes Completed only after backend evidence confirms it

### Requirement: Offline và đóng phiên có giới hạn
Client MUST giữ dữ liệu chờ trong memory, retry tối đa theo nhịp 2/5/10 giây với cùng event ID/sequence/payload, chỉ xóa khi nhận ACK; sau 30 giây offline dừng timer, reconnect phải xác minh session và revision, không backfill thời gian offline. Đóng phiên MUST flush có thời hạn và cho phép tiếp tục đọc khi flush lỗi.

#### Scenario: Mất kết nối và khôi phục
- **WHEN** mạng mất dưới hoặc quá 30 giây rồi kết nối lại
- **THEN** thời gian offline không được bù; client xác minh scope/session/revision, đồng bộ event còn hợp lệ hoặc khởi tạo session mới chỉ sau bằng chứng đọc mới

#### Scenario: Đóng tab khi còn dữ liệu chờ
- **WHEN** người học đóng/đổi node khi có event chưa ACK
- **THEN** UI thử flush tối đa khoảng 3 giây rồi cho chọn Retry, Close anyway hoặc Continue reading; `pagehide` chỉ best-effort và không làm lộ token

### Requirement: Nội dung đặc biệt và legacy không tạo bằng chứng giả
Image chỉ đủ điều kiện khi tải thành công và có geometry; embed phải ready, chỉ xét iframe ngoài và không đọc DOM cross-origin/video completion. PDF/video analytics hiện có MUST giữ nguyên. Legacy completion được giữ nhưng không tạo coverage block từ `lastReadPosition`, `reachedEndAt` hoặc active time.

#### Scenario: Ảnh lỗi, embed hoặc nội dung đa phương tiện
- **WHEN** ảnh chưa sẵn sàng/tải lỗi hoặc embed chưa ready
- **THEN** không tính block là đã đọc; ảnh lỗi vẫn ở denominator và UI dùng lỗi/retry sẵn có nếu có; embed/video không được xem là video completion

#### Scenario: Legacy và loại tài nguyên khác
- **WHEN** một node có completion legacy hoặc người học theo dõi PDF/video
- **THEN** legacy completion vẫn đọc được nhưng coverage mới bắt đầu rỗng; chính sách PDF/video và analytics của chúng không thay đổi

### Requirement: Content tracking feeds aggregate node completion
Content reading MUST persist its own `ResourceStudy` evidence and MUST NOT by itself set `NodeProgress`, unlock a node, or change class aggregation. The server-side node completion evaluator MAY use current content completion together with all required resources and required allocation activities; it MUST set `DONE` only when every applicable prerequisite is satisfied and MUST retain learner/allocation/version isolation. Client content evidence MUST NOT directly choose node status.

#### Scenario: Content completion alone does not complete a node
- **WHEN** resource study confirms content completion but a required resource or activity is incomplete
- **THEN** the node remains not `DONE`

#### Scenario: Aggregate completion includes content
- **WHEN** resource study confirms content completion and all required resources and allocation activities are complete
- **THEN** the server-side evaluator persists `NodeProgress=DONE` in the matching learner scope
