# Design

## Context

Xem `proposal.md` và delta spec. `RoadmapDraftService.attachActivity`, `RoadmapActivityCreationService` và `ClassActivityPlacementService` hiện chấp nhận NODE cho attachment mới; `NodeActivityEditor`, `ContentLibraryPage` và `ContentView` cũng giả định cả ba loại nằm ở node. `LearningKitPanel` đang xếp scope ROADMAP vào nhóm “Unplaced legacy”. Cần sửa xuyên API, Draft/Published, class placement, learner UI, usage/replace và test. Assignment trong Library tạo asset ngay rồi đi tới workspace chung; form node bắt nhập Start/End nhưng payload tạo tại node bỏ hai trường. Assignment workspace dùng ngày asset để tính Active/Closed. Quiz có modal, trang câu hỏi; `ContentCopyEditorPage` có form câu hỏi riêng và validation copy chấp nhận danh sách rỗng. Flashcard tạo set rỗng rồi thêm thẻ qua request khác. Open hiện tải đúng asset nhưng dùng preview có bố cục riêng.

## Goals / Non-Goals

**Goals:**

- Một bộ biên tập câu hỏi tái sử dụng, lấy cấu trúc và ngôn ngữ thị giác của `QuestionEditor` làm chuẩn; hỗ trợ cả ba loại câu hỏi trong Quiz.
- Một form thông tin Quiz dùng chung cho Library, roadmap và node; form Assignment/Flashcard dùng chung giữa Library và roadmap, với roadmap được chọn hoặc suy ra từ editor.
- Cùng mẫu dialog nổi và luồng soạn một asset; Save đầu tạo/gắn đúng scope và không sinh asset rỗng khi bỏ dở.
- Ma trận scope mới được kiểm tra ở backend và phản ánh ở các màn Draft, Published, Library, class placement và Learning Kit.
- Assignment asset không có Start/End trong form/workspace; dữ liệu legacy được giữ.
- Một định nghĩa validation dùng chung cho Quiz mới và working copy, có lỗi theo câu hỏi/trường và chặn danh sách rỗng.
- Chuyển đổi dữ liệu rõ ràng giữa form chung, Quiz Questions API và working copy mà không đổi thời điểm tạo asset.
- Open cả ba loại asset dùng phần trình bày chung với Create/Copy nhưng chỉ hiển thị nội dung, với Back và Copy to edit là hai hành động điều hướng chính.

**Non-Goals:**

- Không di chuyển attachment node legacy, viết lại kết quả học, tự Publish Draft hoặc chọn quy tắc deadline lớp D14.
- Không đổi nghiệp vụ của chế độ knowledge check dùng `QuestionEditor` nếu không liên quan đến Quiz asset.
- Không yêu cầu B/C review hoặc kiểm thử giao diện bằng trình duyệt/ảnh chụp cho change này theo quyết định của chủ dự án.

## Decisions

### 1. Dùng chung form thông tin và state của Quiz mới

Đưa các trường thông tin Quiz, nhãn, validation và trạng thái chưa lưu của Library/roadmap/node về một form/state dùng chung trong dialog nổi. Bước tiếp tục mang theo ngữ cảnh `library`, `ROADMAP` hoặc `NODE` (roadmapId và nodeId hợp lệ) sang cùng trang câu hỏi, chưa gọi tạo asset. Không đưa Start/End vào Quiz asset. Save câu hỏi đầu dùng đúng scope: Library chỉ tạo asset chưa gắn; editor tạo asset và attachment Draft cùng giao dịch/idempotency. Lỗi hoặc rời trang giữ dữ liệu tạm, không báo đã tạo.

Lý do: một Quiz asset có cùng nội dung ở cả ba điểm vào; chỉ vị trí gắn khác nhau. Nhân đôi form sẽ tiếp tục gây lệch giao diện và dữ liệu.

### 2. Dialog nổi thống nhất cho ba loại asset

Giữ dialog Quiz làm điểm khởi đầu và chuẩn hóa lớp vỏ theo design system. Assignment/Flashcard dùng cùng mẫu ở Library và khu vực activity cấp roadmap trong editor; Library chọn roadmap có quyền sửa làm attachment đầu tiên, editor dùng roadmap đang mở. Bước tiếp tục chỉ chuyển tới trang soạn một asset với metadata/ngữ cảnh tạm. Quiz trong editor chọn cấp roadmap hoặc node từ điểm vào tương ứng. Dialog quản lý focus, backdrop, chiều cao/cuộn, saving/error và cảnh báo bỏ dở. Nút Create chỉ mở dialog, không gửi request.

Lý do: form chèn trong node làm lệch cấu trúc; dialog thống nhất hành vi mà không ép ba asset có cùng trường nghiệp vụ. Điểm chọn roadmap thuộc bước Library, trang biên tập một asset không cần chọn lại.

### 3. Tách bộ câu hỏi Quiz dùng chung từ giao diện hiện có

Chuẩn hóa model form, thành phần nhập và hiển thị lỗi dùng chung, rồi để `QuizQuestionsPage` và `ContentCopyEditorPage` truyền dữ liệu qua adapter của mình. Giữ `QuestionEditor` làm chuẩn cho hierarchy, card câu hỏi, lựa chọn, nút thao tác và nhịp khoảng cách. Giữ API phù hợp cho nơi đang dùng `mode="text"`.

Lý do: chuyển nguyên `ContentCopyEditorPage` sang `QuestionEditor` hiện tại sẽ thiếu Short Answer và không phù hợp kiểu dữ liệu working copy. Giữ hai form rồi chỉnh CSS song song dễ lệch lại.

### 4. Validation chia sẻ, lưu theo ngữ cảnh

Đưa quy tắc hợp lệ của từng loại câu hỏi và điều kiện tối thiểu một câu hỏi vào cùng một nguồn. Multiple Choice cần lựa chọn/đáp án khớp, True/False cần đáp án đúng dạng, Short Answer cần đáp án văn bản; nội dung và điểm tuân theo hợp đồng Quiz hiện có. Khi sửa lựa chọn đúng, cập nhật tham chiếu đáp án đúng đồng thời. Cả Save Quiz mới và `Save copy` gọi cùng validator trước request; backend tiếp tục xác thực cuối cùng.

Quiz mới tiếp tục gửi tạo Quiz và câu hỏi ở lần Save đầu; attachment roadmap/node chỉ được tạo đúng scope sau lưu thành công. Copy tiếp tục là dữ liệu cục bộ, chỉ tạo asset ID mới khi `Save copy` thành công. Sau đó người dùng tự mở Replace nếu muốn. Không hợp nhất hai cơ chế lưu thành một endpoint.

Lý do: cùng quy tắc nội dung nhưng hai luồng có vòng đời asset khác nhau. Đưa validation chỉ vào UI riêng sẽ tiếp tục tạo kết quả trái nhau.

### 5. Lưu Flashcard lần đầu theo một giao dịch

Đưa metadata và các thẻ đầu tiên vào một request tạo Flashcard mới có request ID để chống tạo trùng khi retry. Backend kiểm tra ít nhất một thẻ có `frontContent` và `backContent` không rỗng, quyền sửa roadmap, và chỉ cho attachment ROADMAP không có nodeId. Trong một giao dịch, lưu set, thẻ, trạng thái thư viện và attachment Draft; lỗi không để lại set/thẻ/attachment mồ côi. Sau khi server xác nhận, frontend chuyển từ trạng thái tạm sang asset có ID. Các API thêm/sửa thẻ của set đã lưu tiếp tục phục vụ luồng hiện có. Đối chiếu mẫu giao dịch của `quiz-with-questions` và hợp đồng Draft attachment khi triển khai.

Lý do: gọi `createSet` rồi `addCard` sẽ tạo set rỗng nếu request thứ hai lỗi, trái điều kiện Save đầu tiên mà người dùng đã chốt.

### 6. Trang Flashcard chỉ xử lý một set

Trang tạo mới nhận metadata tạm và roadmap đã chọn ở dialog Library hoặc roadmap đang mở trong editor qua state điều hướng; trang mở set đã lưu dùng ID cụ thể. Bỏ roadmap selector, `Create set`, cột `Flashcard sets` và bộ lọc `Created on` khỏi trang một set. Danh sách/tìm kiếm nằm ở Content Library; route không có ID hoặc dữ liệu tạm hợp lệ về Library/trạng thái hướng dẫn, không tự chọn roadmap/set đầu tiên. Trước Save hiện `Chưa lưu`; sau Save dùng `createdAt` server. Giữ mở set legacy và các chức năng thẻ/import/export/AI theo ngữ cảnh asset/source cụ thể.

Lý do: roadmap là nơi gắn được chọn trước khi soạn, không phải lựa chọn lặp lại trong editor. Ngày tạo là metadata của asset đã lưu, không phải bộ lọc hay giá trị đoán trước.

### 7. Ma trận scope tại API, Draft, Published và lớp

Định nghĩa một quy tắc kiểm tra dùng chung cho attachment mới: Assignment/Flashcard chỉ `ROADMAP` với `nodeId=null`, Quiz `ROADMAP` hoặc `NODE` với node hợp lệ. Áp dụng ở `RoadmapDraftService`, `RoadmapActivityCreationService`, luồng tạo Quiz/Flashcard/Assignment lần đầu, class placement/override và các API attach từ Library; không dựa vào việc ẩn nút ở frontend. Cho phép cùng asset được gắn vào nhiều roadmap bằng các attachment độc lập, không biến `roadmapId` trên asset thành khóa sở hữu duy nhất. Publish/duplicate/replace/usage giữ scope và logical identity theo attachment. Không tự viết lại attachment node Assignment/Flashcard legacy; cho đọc, hiển thị và giữ evidence cũ. Với legacy node, không mở đường tạo placement/replacement node mới; giáo viên có thể chủ động gắn bản copy ở roadmap Draft rồi xử lý attachment cũ qua luồng Draft/Publish đã có.

Lý do: backend hiện chỉ chấp nhận NODE ở một số điểm, trong khi entity/checkpoint đã biết `ROADMAP`. Thay đổi chỉ ở UI sẽ bị API từ chối hoặc tạo dữ liệu sai; gắn `roadmapId` trực tiếp lên asset sẽ phá khả năng dùng lại nhiều roadmap.

### 8. Hiển thị hoạt động đúng cấp trong editor và cho người học

Trong editor, đặt nút **Roadmap Kit** cạnh tên roadmap ở `EditorHeader`; nút luôn truy cập được khi chưa chọn node và mở panel riêng để xem/tìm/gắn Quiz, Assignment, Flashcard cấp roadmap. Trong từng loại có hành động Create và Add from library đúng scope. Panel này không dùng tên hay chiếm chỗ **Learning resources** của file. Node workspace chỉ tạo/tìm/gắn Quiz mới. Ở màn Published và Learning Kit, đưa scope ROADMAP vào nhóm hoạt động cấp roadmap có thứ bậc rõ, không coi là “Unplaced legacy”; vẫn có nhóm riêng cho attachment node legacy thiếu hoặc cũ. Learner nhìn thấy activity cấp roadmap trong tổng quan/kit, không bị gán vào một node bất kỳ hay tính vào tiến độ node. Node mới chỉ hiển thị Quiz scope NODE; node Assignment/Flashcard legacy tiếp tục xem được với attempt/submission cũ. Class placement riêng lớp dùng cùng ma trận scope và chỉ xuất hiện cho allocation có quyền. Đồng bộ bộ đếm, filter, Open/Replace, thông báo và lịch sử theo scope thực tế.

Lý do: nếu backend nhận ROADMAP mà learner/editor vẫn lọc NODE, asset sẽ “biến mất” dù Publish thành công. Việc gọi ROADMAP là legacy trong Library/Learning Kit cũng gây hiểu sai dữ liệu mới.

### 9. Assignment là asset soạn một bài, không mang lịch lớp

Library chọn roadmap ở dialog, editor cấp roadmap dùng roadmap hiện tại; Continue đưa metadata tạm sang trang soạn Assignment một bài. Trang này có tên, yêu cầu bài tập bắt buộc, kiểu nộp Text/File và tài liệu tùy chọn; Save đầu gọi API tạo asset và attachment ROADMAP nhất quán theo request ID. Trang Assignment workspace hiện có phục vụ quản lý bài đã giao/bài nộp, không làm đích điều hướng sau Create từ Library. Bỏ Start/End khỏi form tạo/sửa asset, DTO client mới và UI workspace; không dùng hai trường này để tính Active/Closed cho asset mới. Dùng trạng thái thật được backend trả về hoặc bỏ các thống kê không còn định nghĩa. Backend giữ ngày của asset legacy và behavior lịch sử, không tự áp ngày cũ lên copy. Deadline theo lớp/allocation thuộc D14 và không được quyết định trong change này.

Lý do: form node hiện bắt nhập hai ngày nhưng payload tạo asset bỏ chúng; workspace lại đọc ngày asset để gán trạng thái. Một bài tập dùng lại nhiều roadmap không thể có một Start/End chung cho mọi lớp.

### 10. Dùng chung phần trình bày giữa Open, Create và Copy

Giữ route Open hiện có và dữ liệu preview theo ID/type. Tách phần trình bày metadata và nội dung theo loại thành các thành phần có mode `readOnly`/`editable`, hoặc adapter view model tương đương. Open render văn bản, đáp án Quiz, tài liệu Assignment và từng thẻ Flashcard theo thứ bậc/khoảng cách của trang Create/Copy; không dùng input disabled để giả làm read-only và không mang state chỉnh sửa. Trang Open chỉ đặt Back và Copy to edit ở vùng hành động chính, bỏ nút Save/Edit/Replace hay hành động sửa trực tiếp. Copy điều hướng tới working copy hiện có; frontend không gửi mutation từ Open, backend vẫn kiểm tra quyền xem. Tài liệu đính kèm có thể mở như nội dung để đọc, không phải hành động sửa asset.

Lý do: preview riêng hiện tải đúng asset nhưng trông như một sản phẩm khác, khiến hành động Open khó hiểu. Dùng chung thành phần trình bày giảm lệch giữa các luồng mà vẫn giữ ranh giới bất biến của asset nguồn.

### 11. Giao diện theo design system của dự án

Dùng token màu, typography, radius, spacing và component hiện có trong `memap-frontend`; tổ chức thứ bậc rõ cho câu hỏi, đáp án, metadata và hành động. Trạng thái hover/focus/disabled/error có chủ đích, đáp ứng light/dark và chiều rộng nhỏ. Giữ ngôn ngữ hiển thị thống nhất với trang Quiz trong dự án; code snippet và hình ảnh là trường tùy chọn, không chiếm chỗ thường trực khi chưa cần.

Lý do: một form dùng chung phải đẹp và dễ đọc trong cả trang tạo Quiz lẫn `Edit your copy`, không chỉ giống nhau về markup.

## Risks / Trade-offs

- [Dữ liệu copy cũ có cấu trúc khác model form mới] → Adapter đọc dữ liệu cũ, chỉ chuyển đổi khi người dùng mở form và giữ khả năng phục hồi working copy; không tự ghi đè snapshot nguồn.
- [Short Answer có validation khác Multiple Choice] → Dùng quy tắc theo loại trong một validator và kiểm tra lưu của từng loại bằng kiểm thử logic.
- [Thành phần dùng chung ảnh hưởng knowledge check] → Giữ ranh giới mode hiện có và kiểm tra các consumer của `QuestionEditor` trước khi đổi props.
- [Lưu Quiz mới hoặc copy lỗi sau khi nhập] → Giữ dữ liệu trên form, chỉ xác nhận thành công khi server trả thành công; không tạo trạng thái thư viện/attachment giả.
- [Ngữ cảnh roadmap/node bị mất giữa hai bước] → Giữ scope, roadmapId và nodeId cần thiết trong state điều hướng; xác minh lại quyền và Draft khi Save, không tự chọn đích khác.
- [Đổi form Assignment từ inline sang dialog làm mất dữ liệu hoặc focus] → Giữ state trong dialog khi đang mở, xác nhận trước khi bỏ dữ liệu chưa lưu và kiểm tra mở/đóng bằng bàn phím, quay focus về nút gọi.
- [Request tạo set và thẻ Flashcard lỗi một phần hoặc retry trùng] → Dùng giao dịch backend và request ID idempotent; giữ bản tạm trên trang đến khi xác nhận thành công.
- [Bỏ bộ chọn roadmap và danh sách set làm mất điểm vào AI/legacy] → Roadmap được chọn ở dialog Library hoặc nhận từ editor; giữ route mở asset cụ thể và điểm vào AI theo ngữ cảnh nguồn phù hợp, không xóa API legacy.
- [Tái sử dụng phần trình bày làm lộ input/chức năng lưu ở Open] → Dùng mode chỉ xem rõ ràng, chỉ render nội dung và kiểm tra rằng Open không gửi mutation; Copy tiếp tục tách working copy.
- [Attachment ROADMAP không hiện trong node-only consumer] → Kiểm kê và cập nhật editor, Learning Kit, learner overview, class placement, usage, Published diff/notifications và test xuyên scope.
- [Thay quy tắc mới làm mất Assignment/Flashcard node cũ] → Chỉ chặn thao tác tạo/gắn mới; giữ đọc legacy, attempt/submission và snapshot; không tự chuyển vị trí hoặc xóa ngày cũ.
- [Bỏ Start/End khiến thống kê Assignment hiện có sai] → Thay phép tính dựa trên ngày asset bằng trạng thái có dữ liệu thật hoặc bỏ chỉ số; báo rõ D14 vẫn OPEN.

## Migration Plan

Không tự migration/di chuyển attachment node cũ hoặc xóa Start/End đã lưu. Bổ sung API tạo Flashcard cùng thẻ đầu tiên và API tạo Assignment với attachment ROADMAP; mở rộng API attach/class placement trước khi bật UI mới. Giữ endpoint cũ cho consumer legacy, nhưng áp quy tắc scope mới cho request tạo/gắn mới. Đưa UI roadmap-level và learner view sau API; đọc working copy cục bộ hiện có. Rollback frontend phải vẫn đọc được attachment ROADMAP mới từ backend; nếu cần rollback đầy đủ thì giữ phiên backend có khả năng đọc cả NODE/ROADMAP và không khôi phục quy tắc tạo cũ để tránh phát sinh dữ liệu lệch.
