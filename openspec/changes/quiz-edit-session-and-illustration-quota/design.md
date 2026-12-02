# Design

## Context

Xem `proposal.md` và các delta spec. Frontend hiện tải Quiz và questions qua các API riêng; metadata Settings và xóa câu hỏi có thể ghi tức thời. Quiz content nằm trong `Quiz`/`Question`, còn option hiện không có `imageUrl` trong entity và DTO. `RoadmapAssetUsageService` biết attachment Draft, Published hiện hành và class placement; `RoadmapAssetMutationGuard` hiện chỉ khóa một phần đường sửa.

Storage hiện dùng `FileMetadata.ownerId`, `StoragePeriodUsage` và Payment entitlement `UPLOAD` theo user/kỳ. `FileServiceImpl.upload` chỉ gọi quota path nếu request có `roadmapId`; Illustration từ `QuestionEditor` không truyền trường này. Khi có `roadmapId`, `RoadmapStorageServiceImpl` duy trì thêm attribution/counter roadmap. `maxTotalStorageBytes` là trần cấu hình tùy chọn, mặc định tắt.

## Goals / Non-Goals

**Goals:**

- Một Quiz editor và một phiên chỉnh sửa có thể Save/Cancel toàn bộ nội dung.
- Phát hiện no-op bằng dữ liệu chuẩn hóa, không tạo mutation khi nội dung không đổi.
- Save asset chưa dùng được ghi đầy đủ hoặc rollback toàn bộ; Quiz đã dùng chỉ sinh Quiz mới ở Library.
- Lưu đầy đủ Illustration của câu hỏi và từng option, đồng thời bảo toàn attempt, attachment và file reference.
- Áp quota upload theo user/kỳ cho file mới có hoặc không có roadmap; hỗ trợ reuse reference mà không tính thêm.
- Tuân thủ design system StudyMap, ưu tiên hierarchy gọn, hover có chủ đích, elevation/shadow hợp lý, responsive và theme hiện có.

**Non-Goals:**

- Không thêm Quiz revision/version/history, ETag, concurrency token, optimistic locking hoặc phát hiện xung đột giữa phiên sửa.
- Không thêm Replace Usage, danh sách vị trí đang dùng, hoặc tự thay attachment.
- Không xóa file tự động khi Cancel, thay ảnh, gỡ reference hay Save as New.
- Không thay đổi Credit, entitlement Payment, Draft/Published workflow, điểm hoặc lịch sử học.
- Không migration hoặc thu phí quota ngược cho các file đã upload trước khi luồng mới được triển khai.

## Decisions

### 1. Giữ một route editor, context điều hướng nằm trong URL

Content Library điều hướng thẳng tới `/quizzes/:quizId/questions?returnTo=/content-library`. Các entry point Node/Roadmap/Class truyền đường quay lại tương ứng; editor chỉ chấp nhận URL nội bộ nằm trong allowlist. Refresh giữ nguyên query. Nếu không có `returnTo`, dùng fallback tương thích với hành vi hiện tại. Luồng Quiz mới vẫn dùng `quizId=new` và state tạo Quiz hiện hành.

### 2. Editor giữ baseline và working state cục bộ

Khi tải Quiz, editor giữ bản baseline độc lập với state đang sửa. Chuẩn hóa metadata, danh sách câu hỏi theo thứ tự, đáp án/options và Illustration trước khi so sánh; loại UI status, temp IDs và khác biệt thứ tự key. Nếu nội dung bằng baseline, kết thúc Save mà không gọi API. Xóa câu hỏi, đổi Settings và reorder không gửi mutation trước Save. Cancel khôi phục baseline và dùng `returnTo` để quay lại.

Upload Illustration vẫn tạo file object ngay khi giáo viên chọn ảnh theo component Storage hiện có. URL được giữ trong working state. Cancel, thay ảnh hoặc Save as New không xóa object đã upload; giáo viên vẫn sở hữu file để dùng lại. Save as New chuyển nguyên file reference sang Quiz mới mà không gọi Storage upload thêm lần nữa.

### 3. Một request backend lưu Quiz chưa dùng trong Mongo transaction

Thêm thao tác Save nội dung Quiz tổng hợp trong roadmap-service. Request chứa metadata có thể chỉnh sửa cùng danh sách câu hỏi/option và thứ tự đầy đủ. Service kiểm tra owner/quyền và usage, validate toàn bộ payload, sau đó trong một Mongo transaction áp dụng thêm/sửa/xóa/reorder câu hỏi cùng metadata. Nếu bất cứ bước ghi nào lỗi, transaction rollback và API không trả thành công. Dự án đã có `MongoTransactionManager` và các luồng multi-document `@Transactional`; không thêm kiểu transaction hoặc service mới.

Frontend chỉ cập nhật baseline sau phản hồi thành công. Khi no-op thì không gửi request. Không truyền revision/version hoặc concurrency token. Các API ghi từng phần đang có vẫn giữ tương thích cho consumer cần thiết, nhưng phải cùng chặn Quiz đã dùng; editor dùng thao tác tổng hợp để có ngữ nghĩa atomic.

### 4. Usage check phía server quyết định Save as New

Dùng usage authoritative từ Draft attachment, Published hiện hành và active class placement/override; bổ sung các tham chiếu legacy thực sự còn được hỗ trợ trong dữ liệu/API cũ. Kiểm tra theo ID/type và owner, không suy luận bằng title. Attempt/result không phải attachment đang hoạt động; snapshot lịch sử được giữ nguyên nhưng không tự đổi asset nguồn.

Nếu không có usage, cho phép Save cùng Quiz ID. Nếu có usage, backend từ chối mọi mutation nội dung trực tiếp. Frontend mở lại luồng Create Quiz hiện có, điền toàn bộ working payload và cho sửa tên. Create dùng endpoint tạo Quiz với câu hỏi hiện có và request ID/idempotency; chỉ sau khi API thành công editor điều hướng theo luồng kết quả. Quiz mới được liệt kê trong Library nhưng không đính kèm ở bất kỳ nơi nào.

Áp guard cùng quy tắc cho metadata, visibility, tạo/sửa/xóa/duplicate/reorder câu hỏi và batch Save. Điều này giữ các API cũ không trở thành đường vòng; thay đổi này không tạo usage UI hay tác vụ Replace Usage.

### 5. Thêm Illustration ở Option và giữ authorization theo attempt

Thêm `imageUrl` tùy chọn vào `Option`, các request/response DTO tạo/sửa/trả Option, mapper/preview/library copy và response dùng khi làm/xem lại Quiz. Question editor truyền reference này trong create/update/batch payload; dữ liệu option cũ thiếu trường tiếp tục đọc như `null`, không backfill URL suy đoán.

Teacher owner tiếp tục đọc file qua quyền owner. Với learner/teacher xem attempt, image loader truyền `attemptId` làm context cho request Storage mà không đổi URL reference đã lưu. Storage hỏi roadmap-service qua gRPC mới/được mở rộng để xác thực quyền attempt theo cùng quy tắc attempt hiện hữu và xác nhận snapshot của attempt chứa đúng `fileId`; chỉ khi hợp lệ mới trả bytes. Attempt snapshot là nguồn cho cả lượt đang làm và lịch sử, do đó ảnh vẫn hiển thị khi asset hiện hành đã đổi hoặc bị gỡ khỏi placement.

Storage kiểm tra tham chiếu Quiz/option/attempt trước thao tác xóa file, ngoài các kiểm tra roadmap/file evidence hiện có. File còn được asset hoặc snapshot tham chiếu bị từ chối xóa; editor chỉ bỏ/sửa URL local và không gọi delete API. Cách này không cần gán file Content Library vào một roadmap giả. Hợp đồng này cần bao gồm cả image reference mới của option và `imageUrl` cấp question.

### 6. Mở quota UPLOAD hiện có cho file không có roadmap

Tách phần entitlement upload cấp user/kỳ khỏi phần attribution Roadmap trong Storage Service. Mỗi upload file object gọi cùng Payment `UPLOAD` reservation/commit/release và cập nhật usage owner/kỳ hiện có; `roadmapId` chỉ điều khiển kiểm tra quyền/ghi attribution roadmap, không quyết định có quota upload hay không. Khi upload lỗi, bù trừ reservation và xóa object tạo dở theo rollback path hiện tại. Không gọi Credit APIs.

Quota tiêu một lần tại lúc tạo object. `FileMetadata` là một hàng cho object và có owner; nhiều Quiz/option hoặc roadmap dùng cùng `fileId` không tạo thêm upload usage. Nếu `maxTotalStorageBytes` được bật, kiểm tra dung lượng file vật lý theo các `FileMetadata` của owner để tính cả file không có roadmap và không đếm lại object chỉ vì có nhiều reference; cờ này hiện mặc định tắt. Bỏ/thay Quiz reference không gọi delete file và không hoàn `periodUploadedBytes` theo chính sách đã chốt.

### 7. Dùng đúng design system hiện hành

Dùng shared components khi phù hợp, semantic light/dark variables trong `src/index.css`, DM Sans cho UI và Instrument Serif theo vai trò display hiện có. Dùng bề mặt trung tính, shadow/elevation tiết chế; hover làm rõ vùng tương tác, focus-visible và keyboard hoạt động độc lập với hover. Dialog có giới hạn chiều cao/scroll, trạng thái loading/saving/error/empty rõ ràng và bố cục responsive. Không thêm palette/font/framework hoặc restyle rộng ngoài editor và các Dialog liên quan.

### Các lựa chọn đã cân nhắc

- Giữ nhiều API Save từ frontend: loại vì lỗi một request giữa chuỗi có thể để Quiz lưu một phần.
- Luôn tạo bản copy: loại vì Quiz chưa dùng cần giữ ID và cập nhật trực tiếp theo yêu cầu.
- Sửa Quiz đã dùng tại chỗ hoặc tự replace attachment: loại vì làm đổi nội dung các nơi sử dụng và trái yêu cầu giữ nguồn/attachment.
- Gắn illustration vào một roadmap giả để gọi quota path hiện tại: loại vì file Content Library không có một roadmap sở hữu duy nhất; quota entitlement thuộc user.
- Tính quota theo số lần Quiz tham chiếu file: loại vì quota upload là byte object mới, còn file reference được dùng lại.

## Risks / Trade-offs

- **Tham chiếu legacy nằm ngoài attachment API hiện tại** → kiểm kê model/query/consumer hiện hữu trong roadmap-service trước khi đổi guard; giữ đọc legacy theo identity đã lưu, không suy luận dữ liệu còn thiếu.
- **Mongo transaction không hoạt động trên môi trường chưa cấu hình replica set** → xác nhận môi trường test/deploy theo cấu hình hiện có; không hạ yêu cầu atomicity thành chuỗi save không transaction.
- **Option illustration không có trong dữ liệu cũ** → trường mới optional; dữ liệu cũ trả null và render bình thường.
- **Ảnh Quiz/attempt bị Storage từ chối hoặc lộ qua file URL trực tiếp** → xác thực attempt ID ở backend, kiểm tra file reference trong snapshot và test learner sở hữu attempt, teacher có quyền, learner khác và ID/URL không hợp lệ; không cấp quyền chỉ dựa trên `fileId`.
- **Xóa file phá Quiz hoặc lịch sử** → kiểm tra tham chiếu Quiz/option/attempt trước delete; không gọi xóa từ Cancel, thay ảnh hoặc Save as New.
- **Upload trước khi Save làm file vẫn tồn tại khi Cancel/lỗi Save** → giữ file trong My Files theo quyết định; không xóa file có thể được share. Quota phản ánh object đã upload và không hoàn kỳ khi Cancel.
- **Upload không roadmap chưa xuất hiện trong attribution từng roadmap** → vẫn tính đúng quota user/kỳ qua Storage/Payment; chỉ tạo attribution roadmap khi request thật có roadmapId.
- **Nội dung Quiz lớn hoặc lưu thất bại** → giữ nguyên working state, hiển thị lỗi và chỉ reset dirty/baseline khi backend xác nhận đầy đủ.

## Migration Plan

Không cần migration Quiz hoặc thay đổi ID. `Option.imageUrl` là field optional; dữ liệu hiện có đọc tiếp được. Các file Illustration đang có giữ nguyên metadata, owner và reference; không xóa, không tạo lại file và không thu quota ngược. Bắt đầu áp entitlement cho các upload object phát sinh sau khi rollout; API Payment và loại quota không đổi. Rollback frontend có thể quay về editor cũ; backend giữ tương thích response option thiếu `imageUrl` và các API ghi cũ, nhưng các API đó vẫn phải chặn mutation Quiz đã dùng.

### 8. Follow-up: quyền ảnh theo learning context và kết quả

Với attempt có allocation, Roadmap Service xác minh learner bằng `attempt.allocationId`, `attempt.roadmapId` và `attempt.roadmapVersionId`. Quiz class-only được tạo với `quiz.roadmapId = null`, nên không dùng trường này làm căn cứ từ chối. Trước khi cho phép, vẫn yêu cầu attempt thuộc caller, `attempt.assetId` khớp Quiz trong attempt, allocation/version lịch sử hợp lệ và file nằm trong question/option snapshot. Không thay đổi quyền của personal, shared, public hoặc quiz gắn roadmap.

Kết quả chỉ trả ảnh sau khi attempt đã submit. Mapper lấy question image, ảnh option đã chọn và ảnh option đúng từ question/option trong attempt answer snapshot. Frontend dùng `useAuthenticatedImage` với `attemptId` kết quả để tải từng file; endpoint Storage tiếp tục xác minh file thuộc snapshot. Response của attempt chưa submit không nhận thêm ảnh hoặc đáp án đúng.

Các gRPC client tiếp tục dùng channel/stub và deadline hiện tại. RPC chờ channel ready trong chính deadline đó; không thêm retry loop, channel manager hay dependency Compose tạo vòng. Nếu Storage không xác minh được quyền do Roadmap RPC lỗi, Storage trả service unavailable; khi Roadmap trả lời xác minh nhưng từ chối thì Storage trả forbidden. Cả hai trường hợp đều không trả bytes. Không thay resolver khi probe RPC thật xác nhận hai service đang trả lời và chưa có bằng chứng resolver là nguyên nhân.
