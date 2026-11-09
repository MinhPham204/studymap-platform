# Tasks

Owner **B / B5 / F07**, Phase4/P4-C3–C5; reviewer A (nguồn/storage/sanitizer/hợp đồng), C (quyền/không dữ liệu lớp). Checkbox phản ánh kết quả thực hiện đã kiểm chứng; phần chưa tick chưa được nghiệm thu.

## Quy ước thực thi

- Khi được yêu cầu apply mới đọc lại root/submodule AGENTS, proposal, hai spec và design; giữ dirty state dùng chung. Không commit/push/merge/archive, git add, đổi nhánh/stash/reset, đọc/in `.env*`, seed/migration hoặc sửa dữ liệu thật. Không chạm b4-test, SecurityConfig, sanitize/embedding của change khác, Navbar/footer.
- Các quyết định đã chốt: English UI, API GET toàn Community, upload trước bản vá storage, regex full-match `^/storage/file/[0-9a-fA-F]{24}/access$` theo bằng chứng ObjectId người dùng cung cấp 08/11/2026; Mongo/src gửi lên tương đối, UI/editor dùng URL gateway theo D10. Không còn chờ A xác nhận fileId; A/C vẫn là reviewer cần nhận kết quả, chưa có review. Không sửa storage/gateway/Vite để thay hợp đồng URL.
- Repo sửa: roadmap-service package learning.community + đúng dòng index MongoIndexInitializer; memap-frontend chỉ Community; docs chỉ ở apply. Không sửa artifacts add-community-topics-and-posts; tham chiếu D8 mới của change này cho HTML, giữ mọi bất biến R1–R4.
- Tick từng task khi kết quả thực hiện và kiểm chứng của chính task PASS. Báo PASS/FAIL/NOT RUN theo lệnh, số test, lỗi mới/nền riêng. Test unit dùng mock không là kiểm chứng Mongo/storage/browser. Task có phần chưa chạy không tick toàn task.
- Lệnh backend dưới đây chạy tại roadmap-service, npm tại memap-frontend, openspec tại repo tổng. Chỉ dùng wrapper/npm.cmd. Tên test mới trong checklist là dự kiến cần tạo ở task đó; không tuyên bố đã có hoặc PASS.
- Lỗi nền đã biết: EmbeddingPendingStreamRecoveryTest/contextLoads; 4 ca AuthBootstrap.test.tsx; type-check ngoài change lần cuối 104 lỗi (đã từng105). Không sửa để làm xanh. Tiêu chí frontend: chạy đủ các lệnh, 0 lỗi ở file thuộc change, ghi riêng lỗi nền chứ không báo suite PASS khi lệnh FAIL.

## 1. Backend danh sách (roadmap-service)

- [x] 1.1 [B/B5] Thêm GET /posts theo design D2, query tất cả/topic/type, recent/replies, size cắt1–50, count đúng, topic không tồn tại/xóa404; giữ GET topic cũ và handler lỗi cục bộ. Thêm test service/controller cho cả hai tiền tố, default/invalid sort/type, bài xóa bị loại, phá hòa createdAt/id và phân trang tĩnh không trùng/thiếu. Kiểm chứng: `./mvnw.cmd -Dtest=CommunityServiceTest,CommunityControllerTest test` PASS, test thực sự kiểm query/sort và dữ liệu kết quả, không chỉ HTTP200.
- [x] 1.2 [B/B5] Thêm topicName PostView và batch topic mapping theo D3, bốn index sort mới chỉ thêm dòng cần thiết vào MongoIndexInitializer, giữ MongoConfig. Bổ sung test metadata các topic/nullable topic mất, không có dữ liệu lớp; ghi delta API/topicName/index vào CONTRACTS mục Community ở bước apply. Kiểm chứng: `./mvnw.cmd -DskipTests compile test-compile` và test Community PASS; đối chiếu DTO/tài liệu, diff không format file khác. Index/Mongo wiring thật còn phải kiểm ở7.1.

## 2. Sanitize và định dạng nội dung (backend + frontend)

- [x] 2.1 [B/B5] Thêm enum/body_format, request/view bodyFormat theo D4; fallback PLAIN thiếu/null, unknown400, request cũ giữ PLAIN, reply không đổi. Sửa partial update nội dung gồm body_format không reply_count. Test create/edit/client cũ/GET không ghi bù và cap PLAIN; cập nhật hợp đồng Community ở CONTRACTS tại apply. Kiểm chứng: CommunityServiceTest/CommunityControllerTest PASS, captor Update không có reply_count, đối chiếu đầy đủ DTO, không sửa dữ liệu cũ/migration.
- [x] 2.2 [B/B5] Tạo CommunityHtmlSanitizer riêng bằng jsoup theo D8, raw cap100000, text10000/visible, ảnh5, link/src ObjectId 24 hex full-match. Không khai báo protocol cho img src vì sẽ xóa ảnh tương đối; parse rồi kiểm src và ca dương chứng minh img hợp lệ còn nguyên qua toàn pipeline. Thêm CommunityHtmlSanitizerTest và test service chứng minh sanitize trước save/update cho cả create/edit. Kiểm chứng: `./mvnw.cmd -Dtest=CommunityHtmlSanitizerTest,CommunityServiceTest,CommunityControllerTest test` PASS ma trận script/onerror/javascript:/data:/external/style/iframe/svg/nested/malformed và UUID/query/fragment/traversal/host ngoài, ca dương ObjectId/tag hợp lệ/ranh giới độ dài/5–6img. Không sửa SubmissionHtmlSanitizer; test assignment sanitizer hiện có vẫn PASS.
- [x] 2.3 [B/B5] Thêm sanitizeCommunityHtml frontend riêng DOMPurify, renderer phân nhánh PLAIN/HTML và bộ đếm thống nhất UTF-16/text node. Test payload hai lớp, link target/rel, img ObjectId tương đối full-match, loại UUID/query/fragment/traversal/host ngoài/data:/src tuyệt đối kể cả gateway, plain cũ giống HTML hiện nguyên văn, emoji/entity/list/br và hook không ảnh hưởng assignment. Renderer chỉ nối BASE_URL cho src đã sanitize theo D10; test ảnh đã lưu hiển thị đúng URL gateway dù Vite không proxy. Kiểm chứng: `npm.cmd test -- --run src/features/community` PASS các test mới và cũ; ghi policy/fixture trong change, không dùng regex parse HTML hoặc nới sanitizer cho URL tuyệt đối.
- [x] 2.4 [B/B5] Chạy đột biến bỏ lời gọi sanitize backend ở đường ghi, test lưu create/edit phải FAIL vì body chưa sạch; giữ frontend sanitize để chứng minh test độc lập. Khôi phục chính xác bytes file bằng finally và chạy lại suite Community PASS. Ghi lệnh, số test/failure mong đợi, hash trước/sau và kết quả vào báo cáo change; không tick nếu mutation không làm test FAIL.

### Review giới hạn sau sanitize

- [x] R1 [B/B5] Chặn depth>32 hoặc HTML serialize sau sanitize>100000 bằng METHOD_ARGUMENT_NOT_VALID; test ul lặp24000, depth32/33, output phình và list3 cấp. Design D8/spec cập nhật. Kiểm chứng: ./mvnw.cmd '-Dtest=CommunityHtmlSanitizerTest,SubmissionHtmlSanitizerTest' test PASS51 test (22+29),0 failure/error/skipped.

- [x] R2 [B/B5] Helper thời gian Community hiểu timestamp không offset là UTC, giữ offset/Z, locale trình duyệt/Unknown date; áp dụng cả reply. Tab đọc/ghi URL, Back đúng Discussions; plural Reply/Replies, filtered-empty copy và header Community font display/segmented tabs. Design D1/spec cập nhật. Kiểm chứng: test UTC/offset/invalid/tab/filter/Back/reply PASS trong suite72 test; build/lint PASS,0 lỗi type Community.

- [x] R3 [B/B5] Modal: Escape popover trả focus editor; dirty Escape/Close/Cancel xác nhận inline, fresh không lỗi, touched validation, Link selection/URL và reset, icon toolbar tooltip/pressed/separators, search suggestions/chip/private source semantics. Kiểm chứng:85 test Community PASS và31 test modal/chi tiết cuối PASS; lint/build PASS,0 lỗi type Community.

- [x] R4 [B/B5] Confirm delete/Keep cho post/reply ngay trong trang, lỗi giữ dữ liệu, không window.confirm; gửi reply mở trang cuối theo totalPages thật, xóa khiến trang rỗng lùi trang; SourceChip dùng react-router Link. Kiểm chứng:107 test Community PASS gồm xác nhận/Keep/lỗi xóa/pagination/Router Link; lint/build PASS,0 lỗi type Community.

- [x] R5 [B/B5] Drop file toàn modal/editor và paste clipboard file được chặn default, cùng pipeline ảnh; HTML copy gateway hợp lệ được normalize/sanitize giữ ảnh, ảnh ngoài bị loại. Vùng nét đứt/button chọn, file input ẩn có label/keyboard, thumbnails gỡ. Kiểm chứng:110 test Community PASS (20 ảnh), fullfrontend chỉ4FAIL nền; lint/build PASS,0 lỗi type Community.

## 3. Danh sách UI (memap-frontend)

- [x] 3.1 [B/B5] Mở rộng DTO/client Community với topicName/bodyFormat và GET feed params topicId/type/sort/page/size, bỏ params rỗng, giữ URL cũ. Kiểm chứng: `npm.cmd test -- --run src/service/community.service.test.ts` PASS URL/params/envelope/cả hai sort, không dùng một request mỗi topic để gộp feed.
- [x] 3.2 [B/B5] Dựng Discussions feed theo community_ui: topic chips thật+All, type dropdown, thread rows/meta/source/count, một pager, New post và New topic cho teacher; route topic cũ vẫn hoạt động và Roadmaps giữ nguyên. Kiểm chứng: component/page test PASS cho lọc/reset page/teacher-student/loading-empty-error/response cũ/nội dung dài, không còn dữ liệu/chức năng giả Stitch, nhãn English theo bảng design.
- [x] 3.3 [B/B5] Thêm Most replied top5 toàn Community độc lập bộ lọc chính, guidelines tĩnh không link giả; refresh dữ liệu sau thao tác. Test riêng sidebar lỗi/rỗng/tải không phá feed, đúng sort=replies,size5. Kiểm chứng: `npm.cmd test -- --run src/features/community src/pages/community` PASS; bổ sung mô tả request sidebar/giới hạn query vào tài liệu change. Không sửa Navbar/footer.

## 4. Chi tiết UI (memap-frontend)

- [x] 4.1 [B/B5] Dựng chi tiết theo detail_post (R6 cập nhật hai cột), header/meta/bài gốc an toàn theo bodyFormat, nguồn AVAILABLE/UNAVAILABLE, reply PLAIN cũ trước, pager và Your reply ở cuối; bỏ các phần giả ngoài phạm vi. Kiểm chứng: test trang/component PASS cho PLAIN chứa HTML, HTML sanitize, nguồn private không name/description, reply400/lỗi giữ draft, phân trang, mine-only Edit/Delete; tài liệu change ghi reply vẫn text.
- [x] 4.2 [B/B5] Nối edit/delete vào modal chung sau5.1, giữ URL cũ/back-to-topic, source bỏ/null giữ và chuỗi rỗng gỡ, refresh count/sidebar sau thao tác. Kiểm chứng: test CommunityPages/CommunityComponents (hoặc test thay thế cùng scenario) PASS cho nguồn private cũ vẫn sửa được, đổi private mới bị từ chối, lỗi save/delete không báo thành công; không thay postType/topicId khi sửa.

## 5. Form và ảnh (memap-frontend)

- [x] 5.1 [B/B5] Tạo modal composer720px theo create_post với Topic/Post type lúc tạo, ẩn lúc sửa, Title200/Content10000/counters, focus trap/Escape/return focus, trạng thái empty/filled/error/saving giữ draft. TipTap chỉ toolbar D9, emoji Unicode24, code thường, escape PLAIN khi mở sửa; client mới gửi bodyFormat HTML. Kiểm chứng: test composer PASS keyboard/caret/toolbar/counters/entity/emoji/PLAIN không chạy HTML/cancel không ghi/lưu lỗi giữ nguyên dữ liệu; cập nhật mô tả format/tương thích trong docs khi apply.
- [x] 5.2 [B/B5] Xây validation/upload queue dùng chung toolbar Image và Images area: MIME-extension PNG/JPG/WEBP,5MB, tổng5 ảnh cả pending/existing, Retry/remove, giữ draft, không chèn external/base64/paste bypass, không xóa file storage. Mock upload dùng ObjectId 24 hex; ID sai (gồm UUID) phải Upload failed; chưa tuyên bố nối ảnh thật. Kiểm chứng: test composer/upload PASS mọi ranh giới MIME/extension/size/count, upload khi đóng modal, remove đồng bộ img/thumbnail, retry không upload lại file thành công; không thêm dependency.
- [x] 5.3 [B/B5] Nối ảnh ObjectId bằng storageService.upload không roadmapId, getAccessUrl trả tương đối; tham khảo roadmap-upload.ts để nối API_BACKEND_CONFIG.BASE_URL sau sanitize cho renderer/editor. Trước gửi chỉ đổi img src gateway do ứng dụng dựng khớp chính xác về tương đối rồi sanitize lại; Mongo/body API không lưu host. Kiểm chứng: unit/client/composer test PASS cho ảnh đã lưu hiển thị đúng gateway, mở sửa/chèn ảnh mới roundtrip giữ relative src, fixture body gửi không chứa BASE_URL, không nhân đôi prefix và sanitizer vẫn loại absolute/UUID/query/fragment/traversal/host ngoài/data:. Ghi kết quả unit riêng; upload/access và Mongo/browser thật kiểm tại7.3 khi được phép stack.

## 6. Hồi quy, cập nhật test/tài liệu và bàn giao

- [x] 6.1 [B/B5] Chạy hồi quy backend `./mvnw.cmd -Dtest="com/techmap/learning/**/*Test" test` sau khôi phục mutation, frontend `npm.cmd run type-check`, `npm.cmd run lint`, `npm.cmd test -- --run`, `npm.cmd run build` (node type-check riêng nếu app fail). Kiểm chứng: backend và test Community PASS,0 lỗi Community, ghi từng exit/số test/skipped và lỗi nền riêng; không tick vì chỉ compile/mock. Các test theo tính năng đã được viết/chạy tại nhóm1–5, nhóm này kiểm hồi quy rộng.
- [x] 6.2 [B/B5] Đối chiếu cuối CONTRACTS Community với DTO/API thực tế và ma trận bảo mật; cập nhật docs/implementation-plan/member-b/PHASE-04-REPORTS-COMMUNITY.md theo bằng chứng, chỉ tick B-P4-xx đủ điều kiện, giữ ghi chú browser/guest chưa nghiệm thu. Kiểm chứng: link tài liệu tồn tại, trường topicName/bodyFormat/source/format-default/caps/sort, ảnh ObjectId và relative/gateway URL đúng mã, không đổi CT-01/03/04/05; không ghi giả review A/C. Docs local-only, không commit.
- [x] 6.3 [B/B5] Viết HANDOFF.md theo AGENTS/VERIFICATION: file/lệnh PASS-FAIL-NOT RUN/số test/mutation/giới hạn/storage/orphan/roundtrip URL/việc manual, mục cần A/C review; chạy `openspec.cmd validate redesign-community-forum-ui --strict --no-interactive` tại repo tổng PASS. Kiểm chứng: báo cáo đủ evidence và tách baseline; thiếu stack/browser phải ghi rõ, không nâng mock/health thành E2E. Không archive.

## 7. Kiểm thử stack và trình duyệt (chỉ khi được cho phép)

- [x] 7.1 [B/B5] **Chỉ khi người dùng cho phép dùng stack local:** rebuild riêng roadmap-service, kiểm startup repository/index thật, qua gateway tạo fixture prefix community-forum-test- với teacher/student ở nhiều topic/type; kiểm recent/replies, hòa thời gian/id, size500, deleted, topic404, paging tĩnh, topicName/bodyFormat. Đọc Mongo qua repository/MongoTemplate thật và đối chiếu listIndexes/explain; ghi đầy đủ ID đã tạo, không sửa dữ liệu thật/b4-test. Kiểm chứng: API và Mongo cùng PASS, source chỉ public, student tạo topic403, non-author sửa/xóa403, GET/POST không token401; compile/mock không đủ tick.
- [x] 7.2 [B/B5] **Chỉ khi người dùng cho phép dùng stack local:** gửi ma trận HTML D8 qua gateway cho create/edit, đọc trực tiếp Mongo body/body_format rồi GET lại; test PLAIN thiếu body_format bằng fixture riêng trong test DB/collection biệt lập, không unset trường ở bản ghi người khác. Kiểm3reply-xóa1 còn2 thật, sửa HTML/title vẫn2, nguồn public→private không lộ metadata, reload còn dữ liệu. Kiểm chứng: Mongo và response đều sạch/đúng format/count, reply PLAIN, inventory IDs/lệnh/kết quả PASS; test mock không thay thế task này.
- [x] 7.3 [B/B5] **Chỉ khi người dùng cho phép dùng stack local:** upload PNG/JPG/WEBP test có prefix riêng, không roadmapId; kiểm fileId ObjectId 24 hex và public inline access. Lưu/reload/mở sửa ảnh phải hiển thị URL gateway từ BASE_URL sau sanitize; request gửi và Mongo phải chỉ có src tương đối full-match. Kiểm lỗi upload/Retry/remove/ID sai/5–6ảnh và file mồ côi sau hủy/xóa bài; ghi mọi fileId/topic/post/reply được tạo, không tự dọn. Phạm vi lượt08/11 theo yêu cầu người dùng: API/storage/Mongo và test component; thao tác browser thật kiểm riêng7.4. Kiểm chứng: storage thật/API/Mongo PASS, URL editor/Retry/remove bằng component PASS, browser7.4 NOT RUN; sanitizer vẫn loại UUID/query/fragment/traversal/host ngoài/data:; chưa chạy ghi NOT RUN, không dùng mock làm bằng chứng tích hợp.
- [ ] 7.4 [B/B5] **Chỉ khi người dùng cho phép dùng stack local:** browser E2E desktop/light cho danh sách→lọc→New post→chi tiết→reply→edit/delete; keyboard/focus/counters/errors/draft, HTML/PLAIN không thực thi, source unavailable, smoke dark/màn nhỏ không vỡ, Navbar/footer/Roadmaps giữ nguyên. Phần ảnh kiểm sau triển khai5.3 và cùng ca7.3. Kiểm chứng: log/ảnh hoặc báo cáo manual thật, PASS từng ca; chưa thao tác browser ghi NOT RUN và không tick toàn task, không dùng HTTP200 làm bằng chứng UI.

## Workflow follow-up

- Đã kiểm nhóm1–6, reviewR1–R5 và stack7.1–7.3 (API/storage/Mongo + component). Browser7.4 NOT RUN, chưa tick. Xem HANDOFF/LOCAL-STACK-REPORT và inventory31record; không giả reviewA/C.

- Đề xuất thứ tự apply:1→2→3→5.1→4→5.2/5.3→6 hồi quy; cập nhật tài liệu theo từng nhóm;7 chỉ sau cho phép, bổ sung báo cáo6.3 sau các lần kiểm thật. Hợp đồng ảnh ObjectId đã chốt; không cần chờ A xác nhận fileId trước5.3/7.3, vẫn giữ bước review A/C theo phạm vi.
- A review nguồn/storage/sanitizer/hợp đồng, C review không dữ liệu lớp/quyền; chỉ ghi nhận review khi có phản hồi thật. Không tự gửi tin nhắn bên ngoài hoặc tự nhận đã được duyệt.
- Propose hoàn tất khi artifacts đủ và strict validate PASS; dừng chờ yêu cầu apply mới. Không commit/push/merge/archive hoặc triển khai từ checklist này nếu chưa được giao.

## Review R6 — chi tiết hai cột

- [x] R6 [B/B5] Cập nhật D7/spec, breadcrumb/header toàn chiều rộng, shared thread card/author/global numbering, hai cột responsive, Thread info/Related roadmap/More topic dữ liệu thật, focus reply/counter và nút primary; giữ quyền/xóa/PLAIN/HTML. Kiểm chứng: Community tests, lint, build, type-check không lỗi mới; browser7.4 giữ NOT RUN.

Bằng chứng R6: 114/114 Community tests PASS; lint PASS0errors/14warnings nền; build PASS; type-check FAIL104lỗi nền ngoàiCommunity,0Community. Strict validate PASS. Browser7.4 NOT RUN. Chi tiết tại HANDOFF.md.

## Review R8 — danh sách Discussions

- [ ] R8 [B/B5] Chỉ đổi CSS/JSX Community: toolbar một hàng cuộn ngang, chip pill primary, thread hai phần/count giữa, pager số/rút gọn/Showing từ metadata API, Most replied có rank/icon và guidelines riêng, lưới2/3–1/3 dưới1024px một cột. Giữ quyền/loading/empty/error/Retry/stale response/reset page/route/refresh; không backend/API/hợp đồng/Navbar/footer/Roadmaps. Kiểm chứng: Community/pages/tabs/client test gồm1/5/20 trang đầu/giữa/cuối; lint/build/type-check0lỗi mới; so ảnh Stitch trên browser thật1440px light,375px và dark bằng nút theme app, không overflow/đúng tương phản. Chỉ tick đủ bằng chứng; ghi phần chưa kiểm trong HANDOFF.md.

R8: phần code và test đã xong; 121test PASS, lint0errors/14warnings nền, build PASS, type-check104lỗi nền/0Community, node type-check PASS. Chrome156 headless thật với API local:1440px light/375px, phân trang/lọc/keyboard PASS; Community không overflow. Dark kiểm bổ sung bằng DOM .dark, **NOT RUN đổi theme bằng nút app vì app không có nút này**; giữ R8 chưa tick. Header avatar tràn khoảng3px tại1440 là ngoài phạm vi, không sửa. 7.4 E2E đầy đủ vẫn NOT RUN/chưa tick. Xem HANDOFF và R8-browser/metrics.json.

## R9 — Roadmap tập trung public, Community dành cho Discussions

- [x] R9 [B tích hợp/A review] Tách public Roadmaps sang Dashboard dưới mục Public Roadmaps; Community mở Discussions ngay, giữ public search/preview/API/quyền/link detail/topic/post. Kiểm chứng: test PublicRoadmaps+Community/pages/tabs/client, lint/build/type-check0lỗi mới; browser báo riêng, không commit.

- [x] R10 [B] Fix đóng Create post: ×/Cancel/Escape bỏ nội dung ngay, không lưu/xác nhận draft theo quyết định mới; giữ bảo vệ khi submit, Escape Emoji/Link trước, Edit có xác nhận overlay ngoài vùng cuộn/focus trap. Kiểm chứng Community123testPASS (24composer), lint0errors/14warnings nền, buildPASS; browserNOT RUN lượt này.
