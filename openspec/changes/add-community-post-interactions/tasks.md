# Tasks

Owner **B / B5 / F07**. B phụ trách cả `memap-admin-frontend` cho Community. Reviewer: A (review B; không đổi hợp đồng nguồn roadmap), C xác nhận không lộ dữ liệu lớp. Checkbox chỉ tick khi kết quả và kiểm chứng của chính task PASS.

## Quy ước thực thi

- Khi apply, đọc lại `AGENTS.md` ở repo tổng, `roadmap-service/AGENTS.md`, `memap-frontend/AGENTS.md`, `memap-admin-frontend/AGENTS.md` (Next.js bản mới, đọc tài liệu trong `node_modules/next/dist/docs/` trước khi viết route), proposal, hai spec và design.
- Giữ dirty state dùng chung; không commit/push/archive, `git add .`, đọc/in `.env*`, seed/migration vào DB thật. Kiểm tích hợp trên stack local với dữ liệu demo; dữ liệu thử phải được dọn hoặc khôi phục.
- Lệnh: `./mvnw.cmd` tại `roadmap-service`, `npm.cmd` tại từng frontend, `openspec` tại repo tổng. Lỗi nền đã biết (ví dụ `AuthBootstrap.test.tsx`, các test ErrorCode/contextLoads của roadmap-service) ghi riêng, không sửa để làm xanh.
- Mã lỗi mới trong `ErrorCode` phải có số chưa dùng; kiểm tra trùng số trước khi thêm vì nhiều test so khớp mã số.

## 1. Nền dữ liệu và quyết định (roadmap-service, docs)

- [x] 1.1 [B/B5] Thêm trường tùy chọn vào `CommunityPost` (`moderation_status`, `submitted_at`, `reviewed_by`, `reviewed_at`, `rejection_reason`, `pending_revision`, `like_count`, `accepted_reply_id`, `author_role`, `hidden`, `hidden_at`, `hidden_by`) và `CommunityReply` (`like_count`, `quoted_reply_id`, `body_format`, `author_role`, `hidden`, `hidden_at`, `hidden_by`); entity `CommunityReaction`, `CommunityReport` và repository. Kiểm chứng: test đọc document cũ thiếu các trường vẫn map đúng mặc định (0/null/false/PLAIN, trạng thái duyệt coi là APPROVED); `./mvnw.cmd -DskipTests compile test-compile` PASS.
- [x] 1.2 [B/B5] Thêm index trong `MongoIndexInitializer`: duy nhất (`target_type`,`target_id`,`user_id`) cho reaction, duy nhất (`target_type`,`target_id`,`reporter_id`) và (`reporter_id`,`created_at`), (`status`,`target_type`,`target_id`) cho report, (`post_id`,`deleted`,`like_count`,`created_at`) cho reply, các index duyệt bài theo design D0. Thêm mã lỗi `COMMUNITY_REPORT_DUPLICATE` (409), `COMMUNITY_SUBMISSION_STALE` (409) và `TOO_MANY_REQUESTS` (429) với số chưa dùng. Kiểm chứng: test initializer/ErrorCode hiện có không đổi kết quả so với trước (lỗi nền ghi riêng).
- [x] 1.3 [B/B5] Ghi mở rộng D13 (ADMIN duyệt mọi bài trước khi hiển thị, bản sửa duyệt lại, từ chối kèm lý do, báo cáo bài đã duyệt và trả lời) vào `docs/implementation-plan/DECISIONS.md` với ngày và nguồn quyết định. Kiểm chứng: phần sửa của task chỉ ở dòng D13 (13/11/2026; file có thay đổi khác từ trước, giữ nguyên).

## 1b. Duyệt bài (roadmap-service)

- [x] 1.4 [B/B5] Luồng tác giả theo design D0: tạo bài vào PENDING; sửa bài PENDING/REJECTED đưa về PENDING; sửa bài APPROVED ghi `pending_revision` và giữ bản đang hiển thị; feed/số liệu/topic/chi tiết công khai chỉ lấy bài đã duyệt (bài cũ thiếu trạng thái vẫn hiện); `GET /posts/{id}` trả trạng thái, lý do, bản sửa chỉ cho tác giả, 404 cho người khác/khách; `GET /posts/mine`; chặn trả lời/thích/trích/chấp nhận/báo cáo trên bài chưa duyệt. Kiểm chứng: test cho tác giả, người khác, khách, bài cũ, sửa từng trạng thái, chặn tương tác; test feed/chi tiết hiện có cập nhật theo hành vi mới; test PASS.
- [x] 1.5 [B/B5] API admin duyệt bài theo D0/D8: hàng chờ `submissions` (bài mới và bản sửa, cũ nhất trước, kèm nội dung đang hiển thị cho bản sửa), `approve`/`reject` với dấu phiên bản `submittedAt` (409 khi lệch), lý do bắt buộc 1–500 ký tự, duyệt bản sửa giữ lượt thích/trả lời/lời giải, từ chối bản sửa giữ bản đang hiển thị, audit `COMMUNITY_POST_APPROVE/REJECT`, chỉ ADMIN. Kiểm chứng: test 403 TEACHER/STUDENT, từng nhánh duyệt/từ chối NEW và REVISION, 400 thiếu lý do, 409 phiên bản cũ, audit; test PASS.

## 2. Thích (roadmap-service)

- [x] 2.1 [B/B5] API `PUT|DELETE /posts/{id}/like` và `/replies/{id}/like` theo design D1 (idempotent, 401 khách, 404 nội dung xóa/ẩn); `PostView`/`ReplyView` thêm `likeCount`, `likedByMe` (lô theo trang). Kiểm chứng: test service/controller cho thích/bỏ thích, bấm lặp, khách, nội dung xóa/ẩn, hai người khác nhau; test PASS.

## 3. Trả lời: trích dẫn, định dạng, sắp xếp, vai trò (roadmap-service)

- [x] 3.1 [B/B5] `quotedReplyId` khi tạo trả lời và `ReplyView.quote` theo D2 (cùng bài, 400 nếu sai; `available=false` khi gốc bị xóa/ẩn). Kiểm chứng: test trích hợp lệ, khác bài, không tồn tại, gốc bị xóa/ẩn sau đó (không lộ đoạn trích cũ); test PASS.
- [x] 3.2 [B/B5] `body_format` cho trả lời và chính sách sanitizer trả lời theo D3 (không ảnh, link http/https, giới hạn 5000 ký tự hiển thị); yêu cầu không khai báo định dạng giữ PLAIN. Kiểm chứng: test sanitizer với script/onerror/javascript:/img/style/iframe và ca dương code block + link; test client cũ; sửa trả lời giữ định dạng; test PASS.
- [x] 3.3 [B/B5] Tham số `sort=oldest|newest|liked` cho danh sách trả lời theo D4 (400 giá trị sai, phân trang ổn định). Kiểm chứng: test ba cách sắp, hòa lượt thích, giá trị sai, trang 2 không trùng/thiếu; test PASS.
- [x] 3.4 [B/B5] `author_role` đặt từ token khi tạo bài và trả lời (D6), bỏ qua vai trò client gửi; view trả `authorRole`. Kiểm chứng: test TEACHER/STUDENT, client giả vai trò, dữ liệu cũ không có nhãn; test PASS.

## 4. Câu trả lời được chấp nhận (roadmap-service)

- [x] 4.1 [B/B5] API chấp nhận/đổi/bỏ lời giải theo D5 (chỉ tác giả, chỉ QUESTION, câu trả lời của bài và còn hiển thị); xóa/ẩn câu trả lời thì bỏ lời giải; `PostView` thêm `acceptedReplyId`, `solved`; chi tiết bài thêm `acceptedReply`. Kiểm chứng: test tác giả chấp nhận/đổi/bỏ, giáo viên khác bị 403, bài POST bị 400, trả lời bài khác bị 400, xóa/ẩn lời giải; feed trả `solved`; test PASS.

## 5. Báo cáo và kiểm duyệt (roadmap-service)

- [x] 5.1 [B/B5] API báo cáo bài/trả lời theo D7 (lý do, ghi chú bắt buộc khi OTHER, 409 trùng, 403 tự báo cáo, 429 quá 10/giờ, 401 khách, 404 nội dung xóa/ẩn). Kiểm chứng: test từng nhánh; ghi chú lưu văn bản thuần; test PASS.
- [x] 5.2 [B/B5] Ẩn nội dung theo D9: loại khỏi feed, 404 cho người khác, tác giả thấy kèm `hidden`, trả lời ẩn trả chỗ trống không lộ nội dung/tác giả, `reply_count` và lời giải cập nhật đúng, chặn thích/trả lời/trích/chấp nhận/báo cáo. Kiểm chứng: test cho người khác, tác giả, khách; test PASS.
- [x] 5.3 [B/B5] `AdminCommunityModerationController` theo D8 (hàng chờ gom theo nội dung, HIDE/KEEP đóng mọi báo cáo OPEN, khôi phục, audit qua `AdminAuditOutboxWriter`, chỉ ADMIN). Kiểm chứng: test 403 cho TEACHER/STUDENT, gom nhóm và phân trang, HIDE/KEEP/restore đổi trạng thái đúng và ghi audit, xử lý nội dung đã bị tác giả xóa; test PASS.
- [x] 5.4 [B/B5] Test tích hợp Mongo trên database ngẫu nhiên tự xóa (theo mẫu `RoadmapCatalogMongoIntegrationTest`) cho index duy nhất của reaction/report, sắp xếp `liked`, aggregation hàng chờ báo cáo, điều kiện bài cũ thiếu `moderation_status` và cập nhật có điều kiện khi duyệt. Kiểm chứng: test PASS khi bật biến môi trường; báo NOT RUN nếu không có Mongo thử.
- [x] 5.5 [B/B5] Ghi hợp đồng API mới (duyệt bài và thay đổi hành vi tạo/sửa bài, thích, trích dẫn, định dạng trả lời, sắp xếp, lời giải, vai trò, báo cáo, ẩn, API admin, mã lỗi) vào `docs/codex/CONTRACTS.md` mục Community. Kiểm chứng: diff chỉ mục Community, ghi "chờ review".

## 6. Trang chi tiết bài (memap-frontend)

- [x] 6.1 [B/B5] DTO và `community.service.ts` cho các API mới (chỉ thêm, không đổi chữ ký cũ). Kiểm chứng: type-check không lỗi mới.
- [x] 6.2 [B/B5] Nút Like cho bài và trả lời (cập nhật lạc quan, hoàn tác khi lỗi, khách chỉ thấy số, ẩn với nội dung bị ẩn). Kiểm chứng: test bấm thích/bỏ thích, lỗi API hoàn tác, khách không có nút; test PASS.
- [x] 6.3 [B/B5] Menu Share: Copy link (thông báo thành công; khi clipboard bị chặn thì hiện ô liên kết), Facebook, X, LinkedIn với URL mã hóa đúng và `noopener`; không hiện cho bài bị ẩn. Kiểm chứng: test clipboard thành công/thất bại, URL từng nền tảng; test PASS.
- [x] 6.4 [B/B5] Trả lời: nút Reply tạo khối trích dẫn trong ô trả lời (bỏ được), hiển thị khối trích dẫn và trạng thái "Trả lời gốc đã bị gỡ"; editor định dạng gọn (không ảnh) cho ô trả lời và sửa trả lời, render qua sanitizer trả lời; trả lời cũ PLAIN hiển thị nguyên văn. Kiểm chứng: test gửi kèm `quotedReplyId`, bỏ trích dẫn, payload độc hại không render, trả lời cũ; test PASS.
- [x] 6.5 [B/B5] Chọn sắp xếp trả lời (Oldest / Newest / Most liked) gọi API và về trang 1; khối "Accepted answer" ở đầu phần trả lời; nút Accept/Unaccept chỉ cho tác giả câu hỏi; nhãn "Teacher". Kiểm chứng: test tham số sắp xếp, quyền nút Accept, hiển thị lời giải và nhãn; test PASS.
- [x] 6.6 [B/B5] Hộp thoại Report: lý do dạng radio, ghi chú bắt buộc với "Other", gửi; xử lý 409 "You already reported this", 429, lỗi mạng; không hiện nút với nội dung của chính mình và với khách. Trạng thái nội dung bị ẩn: tác giả thấy thông báo, người khác thấy "Removed by a moderator"/bài không khả dụng. Kiểm chứng: test từng nhánh; test PASS.

- [x] 6.7 [B/B5] Trạng thái duyệt theo design D11: thông báo "Submitted for review" sau khi gửi bài và điều hướng tới bài; banner PENDING/REJECTED (kèm lý do và Edit)/bản sửa chờ hoặc bị từ chối cho tác giả; bài chưa duyệt không có thanh hành động và ô trả lời; form sửa nạp `pendingRevision`. Kiểm chứng: test từng trạng thái, người khác nhận "không khả dụng"; test PASS.

## 7. Danh sách bài (memap-frontend)

- [x] 7.1 [B/B5] Card hiện "Solved" thay cho "Needs an answer" khi câu hỏi có lời giải và nhãn "Teacher" cạnh tên tác giả giáo viên. Kiểm chứng: test card câu hỏi có/không lời giải, tác giả giáo viên/học sinh; khối "Your posts" với bài PENDING/REJECTED và bản sửa chờ, ẩn khi khách hoặc không có bài; test `CommunityFeed` cũ vẫn PASS.

## 8. Trang quản trị (memap-admin-frontend, B phụ trách)

- [x] 8.1 [B/B5] `adminCommunityModerationService.ts` theo mẫu service hiện có và màn `admin/community-submissions` theo design D12 (hàng chờ, nhãn Bài mới/Bản sửa, so sánh bản sửa, Duyệt, Từ chối bắt buộc lý do, 409 yêu cầu tải lại, tải/rỗng/lỗi), mục điều hướng. Kiểm chứng: lint/type-check/build admin frontend PASS hoặc ghi lỗi nền; kiểm thủ công với tài khoản admin local.
- [x] 8.2 [B/B5] Màn `admin/community-reports` (tab Đang mở / Đã xử lý, nội dung + lý do + số báo cáo, Ẩn / Giữ / Khôi phục có xác nhận, tải/rỗng/lỗi, không báo thành công khi API lỗi), mục điều hướng. Kiểm chứng: lệnh lint/type-check/build của admin frontend PASS hoặc ghi lỗi nền; kiểm thử thủ công với tài khoản admin local.

## 9. Tích hợp và bàn giao

- [x] 9.1 [B/B5] Kiểm tích hợp trên stack local (build lại `roadmap-service`): học sinh và giáo viên đăng bài → admin duyệt/từ chối → tác giả sửa gửi lại, sửa bài đã duyệt (bản cũ vẫn hiện tới khi duyệt), thích, trả lời trích dẫn có code, sắp xếp, người hỏi chấp nhận lời giải, nhãn Teacher, chia sẻ/copy link, báo cáo (kể cả trùng), admin ẩn/giữ/khôi phục và audit, khách mở link chia sẻ; dọn hoặc khôi phục dữ liệu thử. Kiểm chứng: báo cáo kết quả + ảnh trong thư mục change; `./mvnw.cmd test`, `npm.cmd run type-check`, `npm.cmd test -- --run`, `npm.cmd run build` (cả hai frontend) ghi PASS/FAIL/NOT RUN và lỗi nền.
- [ ] 9.2 [B/B5] Bàn giao: file sửa theo repo, hợp đồng mới, mở rộng D13 và thay đổi hành vi đăng bài, phần cần A/C review. Kiểm chứng: báo cáo bàn giao theo mẫu, không tuyên bố đã review.

## Workflow follow-up

- Archive sau khi review xong và người dùng yêu cầu.
