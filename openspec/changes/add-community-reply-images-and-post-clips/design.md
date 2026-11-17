# Design

## Context

Xem proposal.md. Hiện trạng ảnh hưởng tới cách làm (khảo sát mã ngày 16/11/2026):

- `CommunityHtmlSanitizer` có hai chính sách: bài (`POLICY`, có `img`, tối đa 5 ảnh, chỉ nguồn `/storage/file/<24 hex>/access`) và trả lời (`REPLY_POLICY`, không `img`). Frontend có `sanitizeCommunityReplyHtml` tương ứng, `ReplyEditor` (TipTap gọn) và `CommunityImages` (hàng đợi upload ảnh của bài, giới hạn 5).
- Upload đi qua `POST /file/upload` của storage (multipart, tối đa 1024MB, không bắt buộc `roadmapId`). Storage tự đọc thời lượng MP4 (`Mp4DurationReader`) và trả `size`, `content_type`, `owner_id`, `video_duration_millis` qua gRPC `FileLookupService.GetFileInfo`; `roadmap-service` đã có `IStorageGrpcClient`.
- `FileController.authorizeFile` (từ commit `9f97d74`, 04/11): chủ file được mở; ngoài ra chỉ khi một roadmap tham chiếu file cho phép (`CanAccessRoadmapFile`). File Community không có `roadmapId` nên người khác bị 403. Container storage đang chạy build 30/10 nên chưa áp dụng; thử ngày 16/11 khách mở ảnh của một bài vẫn được 200, và yêu cầu có `Range` được 206.
- Hai backend: `LocalStorageBackend.load` trả `UrlResource` (Spring tự xử lý `Range`; đã thử `GET` có `Range` ra `206`), `MinioStorageBackend.load` trả `InputStreamResource` của cả object (theo hiểu biết về Spring MVC, loại này không được xử lý `Range` nên rất có thể trả 200 cả file; cần kiểm bằng thực nghiệm). Stack local đang chạy `APP_STORAGE_BACKEND=local`, mặc định trong `application.yaml` là `minio`; MinIO là đích lâu dài.
- Upload không gắn roadmap đang được dùng bởi bài nộp assignment (`useSubmission`), ảnh đại diện (`Profile`), ảnh câu hỏi (`QuestionEditor`) và ảnh Community; frontend không có trần riêng cho các luồng đầu, nên một trần chung ở storage sẽ đổi hành vi của chúng.

## Goals / Non-Goals

**Goals:** ảnh/clip hiển thị đúng với người được xem nội dung và bị chặn với người khác; giới hạn clip kiểm ở server; dữ liệu cũ đọc được không migration; bản sửa chờ duyệt giữ nguyên clip đang hiển thị.

**Non-Goals:** hạn mức dung lượng theo người dùng, trần chung cho mọi upload không gắn roadmap, dọn file mồ côi, chuyển mã video, kiểm tra nội dung byte thực của file ngoài phần storage đã làm.

## Decisions

### D1. Quyền file Community do roadmap-service quyết định qua RPC mới
Thêm `CanAccessCommunityFile(file_id, user_id) → {allowed, verified}` vào `roadmap_lookup.proto` (cả hai repo). Storage gọi RPC này khi file không có tham chiếu roadmap và người yêu cầu không phải chủ file; lỗi gọi hoặc `verified=false` → từ chối. Roadmap-service trả `allowed=true` khi có bài/trả lời tham chiếu file mà người yêu cầu được xem theo cùng quy tắc với API đọc (D0/D9 của `add-community-post-interactions`): đã duyệt, chưa xóa, chưa ẩn; hoặc người yêu cầu là tác giả. Bản sửa chờ duyệt chỉ cho tác giả (và chủ file).
- Thay thế đã cân nhắc: gắn file Community vào một "roadmap giả" (sai mô hình dữ liệu của A); cho mọi file không gắn roadmap công khai (lộ file riêng của người dùng khác như bài nộp).

### D2. Tra cứu tham chiếu bằng trường `media_file_ids`
`CommunityPost` và `CommunityReply` thêm `media_file_ids` (mảng file id trích từ ảnh trong HTML và clip), ghi lại mỗi lần tạo/sửa/duyệt bản sửa; `pending_revision` có `media_file_ids` riêng. Index `media_file_ids` trên hai collection. Dữ liệu cũ thiếu trường: RPC tìm thêm bằng biểu thức chính quy `/storage/file/<id>/access` trên `body` của bài và trả lời chưa xóa (không migration). Đây chỉ là đường dự phòng cho bài cũ; số bài hiện ít.
- Thay thế: chỉ dùng regex (quét toàn bộ mỗi lần mở ảnh); backfill dữ liệu (là migration, cần chạy trên DB thật).

### D3. Clip là trường riêng, kiểm qua `GetFileInfo`
`CommunityPost.video = {file_id, content_type, size, duration_millis}` (tùy chọn). `PostRequest.videoFileId`: không gửi → giữ nguyên; chuỗi rỗng → gỡ; file id → đặt. Khi đặt, roadmap-service gọi `GetFileInfo` và yêu cầu: `found`, `owner_id` = tác giả, `content_type` = `video/mp4`, `0 < size ≤ 52 428 800`, `0 < video_duration_millis ≤ 60 000`. Lỗi gRPC → từ chối (không lưu tham chiếu chưa kiểm). Mã lỗi mới `COMMUNITY_VIDEO_INVALID` (400) kèm lý do (`TOO_LARGE`, `TOO_LONG`, `UNSUPPORTED_TYPE`, `NOT_OWNER`, `NOT_FOUND`, `UNREADABLE`).
- Chỉ MP4: storage chỉ đọc được thời lượng MP4 nên không kiểm được WebM ở server; Safari cũng phát MP4 ổn định hơn. Người dùng chọn "MP4/WebM" trong câu hỏi lựa chọn; thu hẹp này cần xác nhận khi review.
- Thay thế: nhúng `<video>` vào HTML bài (bộ lọc phức tạp hơn, khó giới hạn số clip và khó kiểm ở server).

### D4. Bản sửa chờ duyệt có clip
`pending_revision` lưu trạng thái clip đề xuất đầy đủ (`video` hoặc null) và `video_changed`. Duyệt bản sửa ghi clip đề xuất; từ chối giữ clip cũ. `SubmissionView` của admin thêm `video` (đề xuất) và `current.video`.

### D5. Ảnh trong trả lời
`REPLY_POLICY` thêm `img` (`src`, `alt`) với cùng kiểm tra nguồn của bài, tối đa 3 ảnh; frontend `sanitizeCommunityReplyHtml` cho phép `img` hợp lệ và `communityDisplayHtml` cho trả lời đổi đường dẫn tương đối sang gateway như bài. `ReplyEditor` thêm extension Image và tái sử dụng `CommunityImages` với tham số giới hạn (5 cho bài, 3 cho trả lời) thay vì sao chép.

### D6. Phát clip
Trang chi tiết dùng `<video controls preload="metadata" playsinline>` với nguồn `.../storage/file/<id>/access`. Lỗi tải → "Video unavailable". Composer đọc thời lượng bằng thẻ `<video>` tạm trước khi upload để báo lỗi sớm; server vẫn là nơi quyết định. Upload clip dùng `storageService.upload` hiện có (không gửi `roadmapId`) với thanh tiến trình từ axios.

### D7. Tải theo đoạn (`Range`) và `nosniff` ở storage
`FileController.access` và `download` trả `206 Partial Content` với `Content-Range` và `Accept-Ranges: bytes` khi có `Range` hợp lệ, `416` khi vượt quá kích thước, ở cả hai backend; không có `Range` thì 200 như cũ và vẫn qua `authorizeFile` trước. `LocalStorageBackend` (UrlResource) đã được Spring xử lý; với `MinioStorageBackend` thêm đường đọc theo đoạn (`GetObjectArgs` có `offset`/`length`, kích thước lấy từ `FileMetadata.size`) thay vì luôn trả cả object. Thêm `X-Content-Type-Options: nosniff` cho `access`. Kiểm bằng thực nghiệm trước khi sửa (xác nhận MinIO hiện trả 200) và sau khi sửa (206) trên MinIO tạm.
- Thay thế đã cân nhắc: để A xử lý riêng (clip trên MinIO không tua được trong lúc chờ); chuyển phục vụ file sang presigned URL của MinIO (đổi mô hình quyền, ngoài phạm vi).

### D8. Upload có mục đích Community (trần riêng ở storage)
`POST /file/upload` nhận thêm tham số tùy chọn `purpose` (chỉ `COMMUNITY` được định nghĩa; giá trị khác → 400). Khi `purpose=COMMUNITY`: không được kèm `roadmapId`; `content_type` thuộc `image/png`, `image/jpeg`, `image/webp` (dung lượng ≤ 5MB) hoặc `video/mp4` (≤ 50MB); vi phạm → mã lỗi mới `FILE_PURPOSE_REJECTED` (400, lý do `TYPE` hoặc `TOO_LARGE`). Dung lượng kiểm theo `MultipartFile.getSize()` thực nhận, không tin header của client. Thiếu `purpose` thì hành vi cũ không đổi. Frontend: `storageService.upload` thêm tham số `purpose`, các luồng upload của Community (ảnh bài, ảnh trả lời, clip) gửi `COMMUNITY`; các luồng khác không gửi.
- Quyết định khác phương án đề xuất ban đầu: đề xuất đầu là trần ~50MB cho mọi upload không gắn roadmap; bỏ vì đổi hành vi bài nộp, ảnh đại diện và ảnh câu hỏi (A/C). Người dùng chọn phạm vi chỉ Community ngày 17/11/2026.
- Giới hạn: client cố ý bỏ `purpose` vẫn upload tới 1024MB như hiện nay; trần này chặn nhầm lẫn và lạm dụng thông thường, không phải biện pháp bảo mật.

### D9. Quản trị viên xem media đang chờ duyệt, và phát clip cần token (bổ sung khi làm nhóm 3, 17/11/2026)
Hàng chờ phải cho admin xem clip đề xuất và clip đang hiển thị, nhưng admin không phải tác giả. `CanAccessCommunityFileRequest` thêm `moderator` (bool, mặc định false); storage chỉ đặt true khi JWT có `ROLE_ADMIN`, và khi đó `CommunityFileAccess` cho mở media của mọi bài/trả lời chưa xóa (kể cả chờ duyệt, bản sửa chờ duyệt, bị ẩn). Phần tử `<video>`/`<img>` không gửi được header `Authorization`, nên nội dung chỉ tác giả hoặc admin được xem phải tải bằng token: player của frontend người dùng thử nguồn trực tiếp trước và tải lại một lần bằng `storageService.getBlobFromUrl` khi lỗi; trang admin tải clip dưới dạng blob khi bấm "Xem clip". Ảnh nhúng trong HTML của bài chờ duyệt chưa có đường dự phòng tương tự: kiểm ở 4.1 và ghi kết quả.

## Risks / Trade-offs

- [Upload không kèm `purpose` vẫn tới 1024MB; file bị từ chối hoặc bỏ dở nằm lại trong storage] → composer kiểm trước và gửi `purpose=COMMUNITY` để storage chặn sớm; `roadmap-service` từ chối khi gắn vào bài; dọn file mồ côi để change sau (A).
- [Content type do người upload khai báo; file giả MP4 được phục vụ inline] → chỉ chấp nhận khi storage đọc được thời lượng MP4 (file không phải MP4 thường không có `moov`); `nosniff` do change này thêm ở `access` (D7).
- [Regex dự phòng chậm khi dữ liệu lớn] → chỉ áp dụng khi không tìm thấy qua `media_file_ids`; theo dõi số bài cũ có ảnh.
- [Storage gọi roadmap-service mỗi lần mở ảnh] → giống cơ chế roadmap hiện có; trang có nhiều ảnh sinh nhiều RPC; chấp nhận ở quy mô demo, cache để sau.
- [Admin phải xem clip trước khi duyệt] → giới hạn 60 giây giữ khối lượng duyệt nhỏ.
- [Sửa storage của A] → B sửa theo thỏa thuận 17/11/2026, A review; file roadmap giữ nguyên đường kiểm cũ và upload không `purpose` giữ nguyên, đều có test hồi quy.

## Migration Plan

Không migration dữ liệu. Thứ tự: proto + RPC `roadmap-service` (build và chạy trước, kiểm chứng) → `storage-service` (client RPC, `purpose`, `Range`, `nosniff`; build sau cùng vì từ lúc này ảnh Community chỉ mở được qua RPC) → backend clip/ảnh trả lời → frontend. Rollback storage về kiểm tra cũ sẽ làm ảnh Community 403 với người khác (như mã hiện tại). Trường mới đều tùy chọn; rollback roadmap-service bỏ qua `video`/`media_file_ids`.

## Open Questions

- Không còn câu hỏi chặn. Đã chốt 17/11/2026: B sửa `storage-service` và A review; cho phép build lại storage trên stack local sau khi RPC xong; trần riêng chỉ cho upload Community (D8).
