# Design

## Context

Xem [proposal.md](proposal.md) về mục tiêu và phạm vi. Khảo sát đọc mã/test ngày 08/11/2026, chưa chạy ứng dụng:

- `learning/community/CommunityController.java` nhận hai gốc `/api/v1/community`, `/learning/api/v1/community`, đã có handler lỗi cục bộ; chỉ có danh sách bài theo topic. `CommunityService.paging` đã phá hòa bằng id. `editPost/deletePost` dùng partial update; không được quay về `posts.save(p)`.
- `CommunityDtos.PostView` chưa có topicName/bodyFormat. `CommunityPost.body` hiện là text; DTO và service cùng giới hạn body 10000. Reply text 5000. Nguồn chỉ public và đọc động; giữ private cũ khi sửa vẫn được.
- `TopicList` chỉ liệt kê topic; `PostComposer` dùng textarea; `CommunityPostPage` đã có reply cũ trước và partial source semantics. Tái sử dụng client/axios, route, SourceChip, ReplyList và ma trận quyền/test hiện có, không viết hệ thống song song.
- Đã đọc design/spec/tasks và hai báo cáo stack/review của change nền. Phần Context trong design cũ mô tả trước triển khai, không phải hiện trạng hôm nay. Browser E2E nền NOT RUN; khách đọc nhóm 5 chưa được làm.
- Đã xem `code.html`/`screen.png` của cả `community_ui`, `detail_post`, `create_post`. Không đọc DESIGN.md trong Stitch. Mẫu có dữ liệu và chức năng giả ngoài phạm vi; không sao chép chúng.
- `src/index.css` thật dùng Nunito/Noto Serif và semantic light/dark variables. Root frontend DESIGN.md/SKILL.md/AGENTS.md còn ghi DM Sans/Instrument Serif: đây là khác biệt tài liệu đã ghi nhận; dùng CSS runtime và yêu cầu người dùng, không sửa font hay tài liệu đó.
- Có sẵn TipTap StarterKit, Underline, Link, Image, CodeBlock thường; DOMPurify ở frontend, jsoup ở backend. `SubmissionHtmlSanitizer` cho mailto/style text-align/table/heading nhưng cấm ảnh, nên không dùng nguyên cấu hình cho Community.
- Bằng chứng người dùng cung cấp từ upload thật qua gateway ngày 08/11/2026: fileId `6aef5fbe02b495ed44bf8249` là Mongo ObjectId 24 hex của FileMetadata, GET `/storage/file/6aef5fbe02b495ed44bf8249/access` trả200 image/png. Swagger ghi UUID là sai; UUID tên file/object backend không phải fileId. Người dùng thay quyết định UUID cũ bằng ObjectId 24 hex; không còn chờ xác nhận fileId. Lượt cập nhật artifacts này không chạy lại upload/stack.

## Goals / Non-Goals

**Goals:** API mới phục vụ diễn đàn thật; policy HTML an toàn và tương thích PLAIN; giao diện English theo bố cục Stitch với CSS hiện tại; ảnh ObjectId lưu tương đối và hiển thị qua gateway với kiểm chứng riêng.

**Non-Goals:** theo proposal. Không đổi CT-01/03/04/05, không đưa roadmap node/resource/class/allocation vào Community, không sửa assignment sanitizer. Không có migration hay tự mở stack.

## Decisions

### D1. Ngôn ngữ và nguồn visual đã chốt

Toàn bộ nhãn hệ thống bằng tiếng Anh; nội dung topic/post/reply do người dùng nhập giữ nguyên. Theo bằng chứng người dùng đối chiếu Mongo/container UTC ngày08/11/2026, LocalDateTime không offset của Community mang giá trị UTC. Helper riêng hiểu chuỗi không offset là UTC (thêm Z), giữ Z/offset có sẵn rồi format locale trình duyệt; sai trả Unknown date. Áp dụng mọi thời gian Community, cả reply; không sửa backend. Tab lưu search param tab=discussions, mặc định Roadmaps, giữ params khác; links Back từ bài về /community?tab=discussions. Nhãn1 Reply/N Replies, lọc rỗng No posts match these filters. Header Community font-display, một dòng mô tả và segmented tabs bên phải; giữ logic Roadmaps. CSS runtime là nguồn font/theme; không import Stitch/CDN/hex/font riêng. Chữ phụ nhỏ dùng `--foreground-muted`; avatar chữ cái đầu cùng một tint primary của hệ thống, không giả avatar/online/uy tín.

| Nhãn Stitch | Nhãn UI |
| --- | --- |
| Thảo luận / Tất cả | Discussions / All |
| Hỏi đáp, Câu hỏi / Bài viết | Question / Post |
| Đăng bài mới / Tạo chủ đề | New post / New topic |
| Nội dung thịnh hành / Quy tắc thảo luận học thuật | Most replied / Discussion guidelines |
| Trả lời / Viết câu trả lời của bạn / Gửi trả lời | Replies / Your reply / Post reply |
| Sửa / Xóa / Chủ đề / Loại bài | Edit / Delete / Topic / Post type |
| Tiêu đề / Nội dung / Hình ảnh (không bắt buộc) | Title / Content / Images (optional) |
| Lộ trình liên quan (không bắt buộc) | Related roadmap (optional) |
| Hủy / Đăng bài / Tạo bài viết / Sửa bài viết | Cancel / Post / Create post / Edit post |
| Tải lên thất bại / Thử lại / Trước / Sau | Upload failed / Retry / Previous / Next |

Giữ nhãn English hiện có khi đúng nghĩa, như Remove source/Edit post. Dropdown loại ở danh sách dùng All types / Question / Post. Guidelines tĩnh: tôn trọng người học, cung cấp ngữ cảnh/code khi hỏi, không chia sẻ nội dung gian lận; viết tiếng Anh, không link quy chế giả.

### D2. API danh sách đã chốt và thứ tự ổn định

Thêm GET `/posts?topicId=&type=&sort=recent|replies&page=&size=` tại cả hai gốc controller; gateway `/roadmap/learning/api/v1/community/posts`. Bỏ hoặc chuỗi rỗng topicId/type là không lọc; topicId khác rỗng phải tìm thấy topic chưa xóa trước query. Bỏ/rỗng sort dùng recent; enum sort/type không hợp lệ trả 400/code hiện có. page mặc định 1, size 20, cắt page>=1 và size1–50 như nền.

Query `deleted=false`, thêm topic_id/post_type khi có. recent: `created_at DESC, _id DESC`; replies: `reply_count DESC, created_at DESC, _id DESC`. Dùng entity property trong Spring Data đúng mapping, kiểm thật `_id` trên Mongo. Count dùng đúng bộ lọc. GET topic cũ giữ URL và hành vi recent, có thể gọi chung phần query; không đổi API ghi. Một query phân trang server thay vì tải từng topic rồi gộp ở frontend vì cách gộp làm sai sort/count.

Ổn định giữa trang được bảo đảm khi dữ liệu không đổi. Offset paging có thể dịch khi có reply mới làm đổi thứ hạng; không tuyên bố snapshot/cursor consistency.

### D3. Index và metadata topic

Chỉ thêm các lời gọi ensure index cần thiết trong `MongoIndexInitializer.java`, không format file hoặc đổi index cũ:

| Tên đề xuất | Keys Mongo |
| --- | --- |
| idx_community_feed_recent | deleted:1, created_at:-1, _id:-1 |
| idx_community_feed_replies | deleted:1, reply_count:-1, created_at:-1, _id:-1 |
| idx_community_topic_recent | topic_id:1, deleted:1, created_at:-1, _id:-1 |
| idx_community_topic_replies | topic_id:1, deleted:1, reply_count:-1, created_at:-1, _id:-1 |

type là điều kiện lọc còn lại trên các index sort này, không tạo mọi tổ hợp index thiếu bằng chứng tải. Kiểm listIndexes/explain trên local vì initializer nuốt lỗi. Giữ đăng ký repository Community trong MongoConfig, khởi động thật mới chứng minh wiring.

PostView thêm `topicName: string|null`; tên lấy từ topic hiện tại, gom ID topic trong trang để đọc một batch, không denormalize sang post. Detail/create/edit cùng mapper. Topic mất/xóa bất thường trả topicName null và UI nhãn Topic unavailable; không lộ tên đã xóa. Request lọc topic đã xóa vẫn 404. Giới hạn cũ tra source roadmap tối đa 50 lần/trang giữ nguyên; sidebar size5 thêm tối đa5 lần, không gọi đó là tối ưu N+1 nguồn.

### D4. Hợp đồng định dạng và tương thích client

Mongo thêm `body_format` vào CommunityPost, enum PLAIN|HTML. Thiếu/null đọc thành PLAIN, không ghi bù khi GET. PostView thêm `bodyFormat` bên cạnh `topicName`, áp dụng mọi endpoint trả bài. Giữ toàn bộ trường hiện có: id/topicId/postType/title/body/authorId/authorName/replyCount/createdAt/updatedAt/source/mine; ReplyView/TopicView không đổi.

PostRequest/EditPostRequest thêm `bodyFormat?`; vắng/null = PLAIN để client text cũ không vô tình gửi HTML. Client mới luôn gửi HTML từ editor; đổi giới hạn DTO body thô sang100000 rồi service kiểm đúng theo định dạng (PLAIN vẫn10000). Unknown enum trả400 qua handler hiện có. Giới hạn HTML100000 là trần kỹ thuật đề xuất trong change này, tính cả tạo/sửa trước parse.

Khi sửa bài PLAIN, khởi tạo editor bằng text đã escape, giữ dòng xuống; không gọi setContent với raw PLAIN như HTML. Chỉ khi người dùng bấm lưu mới chuyển bài đó sang HTML có sanitize. Đọc/hủy modal không thay dữ liệu. Edit từ client cũ thiếu định dạng ghi PLAIN theo hợp đồng, không suy diễn từ body cũ.

Consumer là client Community; provider là roadmap-service. Thay đổi additive về trường, có thay đổi ngữ nghĩa body khi bodyFormat=HTML: client cũ không hiểu trường vẫn render như text, không thực thi nhưng có thể thấy markup. Cần phát hành frontend cùng backend trước demo. [CONTRACTS.md](../../../docs/codex/CONTRACTS.md) hiện còn mô tả text: chỉ cập nhật mục Community khi apply, ghi trạng thái đề xuất/đã kiểm rõ ràng. Không sửa CT nguồn/version/allocation/result.

### D5. Quyền và handler giữ nguyên

Đọc giữ cấu hình đã đăng nhập hiện tại; không sửa gateway/SecurityConfig hay mở nhóm5. Topic chỉ TEACHER; tạo post/reply STUDENT/TEACHER; sửa/xóa chỉ author_id. Đọc nguồn private trả UNAVAILABLE không name/description, không lấy nội dung lớp. `CommunityController` tiếp tục `@ExceptionHandler` cục bộ cho AppException, AccessDenied và validation/parse/type mismatch. Các endpoint mới không được trông chờ global handler giới hạn assignableTypes.

### D6. Ghi từng trường và nguồn giữ nguyên

Sanitize sau kiểm quyền, trước Mongo update. Edit chỉ set title/body/body_format/source_roadmap_id/updated_at; delete chỉ deleted/deleted_at/deleted_by. Tuyệt đối không ghi reply_count hoặc save cả post. Create/reply increment và deleteReply conditional decrement giữ R1–R4. PUT nguồn vắng/null giữ, rỗng gỡ, khác ID mới validate public; create luôn validate nguồn nếu có. DTO view không tái sử dụng HTML renderer cho tên topic/author/title/source.

### D7. Bố cục, trạng thái và tương tác

- Discussions thay TopicList thành feed; giữ toàn bộ logic tab Roadmaps. Chip từ GET topics thật + All, dropdown loại, một pager dưới danh sách. Hàng thread không render toàn body/HTML, title clamp2, meta/nguồn/count thật. Most replied gọi riêng sort=replies&page=1&size=5 toàn Community, không phụ thuộc filter chính; mỗi vùng có loading/empty/error Retry và chặn response cũ ghi đè state mới.
- Route `/community/topics/:topicId` giữ tương thích, dùng feed với topic chọn sẵn; không mất URL đã có. Route post giữ nguyên. Chọn filter reset page1; sau tạo/sửa/xóa/reply làm mới feed/sidebar liên quan, không hiện dữ liệu thành công giả.
- R6: chi tiết tối đa1240px, không khung nền ngoài; breadcrumb Community / topic / tiêu đề rút gọn, Community về /community?tab=discussions. Thẻ tiêu đề toàn chiều rộng có type/topic, Noto Serif và meta phân cách. Bên dưới hai cột2/3–1/3, dưới1024px một cột. Trái có pager trên/dưới và Write a reply cuộn/focus; bài gốc và reply dùng chung thẻ thời gian/#thứ tự toàn trang (#1 bài gốc, trang2 size20 bắt đầu#22), cột tác giả140px chuyển hàng ngang trên màn nhỏ, badge Author cho tác giả bài; Edit/Delete có icon chỉ khi mine, giữ xác nhận inline. Your reply có counter N/5000 và Post reply; reply vẫn textarea PLAIN, không rich toolbar. Phải giữ overflow code/ảnh trong cột; pre nền ink900/chữ ink50 cả hai theme, inline code pill, blockquote viền trái. Phải dùng token theme, nút New post và hành động chính dùng primary/primary-fg/primary-hover.
- Sidebar sticky có Thread info (Posted, Updated chỉ khi khác, Topic, Replies); Related roadmap AVAILABLE nền primary, tên/mô tả/link View roadmap, UNAVAILABLE trung tính không metadata. More in this topic gọi feed(topicId,sort=recent,page1,size5), loại bài hiện tại, lấy tối đa4; loading/empty/error Retry độc lập không phá bài chính. Không thêm số liệu hay hành động giả. Navbar/footer giữ nguyên.
- Composer modal `width:min(720px, viewport-padding)`, tối đa85vh, header/footer cố định và body cuộn; Title counter200, Content counter10000. Tạo có hai dropdown Topic và Post type, mặc định QUESTION; topic lấy từ API (chọn sẵn nếu đang lọc). Sửa ẩn cả hai vì API không đổi được chúng.
- Focus trap, Escape/Cancel, trả focus về trigger; toolbar accessible English names, trạng thái disabled/saving rõ. Gửi lỗi giữ toàn draft; frontend lỗi theo trường, lỗi server generic dùng form alert không giả trường mà API không trả. Post khóa khi thiếu dữ liệu, quá giới hạn, upload pending/failed chưa gỡ hoặc đang gửi. New topic chỉ teacher (API vẫn bảo vệ).
- Desktop/light đối chiếu Stitch; dùng min-width0, wrap/overflow cho title/URL/pre/ảnh và chiều cao modal để màn nhỏ/dark không vỡ. Không thiết kế lại Navbar/footer hoặc import file src/stitch.

ReviewR3: Escape khi Emoji/Link đang mở chỉ đóng popover và trả focus editor. Theo yêu cầu mới: Create post đóng ngay bằng ×/Cancel/Escape khi không có popover, bỏ nội dung đang nhập, không lưu draft/không hỏi xác nhận. Chỉ Edit post có nội dung đã đổi mới xác nhận Keep editing/Discard draft; hộp xác nhận là overlay ngoài vùng cuộn, trap focus riêng. Không window.confirm; edit chưa đổi đóng ngay. Mới mở không hiện lỗi/alert; field lỗi chỉ sau touched hoặc vượt cap. Link gắn selection, không selection chèn URL làm text và reset input. Toolbar icon lucide có aria-label/title/aria-pressed, separators đúng nhóm. Source là một ô tìm API có gợi ý và chip gỡ; nguồn hiện tại UNAVAILABLE không hiện name. Giữ source omit/empty semantics.

ReviewR4: Delete post/reply yêu cầu Confirm delete/Keep ngay trong trang, không window.confirm; lỗi giữ bài/reply và hiển thị lỗi. Gửi reply thành công lấy totalPages thật rồi mở trang cuối; trang reply hiện tại rỗng sau xóa và page>1 lùi một trang. SourceChip dùng react-router Link.

### D8. Thay chính sách PLAIN-only bằng định dạng rõ và sanitizer riêng

Đây là điều chỉnh có chủ đích đối với D8 của change nền, chỉ có hiệu lực cho HTML được khai báo rõ. Spec [community-post-rich-content](specs/community-post-rich-content/spec.md) là yêu cầu mới; spec nền về dữ liệu PLAIN cũ/reply vẫn được bảo toàn. Không sửa artifacts change nền trong lượt này.

Tạo CommunityHtmlSanitizer trong learning.community dùng jsoup đang có. Đã cân nhắc SubmissionHtmlSanitizer nhưng không gọi nguyên instance hoặc đổi allow-list assignment vì policy khác (mailto/style/table/heading và không img). Chỉ tái sử dụng cách parse/clean và kiểm text nhìn thấy; không sửa class/behavior assignment. Frontend tạo helper sanitizeCommunityHtml với instance DOMPurify riêng để hook không ảnh hưởng assignment/editor khác.

Allow tags chính xác: p, br, strong, em, u, ul, ol, li, blockquote, pre, code, a, img. Thuộc tính: a chỉ href và enforced target/rel; img chỉ src, alt. Không cho style/class/id/on*/srcset/width/height/data-*/aria-* từ HTML người dùng. Ảnh responsive bằng CSS scope bên ngoài, không style payload. Script/style và nội dung của chúng bị loại; iframe/svg bị loại; thẻ không hỗ trợ khác có thể unwrap giữ text an toàn. Không regex để parse HTML. Chính sách URL áp sau parse entity và sanitizer; không coi startsWith là đủ.

- a: chỉ URL tuyệt đối http/https, enforced target=_blank, rel="noopener noreferrer"; href bị loại thì unwrap a. Bỏ mailto/relative/protocol-relative/control-obfuscated schemes.
- img: so toàn bộ giá trị thuộc tính src bằng regex `^/storage/file/[0-9a-fA-F]{24}/access$`, dùng full-match, không decode/nới path. Loại img không hợp lệ; tối đa5 img còn hợp lệ, vượt trả400. Backend và frontend cùng policy đường dẫn tương đối; loại UUID, query, fragment, traversal, host ngoài/protocol-relative, data: và src tuyệt đối đầu vào. DOMPurify không nhận BASE_URL như một ngoại lệ; chỉ bước chuyển URL hiển thị do ứng dụng kiểm soát ở D10 mới nối gateway sau sanitize.
- jsoup: nếu khai báo protocol cho img src (ví dụ addProtocols với http/https), đường dẫn tương đối sẽ bị xóa. Không áp protocol allow-list cho img src; parse rồi full-match giá trị src đã decode entity, loại img sai, cho phép thuộc tính src qua safelist riêng và kiểm lại đầu ra. Không thêm base URI để biến src ngoài hợp đồng thành hợp lệ. Test ca dương với `<p>Image</p><img src="/storage/file/6aef5fbe02b495ed44bf8249/access">` phải chứng minh img/src còn nguyên sau toàn bộ pipeline sanitize, cùng ca âm UUID/URL ngoài/query/fragment/traversal/data:.
- Sau clean và kiểm thuộc tính, từ chối METHOD_ARGUMENT_NOT_VALID nếu độ sâu phần tử trong body >32 (body ở độ sâu0) hoặc HTML serialize sau sanitize >100000 ký tự. Kiểm trước trả kết quả/lưu Mongo; không chỉ giới hạn raw input. Test danh sách lồng3 cấp hợp lệ, độ sâu32/33 và output phình do thuộc tính enforced; payload ul lặp24000 lần phải bị từ chối.
- Raw cap100000 trước parse; decoded text sau sanitize <=10000 đơn vị UTF-16 như Java String.length/JS string.length. Quy ước đếm: nối nội dung text node sau parse/entity decode, không tính markup/alt và không tự thêm ký tự từ block layout; test chung br, list, entity, emoji surrogate pairs. Whitespace/NBSP/zero-width không đủ để tạo body hợp lệ. Giữ yêu cầu có text nhìn thấy như bản nền, nên bài chỉ ảnh không được đăng. Không áp trần10000 lên chuỗi HTML đã serialize.
- Backend là thẩm quyền lưu; frontend sanitize lại mọi nhánh render HTML, PLAIN dùng text + white-space:pre-wrap. Không dùng nhánh innerHTML cho PLAIN, kể cả chuỗi có thẻ. HTML chỉ render qua helper đã sanitize.

Ma trận bắt buộc cho cả create/edit và frontend: script; img onerror; href javascript: (entity/control/case); img data:; ảnh nguồn ngoài; style; iframe; svg; thẻ lồng nhau/malformed; URL giống prefix nhưng sai toàn chuỗi. Ca dương cho từng tag/liên kết https/ảnh storage ObjectId 24 hex, ca âm UUID/query/fragment/traversal/host ngoài/data:, plain cũ có chuỗi giống HTML, cap/text/5–6 ảnh. Thêm test frontend ảnh đã lưu hiển thị src gateway sau sanitize, editor dùng gateway nhưng payload gửi/Mongo chỉ có src tương đối không chứa BASE_URL; sanitizer canonical vẫn loại src tuyệt đối. Đột biến bỏ backend sanitize phải làm test kiểm dữ liệu lưu FAIL ngay cả khi frontend còn sanitize; khôi phục đúng bytes, test lại. Mongo thật kiểm trực tiếp body/body_format vì mock không chứng minh mapping hoặc điểm sanitize trước ghi.

### D9. TipTap và emoji không thêm dependency

Dùng TipTap React/StarterKit đã khai báo, tắt heading/horizontalRule/strike và extension ngoài phạm vi; cấu hình chính xác phiên bản đang cài tránh đăng ký Link/Underline trùng StarterKit. Dùng CodeBlock thường, không CodeBlockLowlight. Bổ sung Image/Underline/Link từ dependency hiện có khi cần, image allowBase64=false và chặn paste/drop external image; toolbar Image và vùng Images đi qua cùng một pipeline upload. Không nhận URL ảnh tự nhập.

Toolbar đúng thứ tự đã chốt; Link dialog chỉ http/https. Emoji popover là 24 Unicode cố định với accessible name tiếng Anh và focus keyboard, insert text tại caret; không thêm picker library. Định dạng b/i từ paste được editor chuẩn hóa strong/em hoặc unwrap an toàn trước lưu. Nếu thật sự thiếu gói cần nêu rõ lý do/scope/lockfile cho review trước khi thêm, không tự thêm framework editor mới.

### D10. Upload ObjectId và chuyển đổi URL ảnh qua gateway

Frontend gọi `storageService.upload(file)` không roadmapId/custom roadmap context, lấy `result.fileId` phải khớp `[0-9a-fA-F]{24}`; ID ngoài dạng này vẫn báo Upload failed và không chèn ảnh. `storageService.getAccessUrl(fileId)` trả đường dẫn tương đối `/storage/file/{id}/access`; không dùng downloadUrl hoặc URL tùy ý. MIME-extension phải cùng cặp image/png+.png, image/jpeg+.jpg/.jpeg, image/webp+.webp, không phân biệt hoa/thường extension. Tối đa5 MiB (5*1024*1024 bytes) mỗi file; hiển thị 5 MB. Tổng ảnh đang có trong HTML + pending upload tối đa5, mỗi ảnh một img, không đếm thumbnail hai lần. Backend kiểm số img khi ghi, giới hạn file/MIME của frontend không được báo là storage đã cưỡng chế.

`vite.config.ts` hiện không có proxy; src tương đối trên origin frontend không trỏ tới gateway. Theo mẫu [roadmap-upload.ts](../../../memap-frontend/src/features/roadmap/utils/roadmap-upload.ts), dùng `API_BACKEND_CONFIG.BASE_URL` từ cấu hình ứng dụng (không đọc file môi trường). Mongo/body API giữ src tương đối theo D8, không lưu host triển khai. Luồng đọc/hiển thị: sanitize HTML với src tương đối trước, rồi chỉ đổi src img đã hợp lệ sang BASE_URL + đường dẫn tương đối; dùng URL gateway đó cho renderer và khởi tạo editor. Ảnh mới upload đi qua cùng kiểm định dạng/đường dẫn trước khi dựng URL cho editor.

Luồng gửi: parse bản sao nội dung editor, chỉ đổi src do ứng dụng dựng khớp chính xác BASE_URL đã cấu hình + đường dẫn ObjectId hợp lệ về tương đối, rồi sanitize canonical lần nữa trước serialize/request. Không replace chuỗi toàn HTML, không nhận host/query/fragment/traversal gần giống gateway hoặc decode/normalize URL ngoài hợp đồng thành hợp lệ. Sanitizer frontend vẫn chỉ chấp nhận full-match đường dẫn tương đối, không mở allow-list cho URL tuyệt đối; BASE_URL chỉ xuất hiện ở lớp hiển thị/editor và được bỏ khỏi src khi gửi. Backend kiểm lại bằng cùng regex và lưu tương đối. PLAIN và các text/link khác không bị phép đổi src này sửa nội dung.

Test bắt buộc với BASE_URL giả trong test: (1) body đã lưu có src tương đối ObjectId render đúng URL gateway; (2) mở sửa có ảnh hiển thị qua gateway rồi gửi lại body không chứa BASE_URL, src tương đối không đổi; (3) ảnh upload mới cùng roundtrip; (4) sanitizer nhận ảnh tương đối hợp lệ nhưng loại UUID, absolute URL kể cả gateway đưa trực tiếp vào sanitizer, query, fragment, traversal, host ngoài, data:. Mẫu roadmap chỉ dùng để đối chiếu cách nối URL, không sửa utility đó hoặc nới policy Community.

Upload queue có pending/success/failed Retry/remove; chèn img chỉ sau khi nhận ObjectId 24 hex hợp lệ và còn slot. Dùng chung danh sách ảnh suy ra từ document, gỡ thumbnail cũng gỡ img; revoke blob preview khi bỏ/đóng. Retry chỉ file lỗi, giữ file thành công, không tự retry toàn bài. Upload hoàn tất sau đóng modal không chèn vào bài khác. Cancel/gỡ ảnh/xóa bài không gọi xóa storage vì chưa có hợp đồng reference/ownership GC, ghi file mồ côi vào rủi ro.

Quyết định ObjectId đã được người dùng chốt theo bằng chứng gateway 08/11/2026; không còn chờ A xác nhận fileId. Mock upload dùng ObjectId 24 hex, không dùng UUID. Bằng chứng sẵn có chỉ xác nhận upload/access storage, chưa chứng minh composer/sanitize/roundtrip URL của change mới; task tương ứng vẫn chưa tick và cần kiểm thật khi được phép stack. A tiếp tục review giới hạn storage/allow-list, không sửa storage hoặc dữ liệu để làm test pass.

### D11. Kiểm chứng, review và bằng chứng

Mỗi task có lệnh/check riêng ở tasks.md, mặc định chưa chạy. A review nguồn public, storage inline/MIME/quota, regex src và sanitizer riêng; C review response không có dữ liệu lớp/điểm/note và ma trận quyền trực tiếp ID. Đây là yêu cầu review, không chứng nhận đã được A/C duyệt.

Stack chỉ khi người dùng cho phép dùng stack local: rebuild riêng roadmap-service, không sửa storage/gateway, dùng prefix riêng community-forum-test-, ghi toàn bộ ID topic/post/reply/file tạo ra và trạng thái orphan, không động b4-test hoặc dữ liệu thật. Qua gateway dùng teacher/student và request không token; kiểm Mongo body/body_format/topic fields/actual reply_count, index và restart đọc lại. Browser E2E riêng, không coi API/HTTP200/health là nghiệm thu UI. Ảnh kiểm ObjectId/access và roundtrip tương đối/gateway như D10; chưa chạy phải ghi NOT RUN.

## Risks / Trade-offs

- [Storage chưa vá] → Người dùng đã chấp nhận trước demo; frontend MIME/extension không xác minh bytes server, allow-list URL không phải bản vá storage. A cần review riêng; không mô tả Community ngăn được mọi upload độc hại trực tiếp.
- [Nhầm origin frontend/gateway hoặc lưu host vào bài] → Sanitize src tương đối, chuyển sang gateway sau sanitize khi hiển thị/editor, đổi về tương đối trước gửi; test roundtrip và Mongo thật, không nới allow-list URL.
- [Sanitizer làm mất định dạng không được phép] → Editor giới hạn tính năng, ca dương/âm hai lớp và thông báo lỗi khi text rỗng; không đổi bài cũ khi đọc.
- [Phát hành client cũ/mới lệch] → Format rõ, client cũ vẫn PLAIN, frontend/backend phát hành cùng đợt; kiểm roundtrip PLAIN/HTML.
- [Offset sort replies thay đổi khi có reply mới] → Phá hòa bằng _id với dữ liệu tĩnh, refresh sau thao tác; không hứa snapshot pagination.
- [Query nguồn tốn thêm ở sidebar] → Ghi giới hạn50+5, không phát sinh tối ưu nguồn ngoài scope.
- [Upload trước lưu sinh file mồ côi] → Không tự xóa file; inventory thử và bàn giao A, GC/quota/reference counting ngoài change.

## Migration Plan

Không migration/backfill/seed. Thêm trường nullable có fallback PLAIN, chỉ ghi body_format cho bài tạo/sửa mới; giữ dữ liệu cũ nguyên văn. Index thêm không unique bằng ensure hiện có, kiểm thực tế khi được phép stack. Trước apply đọc lại dirty state và giữ mọi thay đổi khác. Không commit/push/merge/archive tự động.

Rollback trên môi trường thử: giữ dữ liệu body_format, đưa UI về chế độ chỉ đọc an toàn nếu tắt rich editor; tuyệt đối không render HTML không sanitize. Backend phiên bản cũ không hiểu format không được ghi/sửa bài HTML vì có thể mất ngữ nghĩa; không tuyên bố rollback binary cũ là tương thích ghi. Việc khôi phục runtime/deploy cần yêu cầu riêng, không chạy trong propose.

## Open Questions

Không còn quyết định OPEN trong phạm vi này. FileId ObjectId 24 hex và chuyển đổi src tương đối/gateway đã chốt; giới hạn storage thuộc A giữ nguyên. Review A/C và quyền chạy stack vẫn là các bước kiểm chứng, không phải câu hỏi về định dạng fileId.

### R9 — chuyển Public Roadmaps (người dùng duyệt 08/11/2026)

Community chỉ hiển thị Discussions, bỏ segmented Roadmaps/Discussions; /community và ?tab=discussions hoặc query cũ vẫn mở feed. Phần public cũ tách thành PublicRoadmaps trên Dashboard (/dashboard) dưới các section đang có, tiêu đề Public Roadmaps/search độc lập/danh mục và live public preview giữ nguyên. Không thay API/quyền/backend/Navbar/Footer hay /community/:id/topic/post. R9 thay quyết định cũ về vị trí tab Roadmaps; My Roadmaps/Shared With Me giữ hành vi. Owner B tích hợp, A review Dashboard/public nguồn.
