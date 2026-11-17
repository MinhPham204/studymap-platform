# Proposal

Task nhóm **B5 / F07** (Community, Phase 4). Owner chính **B**. Reviewer: **A** (storage, quyền file, bộ lọc HTML), **C** chỉ xác nhận không có dữ liệu lớp. Repo: `roadmap-service`, `memap-frontend`, `storage-service` (quyền truy cập file, upload Community, tải theo đoạn; B sửa theo thỏa thuận 17/11/2026, A review), `docs` khi apply.

## Why

Người học hỏi đáp về bài tập thường cần chụp màn hình lỗi hoặc quay một đoạn ngắn thao tác. Hiện trả lời chỉ có chữ (bộ lọc trả lời cố ý bỏ `img`, design D3 của `add-community-post-interactions`) và bài viết chỉ có ảnh. Người dùng đã chốt ngày 16/11/2026: thêm ảnh vào trả lời và một clip ngắn có giới hạn vào bài viết.

Khảo sát ngày 16/11/2026 phát hiện một lỗi tiềm ẩn phải xử lý cùng: mã nguồn `storage-service` từ commit `9f97d74` (04/11) chỉ cho chủ file hoặc người có quyền với roadmap được tham chiếu mở file. File Community không gắn roadmap, nên sau khi storage được build lại, ảnh trong bài sẽ trả 403 cho mọi người trừ tác giả. Container đang chạy (build 30/10) chưa có kiểm tra này nên hiện vẫn mở được.

## What Changes

**Quyền xem file Community** (`storage-service` + `roadmap-service`; B sửa, A review)
- Storage hỏi `roadmap-service` qua gRPC khi file không gắn roadmap: người xem có được thấy nội dung Community đang tham chiếu file đó không (bài/trả lời đã duyệt, chưa xóa, chưa ẩn; hoặc chính tác giả). Không có tham chiếu Community hợp lệ thì vẫn 403 như hiện tại.
- **Upload có mục đích Community:** `POST /file/upload` nhận thêm tham số tùy chọn `purpose=COMMUNITY`; khi có, storage chỉ nhận ảnh png/jpeg/webp ≤ 5MB và `video/mp4` ≤ 50MB. Không có tham số thì hành vi cũ, nên bài nộp assignment, ảnh đại diện và ảnh câu hỏi không đổi. Người dùng chốt phạm vi "chỉ Community" ngày 17/11/2026 sau khi thấy trần cho mọi upload không gắn roadmap sẽ đổi hành vi các luồng đó.
- **Tải theo đoạn:** `access`/`download` trả `206` + `Content-Range` cho yêu cầu có `Range` ở cả hai backend (hiện chỉ backend local làm được; `MinioStorageBackend` trả `InputStreamResource` nên không hỗ trợ), và thêm `X-Content-Type-Options: nosniff` cho file phục vụ inline.

**Ảnh trong trả lời**
- Bộ lọc HTML trả lời (backend jsoup và frontend DOMPurify) cho phép `img` với cùng quy tắc đường dẫn của bài (`/storage/file/<24 hex>/access`), tối đa 3 ảnh mỗi trả lời.
- Ô trả lời và ô sửa trả lời có nút chọn ảnh, kéo thả, dán ảnh, dùng lại luồng upload ảnh của bài.
- Trả lời cũ không đổi; trả lời có ảnh vẫn qua cùng luồng ẩn/báo cáo.

**Clip ngắn trong bài viết**
- Mỗi bài tối đa **1 clip MP4**, **≤ 50MB**, **≤ 60 giây** (người dùng chốt 16/11/2026). Clip là trường riêng của bài (`videoFileId`), không nhúng vào HTML.
- `roadmap-service` kiểm tra clip ở server khi tạo/sửa bài: file tồn tại, do chính tác giả upload, `content_type` là `video/mp4`, kích thước và thời lượng trong giới hạn (lấy qua gRPC `GetFileInfo` của storage, đã có `size` và `video_duration_millis`).
- Composer bài có chọn clip, kiểm tra loại/kích thước/thời lượng trước khi upload, thanh tiến trình, gỡ clip. Trang chi tiết hiển thị trình phát HTML5; card ở feed có biểu tượng "có clip".
- Sửa bài đã duyệt mà đổi clip đi qua bản sửa chờ duyệt như các trường khác.

### Ngoài phạm vi

Clip trong trả lời; nhiều clip mỗi bài; WebM/MOV; chuyển mã, ảnh bìa, phụ đề; nhúng YouTube/Vimeo; hạn mức dung lượng theo người dùng; trần dung lượng cho upload không thuộc Community (bài nộp, ảnh đại diện, ảnh câu hỏi); xóa file khi xóa bài (giữ giới hạn đã chấp nhận); thông báo; tìm kiếm (hai change riêng: `add-community-notifications`, `add-community-post-search`).

## Capabilities

### New Capabilities

- `community-reply-media`: ảnh trong trả lời, giới hạn và lọc an toàn.
- `community-post-clip`: một clip ngắn có giới hạn cho bài viết, kiểm tra ở server, hiển thị và duyệt.
- `community-file-access`: ai được xem file ảnh/clip gắn với nội dung Community; upload Community có mục đích và giới hạn riêng; tải file theo đoạn.

### Modified Capabilities

Không có. Các capability Community trước (`community-engagement`, `community-post-rich-content`…) chưa vào main specs; quy tắc mới được diễn đạt trong các capability trên.

## Impact

- **`roadmap-service`**: `CommunityHtmlSanitizer` (chính sách trả lời), `CommunityPost` thêm `video` (tùy chọn) và trong `pending_revision`, DTO `PostRequest.videoFileId` / `PostView.video`, kiểm tra qua `IStorageGrpcClient`, RPC mới kiểm quyền file Community trong `RoadmapGrpcService`, index tra cứu theo file id.
- **`storage-service`** (B sửa, A review): `FileController.authorizeFile` gọi RPC mới cho file không gắn roadmap; tham số upload `purpose` kèm kiểm loại/dung lượng; tải theo đoạn cho `MinioStorageBackend`; header `nosniff`; proto `roadmap_lookup.proto` thêm RPC ở cả hai repo.
- **`memap-frontend`**: `ReplyEditor`, `ReplyList`, `sanitizeCommunityHtml`, `PostComposer`, trang chi tiết, card feed, DTO/service; `storage.service.ts` (tham số `purpose`, dùng chung với assignment/avatar/ảnh câu hỏi nên mặc định không gửi).
- **Hợp đồng**: thêm RPC giữa storage và roadmap; thêm trường API bài viết (tùy chọn, client cũ không đổi). Cập nhật `docs/codex/CONTRACTS.md` khi apply.
- **Phụ thuộc**: change `add-community-post-interactions` (D3, D0 bản sửa chờ duyệt). Không phụ thuộc Dxx OPEN; D04 (video học tập) không áp dụng cho clip Community.
- **Rủi ro vận hành**: `purpose` do client gửi; client cố ý bỏ tham số vẫn upload được tới 1024MB như mọi upload không gắn roadmap hiện nay (giới hạn chung của storage, ngoài phạm vi). File bị từ chối ở `roadmap-service` hoặc bỏ dở vẫn nằm trong storage. Build lại `storage-service` làm ảnh Community 403 với người khác cho tới khi RPC mới chạy, nên phải làm RPC trước.
