# Design

## Context

Xem `proposal.md` và delta `specs/reusable-learning-content/spec.md`. `roadmap-service` hiện giữ Quiz/Assignment/Flashcard, Draft attachments và class placements; frontend dùng `ContentEdit`, `ContentLibraryPage`, `ClassActivityPlacementPanel` và `ViewRoadmapPage`. `RoadmapActivityCreationService.createAndAttach` đã có giao dịch Mongo cho tạo asset + gắn Draft; `ClassActivityPlacementPanel` hiện tạo asset rồi gắn qua hai request. `Quiz.visible` và `Quiz.startDate/endDate` là dữ liệu legacy của asset; chúng không diễn đạt “có trong thư viện” hay lịch riêng của mỗi allocation.

Main spec `reusable-learning-content` và delta A4 cũ đang yêu cầu tự đưa asset tạo tại node vào thư viện, đồng thời cho activity cấp roadmap. Quyết định mới sửa các hành vi đó cho cả ba loại. `ClassActivityPlacementService` hiện từ chối Flashcard; luồng nộp Assignment hiện có `TEXT_SUBMISSION` và `FILE_UPLOAD` nhưng cần xác thực file phía server, nhất là mã nguồn/gói project. A4 vẫn giữ copy-on-edit, snapshot evidence, current Published và notification. Khi apply đối chiếu contract và DTO/API thực tế với F04/F05 trong business requirements.

## Goals / Non-Goals

**Goals:** Mỗi Quiz/Assignment/Flashcard mới được gắn có node đích rõ ở Draft hoặc một allocation; giáo viên có picker tìm asset dùng lại và quyết định riêng về việc đưa asset mới vào thư viện. Assignment nhận văn bản hoặc file được cấp quyền; editor, trang lớp và Content Library giữ cùng identity asset.

**Non-Goals:** Triển khai gate/mở khóa node, công thức tiến độ và ngưỡng đạt (do C làm ở C3), deadline/khóa sau hạn (D14), AI sinh/chấm bài, chạy file được nộp, chuyển đổi evidence cũ hoặc tự động di chuyển activity cấp roadmap cũ.

## Decisions

1. **Tách asset, catalog và placement.** Asset vẫn là Quiz/Assignment/Flashcard do giáo viên sở hữu. Thêm thuộc tính catalog độc lập, ví dụ `libraryListed`, cho ba loại; `null` ở record cũ được đọc như `true` để thư viện hiện tại không mất dữ liệu. Asset tạo trực tiếp ở Content Library bắt đầu `true`; asset tạo tại editor/lớp bắt đầu `false`. Sau khi tạo và gắn thành công, UI hỏi lưu vào thư viện; chọn Có gọi API owner-only để đổi `libraryListed=true`, chọn Không hoặc đóng giữ `false`. Nơi gắn luôn đọc asset theo ID dù catalog flag là false. Có hành động “Đưa vào/Bỏ khỏi thư viện” từ nơi gắn và thư viện, không xóa asset/evidence. Không dùng `Quiz.visible` làm catalog flag vì nó liên quan đường đọc học sinh cũ. Phương án tạo một bản sao asset khi “lưu thư viện” bị loại vì sẽ sinh ID thừa và làm sai copy-on-edit.

2. **Node là đích bắt buộc cho cả ba loại mới.** `RoadmapDraftService.attachActivity` và `RoadmapActivityCreationService.createAndAttach` chỉ chấp nhận `scope=NODE` với node thuộc Draft đã ghi cho Quiz/Assignment/Flashcard; class placement API chỉ chấp nhận node thuộc Published hiện hành và allocation giáo viên quản lý, kể cả Flashcard. Khi node mới còn chờ checkpoint, UI đợi trạng thái lưu hoặc báo “lưu node trước”. Attachment/placement trả về logical activity ID, asset ID, asset type, node ID và phạm vi. Chỉ chặn tạo/gắn mới; record cấp roadmap cũ vẫn đọc theo identity còn lưu. Không tự chuyển vào node đầu tiên vì có thể làm lệch evidence.

3. **Các nơi tạo có cùng bước chọn asset.** Editor `ContentEdit` của topic node có mục “Activities” với Quiz, Assignment, Flashcard tách khỏi “Learning Resources”: danh sách đã gắn, tìm từ thư viện, tạo thủ công, trạng thái Draft/Published và hành động mở. `ViewRoadmapPage` dẫn giáo viên tới editor và chọn node trước khi tạo; không gọi create chỉ với `roadmapId` như thao tác gắn mới. `ClassActivityPlacementPanel` bắt đầu từ allocation, yêu cầu Published node, tìm/chọn hoặc tạo cả ba loại riêng lớp, xem preview phạm vi rồi xác nhận. `POST /api/v1/content-library/assets` tạo asset đã liệt kê nhưng chưa gắn; Content Library sau đó chọn đích Draft node hoặc class allocation + Published node để gắn asset đó.

4. **Tìm kiếm phải chạy phía server và có phân trang.** Dùng API danh sách asset theo owner, loại, từ khóa và trang; chỉ trả cataloged asset cho picker, kèm số kết quả/trang. Không nạp 100 mục đầu rồi tìm trên client. API gắn kiểm tra lại owner, quyền editor/class và node lúc ghi. Asset không có catalog flag vì là record cũ được phép hiện như `true`. Search không trả câu hỏi/đáp án trong list; chi tiết chỉ đọc qua API quyền tương ứng.

5. **Tạo và gắn không được báo thành công nửa chừng.** Luồng Draft tái dùng transaction Mongo hiện có, truyền `libraryListed=false`; bước opt-in catalog diễn ra sau attachment commit. Luồng lớp cần thao tác server tạo asset và placement trong transaction hoặc request idempotent có bù trừ cho cả ba loại; UI không bật `Quiz.visible=true` toàn cục chỉ để lớp thấy bài. Nếu tạo asset thành công nhưng placement thất bại, trả lỗi và có retry/dọn asset mồ côi. Notification chỉ phát sau placement commit. Cùng request ID không sinh nhiều asset/placement. Learner đọc theo Published attachment hoặc placement của allocation, không suy từ `roadmapId` trên asset.

6. **Bài nộp Assignment.** Giữ hai kiểu `TEXT_SUBMISSION` và `FILE_UPLOAD`. File DOCX/XLSX, mã nguồn và gói project được nhận theo allowlist extension/MIME, giới hạn dung lượng và kiểm tra quyền ở server/storage; lưu file ID/metadata vào submission snapshot, chỉ người có quyền đọc/tải. Không thực thi file hoặc AI chấm. Chọn định dạng dựa trên assignment; không ép mọi bài thành ô gõ văn bản.

7. **Hợp đồng C3, chưa triển khai.** Tách khả năng đi tiếp (`advanceAllowed`) khỏi độ đầy đủ tiến độ (`progressCompleteness`). Quiz có thể được giáo viên chọn làm gate khi đạt ngưỡng; Assignment không làm gate. Quiz chưa hoàn thành hoặc Assignment chưa nộp giữ tiến độ node và roadmap dưới mức đầy đủ; Flashcard không tác động. Đây là quyết định nghiệp vụ để C triển khai ở C3, không thêm toggle gate giả hay cập nhật phần trăm trong change này. C chịu trách nhiệm chốt ngưỡng và công thức tổng hợp; trạng thái chờ chấm và nhiều Quiz trên một node được làm rõ ở C3 cùng hợp đồng assessment của B khi cần. Form Quiz mới không đặt lịch mặc định; D14 xử lý deadline sau.

8. **Chất lượng giao diện và bằng chứng bàn giao.** Giao diện editor, class panel và Content Library phải bám rule đã soạn và ngôn ngữ thiết kế hiện có của dự án; ưu tiên bố cục cân đối, phân cấp rõ, typography dễ đọc, trạng thái empty/loading/error hợp lý, responsive, focus-visible và hover có chủ đích để người dùng thấy dễ chịu và hiểu thao tác. Sau khi hoàn thành task phải tạo file báo cáo thực tế về thay đổi, kiểm tra và giới hạn. Chủ dự án miễn B/C review và miễn test giao diện bằng điều khiển màn hình cho change này; không lấy các mục đó làm gate, nhưng vẫn cần xác minh chức năng/API và build phù hợp.

## Risks / Trade-offs

- **Catalog flag khác learner visibility** → Kiểm tra riêng API tìm cho giáo viên và API học sinh; asset chưa vào thư viện vẫn phải đọc được ở nơi gắn đúng quyền.
- **Các lối tạo/đính kèm đang dùng chung code legacy** → Đối chiếu từng entry point cho cả ba loại; UI không báo đã gắn khi chỉ tạo asset có `roadmapId`.
- **Class create hiện là hai request, bật `Quiz.visible`, và chặn Flashcard** → Tạo/gắn atomically hoặc có idempotency/bù trừ, bỏ toggle visibility toàn cục, kiểm tra hai lớp không lộ bài riêng và Flashcard có đường đọc đúng quyền.
- **File Assignment có thể là tài liệu hoặc mã nguồn** → Xác thực server-side và quyền tải; không tin MIME/client validation, không thực thi nội dung.
- **Main spec/A4 delta mô tả quy tắc cũ** → Khi áp dụng, cập nhật business/API/manual và đối chiếu thứ tự sync/archive của các change; không archive một mô tả cũ như hành vi hiện hành.
- **Asset legacy không có `libraryListed`** → Đọc mặc định `true`, kiểm thử list/picker/toggle và rehearsal trên database thử. Rollback code vẫn đọc record cũ; không sửa dữ liệu thật chỉ để làm change.
- **Quiz mới đang soạn chưa có đủ câu hỏi** → Giao diện hiển thị trạng thái soạn và đường quay lại; kiểm tra validation trước Publish mà không chọn ngưỡng đạt.

## Migration Plan

1. Triển khai cách đọc catalog flag tương thích và API owner-only trước; trên môi trường thử kiểm tra asset cũ vẫn hiện, asset mới chưa opt-in không hiện trong picker nhưng vẫn mở được từ attachment.
2. Chuyển editor, class panel, Content Library và entry point ViewRoadmapPage sang API mới/đã siết; kiểm tra hai lớp cùng roadmap, Draft chưa Publish, Published sau Publish, retry/lỗi giữa tạo và gắn.
3. Ghi rõ activity cấp roadmap cũ là legacy/unplaced và cho giáo viên chọn node nếu muốn dùng lại; không tự di chuyển hoặc viết lại attempt/submission.
4. Nếu cần rollback UI/API, giữ khả năng đọc field mới và record cũ; không xóa asset/catalog flag hay thay evidence. Không chạy migration trên DB đang dùng thật trong bước apply thông thường.
