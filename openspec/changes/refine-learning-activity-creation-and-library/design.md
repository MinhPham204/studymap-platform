# Design

## Context

Xem `proposal.md` và `specs/reusable-learning-content/spec.md`. Hiện `ViewRoadmapPage.tsx` tạo menu cấp roadmap cho owner, người có quyền Edit và người chỉ View; các menu này chứa lối Quiz cũ. `NodeActivityEditor.tsx` hiển thị một danh sách attachment hỗn hợp, ba nút tạo nằm cuối panel, và luôn hiển thị `Add to library`. `CreateQuizModal.tsx` dùng ở node và trang roadmap, chứa Start/End. `ContentLibraryGroup.tsx` tạo Quiz bằng form gọn không có ngày, nhưng `QuizQuestionsPage.tsx` vẫn có Start/End ở phần settings. `ContentLibraryPage.tsx` chỉ nhận `totalElements` của tab đang mount; giá trị khởi tạo của các tab còn lại là 0.

Main spec `reusable-learning-content` vẫn mô tả tự liệt kê asset tạo tại node, trong khi change `node-quiz-placement-and-library-opt-in` đã chuyển sang opt-in. Khi apply, lấy trạng thái `listed` và hợp đồng sau change đó làm nguồn sự thật; không quay lại tự liệt kê. `docs/codex/README.md` và `docs/TEAM_PLANS.md` không hiện diện ở checkout này; A/A4, F04–F05 và Phase 2 được xác định từ `AGENTS.md`, `openspec/config.yaml` và `docs/implementation-plan/PHASE-02-CONTENT-CLASSROOM.md`.

## Goals / Non-Goals

**Goals:**

- Một nơi biên soạn Quiz theo node, ba tab activity dễ quét, và trạng thái thư viện chính xác.
- Tổng số asset theo loại luôn phản ánh thư viện đã lưu, kể cả khi chưa mở từng tab.
- Không trộn lịch lớp vào form tạo/biên tập Quiz asset mới.

**Non-Goals:**

- Không đổi quyền, cơ chế Publish, cấu trúc attachment, copy-on-edit, kết quả Quiz hoặc allocation.
- Không quyết định deadline lớp D14, không di trú/xóa Start/End cũ và không thay hành vi người học hiện có.
- Không yêu cầu browser/screenshot test hay B/C review cho change này theo quyết định của chủ dự án.

## Decisions

### 1. Thu gọn menu cấp roadmap; giữ luồng Quiz ở node

Gỡ các menu item `Create Quiz`/`View Quizzes` của giáo viên khỏi `ViewRoadmapPage.tsx`, cùng state/modal/hàm chỉ phục vụ hai item nếu không còn consumer. Không chạm `QuizListModal` hoặc đường người học xem Quiz tại node. Nếu teacher cần xem Quiz đã gắn, tab Quiz của `NodeActivityEditor` có đường xem asset theo quyền hiện có; tránh tạo một danh sách cấp roadmap thứ hai. Phương án giữ menu nhưng dẫn vào node bị loại vì vẫn tạo hai điểm bắt đầu cho cùng thao tác.

### 2. Ba tab trong Node Workspace

Dùng một active tab kiểu `QUIZ | ASSIGNMENT | FLASHCARD`, tablist có nhãn/số lượng của attachment theo loại. Nội dung của tab gồm danh sách đã gắn, tìm và chọn asset đã lưu, thao tác tạo của đúng loại. Chỉ đổi presentation state khi chuyển tab; attachment Draft vẫn lấy từ `RoadmapService.getRoadmapDraft`. Tìm kiếm/phân trang có state theo loại hoặc reset rõ ràng khi đổi loại để không gắn asset sai loại. Tab đủ keyboard/focus; card có hover tinh tế, focus rõ và motion-reduce. Phương án ba section dài bị loại theo lựa chọn của người dùng.

### 3. Trạng thái `listed` của attachment

`draft.attachments` không mang đủ thông tin hiển thị thư viện; trang hiện tra `assets` của tab/trang hiện tại nên có thể thiếu cả title. Cần lấy metadata theo `assetType` + `assetId` từ hợp đồng hiện có, hoặc bổ sung lookup/batch endpoint nếu kiểm tra backend cho thấy không có đường lấy chính xác. Không suy `listed=false` chỉ vì asset vắng trong trang tìm kiếm. Sau `setListed` thành công, cập nhật cache/metadata liên quan hoặc tải lại; khi lỗi giữ trạng thái trước. Kiểm tra quyền ở server tiếp tục là nguồn quyết định. Tránh gọi `setListed` cho asset đã listed.

### 4. Một form Quiz biên soạn dùng chung

Tách phần nhập Quiz của `CreateQuizModal` để tái sử dụng tại node và Content Library, gồm title, description, duration, max attempts và validation tương ứng; mỗi context giữ bước lưu/gắn riêng. Bỏ Start/End khỏi form tạo và khỏi settings của `QuizQuestionsPage` khi biên soạn Quiz asset. Khi cập nhật settings của Quiz legacy, payload phải giữ nguyên giá trị ngày đã có; không gửi `undefined` làm xóa dữ liệu. Nội dung Quiz mới không nhận ngày mặc định. Nếu backend có ràng buộc ngày hoặc cập nhật kiểu replace, điều chỉnh tối thiểu DTO/service để bảo toàn ngày; không đổi dữ liệu cũ. Lịch giao lớp sẽ được thiết kế theo D14 sau này. Phương án chỉ ẩn hai input trong modal bị loại vì trang biên tập câu hỏi vẫn hỏi ngày và hai form tiếp tục lệch nhau.

### 5. Chỉ persist Quiz cùng lần lưu câu hỏi đầu tiên

Node editor và Content Library điều hướng tới route khởi tạo mới với navigation state chứa metadata Quiz và ngữ cảnh đích (NODE gồm roadmapId/nodeId; LIBRARY không có đích). Chưa gọi API tạo Quiz khi rời form metadata. Trang câu hỏi giữ dữ liệu tạm trên client, yêu cầu ít nhất một câu hỏi hợp lệ và chỉ khi bấm Save gửi toàn bộ câu hỏi mới cùng metadata. Nếu rời khi còn thay đổi chưa lưu, chặn điều hướng nội bộ bằng cảnh báo; beforeunload dùng prompt mặc định của trình duyệt. Đóng tab/trình duyệt có thể làm mất dữ liệu tạm, nhưng không thể tạo asset server-side.

Thêm thao tác server riêng cho lần tạo đầu: cho node, mở rộng create-and-attach Draft request bằng danh sách câu hỏi và gọi QuestionService.batchCreateQuestions sau khi tạo Quiz, trước attachment; các bước nằm trong Mongo transaction manager hiện có. Cho thư viện, thêm create-library-Quiz-with-questions endpoint/service trong một giao dịch, đánh dấu listed và lưu các câu hỏi cùng nhau. Các lần Save tiếp theo dùng API câu hỏi hiện có. Giữ request id ổn định khi retry request node để idempotency hiện có replay cùng kết quả; endpoint thư viện nhận request id và dùng reservation/record idempotent tương đương để timeout/retry không tạo bản sao.

Kiểm tra validity toàn bộ câu hỏi trong lần Save đầu trước khi gọi create endpoint; tối thiểu một câu hỏi hợp lệ là bắt buộc và nếu batch có câu chưa hợp lệ thì không persist batch. Không tự lưu phần câu hợp lệ khi các câu khác trong cùng thao tác Save chưa hợp lệ.

### 6. Tổng số Content Library riêng với danh sách lọc

Trong `ContentLibraryPage`, tải `ContentLibraryService.list(kind, "", 0, 1)` cho cả ba loại khi mở trang và sau mutation thành công; dùng `totalElements` của API hiện có làm tổng. Danh sách của `ContentLibraryGroup` giữ query/phân trang riêng và không cập nhật badge tổng. Mỗi loại có trạng thái loading/error/success; lỗi hiển thị ký hiệu/trợ giúp tải lại thay vì `0`. Nếu API hiện có không trả `totalElements` đúng cho asset `listed` trong phạm vi user, sửa hợp đồng backend tối thiểu và kiểm tra quyền; không tạo count từ dữ liệu một trang. Cân nhắc race giữa các lần refresh bằng request generation hoặc hủy cập nhật cũ. Phương án mount ẩn cả ba group bị loại vì tải danh sách thừa và trộn state tìm kiếm với tổng.

### 7. Giao diện và báo cáo

Tuân thủ token và component của project (`primary`, `ink`, border, radius, typography), thứ bậc tab → danh sách → thao tác, khoảng trắng hợp lý, trạng thái empty/loading/error rõ. Hover có mục đích trên tab, card và action, đi cùng focus-visible, disabled và responsive. Sau triển khai, tạo file báo cáo trong repo tài liệu phù hợp, nêu phạm vi, file/repo, quyết định, kiểm tra PASS/FAIL/NOT RUN và việc còn lại. Không coi screenshot/browser test là gate; unit/integration/build/typecheck phù hợp vẫn là gate của owner A.

## Risks / Trade-offs

- [Asset không nằm trong trang tìm kiếm hiện tại] → lookup metadata theo ID, không suy tình trạng thư viện từ list đang hiển thị.
- [Ba request đếm và refresh đua nhau] → trạng thái từng loại độc lập, bỏ kết quả cũ; chỉ refresh sau mutation thành công.
- [Quiz legacy có Start/End] → giữ nguyên ở backend khi sửa trường khác, không migration; kiểm tra regression cho Quiz cũ.
- [Thoát khi đang tạo Quiz] → chỉ dữ liệu client-side bị mất; không API tạo nào chạy trước Save đầu. Dùng cảnh báo điều hướng và beforeunload mặc định.
- [Timeout khi tạo lần đầu] → request idempotency node/thư viện để retry trả lại Quiz đã tạo, không sinh asset trùng.
- [Các change UI khác cùng sửa file] → đối chiếu trước apply, giữ thay đổi đã có, chỉ sửa vùng thuộc change này.

## Migration Plan

Không có migration dữ liệu. Triển khai UI và kiểm tra hợp đồng API hiện có trước; chỉ sửa backend khi xác nhận thiếu metadata/count hoặc cập nhật Quiz làm mất ngày cũ. Rollback bằng hoàn nguyên code của change trong repo sở hữu file, không đổi dữ liệu asset/attachment. Đối chiếu trên môi trường thử với asset listed/unlisted và Quiz legacy có ngày.
