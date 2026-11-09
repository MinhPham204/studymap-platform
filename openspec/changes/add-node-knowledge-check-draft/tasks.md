Trạng thái apply 23/10/2026: 18/21 task; lượt này bổ sung Published thủ công theo D09, revision repository/realtime và transaction source fence, UI chọn nguồn/xuất bản và demo memory. Task 5.1 hoàn tất code + unit/mock/converter; 5.2–5.4 vẫn mở vì có tiêu chí DB/runtime/E2E thật chưa được phép chạy. D02/D09 CONFIRMED, D03 OPEN. Không có review A/C giả; không đổi nghiệm thu thành chỉ demo.

## 1. Planning và AI độc lập

- [x] 1.1 [B/B1; B-P1-01–03] Hoàn thiện/validate artifacts, phân biệt DTO thử với hợp đồng chưa duyệt và ghi phụ thuộc.
- [x] 1.2 [B/B1; phần B-P1-06–09] AI service: kiểu nội bộ bốn loại và semantic validator; unit test dữ liệu hợp lệ/sai schema không gọi provider.
- [x] 1.3 [B/B1; phần B-P1-06–10] AI service: generator dùng AIChatExecutor, prompt từ nội dung nguồn/độ khó, phân loại parse/timeout/provider; unit bằng executor mock.
- [x] 1.4 [B/B1; phần B-P1-10] Bỏ raw content logging ở AIChatExecutor, giữ retry hiện hữu và kiểm tra compile/test liên quan.

## 2. Draft orchestration qua port thử

- [x] 2.1 [B/B1; phần B-P1-04–05,11–14] Learning module: model immutable và service qua Source/Generation/Store port; kiểm tra teacher/owner, nguồn rỗng/đổi, validation và lỗi lưu; unit fake không DB, không Spring bean mặc định.

## 3. UI độc lập qua adapter

- [x] 3.1 [B/B1; phần B-P1-16–20] Component nhận adapter/context, chọn loại/độ khó, review/sửa/xóa/lưu/tải lại bốn loại; semantic theme/keyboard/labels; không gắn vào node thật hoặc gọi API chưa chốt.
- [x] 3.2 [B/B1; phần B-P1-19–21] Component tests bằng adapter giả: lỗi sinh/lưu/tải, dirty, nguồn đổi/response cũ và đủ bốn loại; không provider/backend thật.

## 4. Kiểm chứng và bàn giao phần độc lập

- [x] 4.1 [B/B1; phần B-P1-21,24] Chạy các test mới hai service và frontend, type-check/lint phù hợp; phân biệt lỗi baseline, không sửa test cũ để làm xanh.
- [x] 4.2 [B/B1; phần B-P1-25] Ghi evidence, cập nhật liên kết/checklist phase đúng kết quả và bàn giao phần còn thiếu; không nhận đã có review A/C.

## 5. Tiêu chí hoàn tất tích hợp B1 — không còn yêu cầu xác nhận A/C

Theo yêu cầu mới ngày 23/10, B tự quyết định và triển khai phần kỹ thuật B1, không chờ A/C đồng ý. Checkbox còn mở ở đây phản ánh chức năng/kiểm chứng chưa đủ, không phải thiếu approval. Mục 7 theo dõi code adapter đã làm trong đợt này; không thay nghiệm thu nguồn Published hoặc E2E thật.

- [x] 5.1 [B/B1; B-P1-04–05,11] Ghép nguồn Draft/Published thật và AI transport; xác minh roadmap owner, revision/writer realtime và source/write nhất quán. Đã code reader/snapshot Published insert-only D09, revision CAS repository và Redis watermark/counter, source fence + family/snapshot cùng Mongo transaction. Unit/mock/converter và Spring Data dispatch PASS; DB/concurrency server thật còn thuộc 5.4, không nhận đã flush toàn graph Yjs.
- [ ] 5.2 [B/B1; B-P1-12–15] Hoàn thiện schema/mapping riêng Quiz/FlashcardSet, draft Published, mặc định yêu cầu nullable ở mức bộ và mapping allocation; quản lý riêng tư/rỗng/replacement. Đã có Mongo adapter riêng và mapper embedded models; kiểm chứng DB/transaction/roundtrip thật vẫn NOT RUN theo ràng buộc người dùng, không approve/publish/giao bài B2/C2.
- [ ] 5.3 [B/B1; B-P1-16–20] Hoàn thiện entry node Draft/Published, reuse editor quiz/flashcard, API generate/review/edit/delete/save/reload/regenerate và demo server. Đã nối ContentView + HTTP client và QuestionEditor text mode cho MCQ/TF, SA/flashcard text review đúng model; Đã có Published picker/publication, hash gate node, demo memory và Vite HTTP smoke; chưa demo runtime/DB thật, không tự thêm màn lịch sử.
- [ ] 5.4 [B/B1; B-P1-22–24] Kiểm chứng trên hệ thống thử có source/version/DB thật khi người dùng cho phép. MockMvc đã kiểm tra request trực tiếp bằng role/owner trong controller/core, chưa chứng minh JWT/gateway/Mongo hoặc E2E. Không chờ approval A/C nhưng vẫn không chạy vào DB đang dùng.
- [x] 5.5 [B/B1; B-P1-24–26] B tự rà quyền/nguồn/lịch sử, ghi hợp đồng triển khai, cấu hình và giới hạn, bàn giao evidence; không yêu cầu A/C xác nhận theo chỉ đạo người dùng. B review C1 khi có đầu vào vẫn được giữ ở B-P1-26 riêng, không là điều kiện chặn code B1.

## 6. Delta độc lập qua stub theo yêu cầu apply 23/10

Các task này triển khai phần core/component đã chốt trong 5.1–5.3; không thay thế hoặc đánh dấu đạt các task tích hợp thật ở mục 5.

- [x] 6.1 [B/B1; phần B-P1-04–05,11–15] Core thử: SourceSnapshot chứa owner từ boundary server, kiểm tra owner trước/sau sinh; projection quiz/thẻ riêng cùng lần sinh/nguồn và mặc định yêu cầu nullable; regenerate bản mới và port thay thế nguyên tử/CAS giữ record cũ. Unit fake kiểm tra mất quyền/nguồn đổi, Published V1, lỗi lưu, stale/concurrent replacement, draft rỗng; không DB/API/schema Mongo.
- [x] 6.2 [B/B1; phần B-P1-16–21] Component qua client thử: nhóm quiz/thẻ riêng trong review; regenerate gửi ID bản cần thay thế, xác nhận dirty, chỉ nhận bản mới hợp lệ sau thành công; lỗi giữ bản cũ và chỉnh sửa, lưu/tải draft rỗng. Component test bằng adapter giả; không mount node hoặc gọi backend.
- [x] 6.3 [B/B1; phần B-P1-21,24–25] Chạy unit/component/type-check/lint phù hợp, phân biệt baseline; cập nhật phase/checklist/evidence và ghi rõ CT/môi trường còn chờ, không tự xác nhận review.

## 7. Adapter/API/UI cho node hiện có — theo yêu cầu không chờ A/C

- [x] 7.1 [B/B1; phần B-P1-04–05,11–15] Viết source adapter chỉ đọc node đã lưu và fingerprint B1 rõ giới hạn; Mongo private family CAS giữ record cũ, mapper dùng Quiz/Question/Option/FlashcardSet embedded riêng. Unit repository/Mongo mocks kiểm tra owner, nguồn đổi, Published fail closed, mapping và một lần ghi conditional; không DB thật.
- [x] 7.2 [B/B1; phần B-P1-06–14,22] Viết controller CRUD/source/latest/regenerate dùng token, AI internal endpoint yêu cầu teacher JWT + service key và HTTP transport server-to-server. MockMvc/HTTP server/executor mocks kiểm tra quyền, nguồn/sửa rỗng/lỗi, cấu hình thiếu không gọi provider; không Spring context/network thật.
- [x] 7.3 [B/B1; phần B-P1-16–21] Nối node entry trong ContentView và shared axios client, lấy source/latest từ server, mở lại draft đã lưu, không tự generate khi mở; reuse QuestionEditor text mode và mapper option text → ID; test quyền/retry/lỗi/mapper/mode bằng mock, giữ component tests. Không giả Published từ public scope hoặc thay dữ liệu editor chưa lưu bằng dữ liệu client.
- [x] 7.4 [B/B1; phần B-P1-24–25] Chạy checks phù hợp, ghi lỗi mới/baseline, hướng dẫn cấu hình và evidence mới; giữ rõ DB/provider/JWT/gateway/E2E chưa chạy, Published/writer còn thiếu.

### Phụ thuộc kỹ thuật và giới hạn còn lại (không phải approval A/C)

- Đã code Published thủ công D09 và writer counter; hash chỉ là backstop/gate node. Transaction cần Mongo replica set/cluster hỗ trợ, không fallback standalone; rollback/concurrency trên server thật chưa chạy. Không có RPC flush toàn graph Yjs; xuất bản snapshot bản đã lưu server. Snapshot B1 không thay file retention/reader learner/restore/compare A2.
- API/status/private mapping hiện do B triển khai theo yêu cầu người dùng, không ghi giả đã được A/C review. Mapping yêu cầu allocation, quyền người giao khác người tạo và policy lịch sử/stale đầy đủ thuộc phần sau; không tự mở rộng B2/C2.
- DB test riêng/vòng đời dọn dữ liệu và tài khoản thử chưa xác định. Ràng buộc chưa chạy DB/provider thật, seed/migration/integration/E2E vẫn có hiệu lực; không biến thiếu approval thành quyền chạy hệ thống thật.
- D03 vẫn OPEN cho B2; D02 không còn là blocker nghiệp vụ. Yêu cầu apply tiếp đã được nhận ngày 23/10; chỉ mục 6 dùng stub, không mở task tích hợp khi thiếu đầu vào.

## 8. Kết quả lượt Published/realtime (không mở rộng hoặc thu hẹp tiêu chí DB)

| Task còn lại đầu lượt | Code/kiểm chứng đã bổ sung | Trạng thái nghiệm thu |
| --- | --- | --- |
| 5.1 | Reader Draft/Published, snapshot thủ công D09, writer CAS/saveAll, Redis stream watermark, transaction source fence; unit/mock/converter/Spring Data dispatch | Đã hoàn tất code và kiểm chứng độc lập; kiểm chứng server thật được theo dõi 5.4 |
| 5.2 | Published dùng chung private family/mapping, mặc định cấp bộ null, replacement giữ record cũ; Mongo converter và transaction marker tests | Chưa đóng: DB roundtrip/transaction thật NOT RUN; allocation runtime vẫn ngoài B1 |
| 5.3 | Node source/version picker, publish confirm, hash gate local/server, API version/latest; demo memory không auth/DB/provider và React tests, Vite smoke | Chưa đóng: demo ứng dụng qua backend/DB thật NOT RUN; demo memory không thay điều kiện này |
| 5.4 | Hướng dẫn thử và liệt kê điều kiện môi trường, fixture unit/UX để thử độc lập | Chưa đóng: người dùng vẫn cấm DB/provider thật, JWT/gateway/realtime/E2E NOT RUN |

Chỉ task 5.1 chuyển checkbox sau khi code và test đúng đầu ra. Không đánh dấu 5.2–5.4 chỉ vì code/fixture đã có. Xem evidence mới nhất và docs/implementation-plan/member-b/B1-UI-TEST.md.

## 9. Sửa lỗi quyền Generate runtime — 26/10/2026

- [x] 9.1 [B/B1; B-P1-22–25; reviewer A/C] Chuẩn hóa realm role ở AI service, giữ teacher/service-key guard; trả 403 cho AccessDenied và truyền lỗi quyền qua AI transport; test method-security proxy và HTTP mock, cập nhật evidence, không provider/DB thật.

## 10. Kiểm chứng trên stack Docker local — 06/11/2026 (owner B; chưa có review A/C)

Môi trường: Docker local, Mongo `rs0` PRIMARY, gateway :8090, Keycloak cũ :8080, AI provider thật (3 lần sinh, mỗi lần 1–2 loại, EASY). Dữ liệu thử: roadmap demo `local-accounts-v1-d32b463f-course-2` (node-2) và `...-teacher-draft` (node-2); fixture `[B1 AI Test]` đã mất khi reset DB nên không dùng. Khóa nội bộ `app.knowledge-check.internal-api-key` hai phía khớp (so hash, không in giá trị).

| Mục | Kết quả | Chi tiết |
| --- | --- | --- |
| Quyền JWT qua gateway (`GET /roadmap/learning/api/v1/knowledge-check/source`) | PASS | không token 401; student-test 403; teacher-test chủ roadmap 200; node không tồn tại 404; draft không tồn tại 404; student đọc draft của teacher 403 |
| Sinh thật JWT→gateway→roadmap-service→AI→provider→Mongo | PASS | 200, ~6,3s; MCQ + FLASHCARD bám nội dung node; sinh từ nguồn PUBLISHED trả `kind=PUBLISHED` |
| Lưu / tải lại | PASS | `PUT` 200, `editRevision` 0→1; `GET` trả đúng bản sửa; lưu bản rỗng 200 |
| Regenerate = thay thế giữ bản cũ | PASS | Mongo `KnowledgeCheckDraftFamily`: bản cũ `SUPERSEDED` + `replacedBy` trỏ bản mới; bản mới `ACTIVE`, đã map sang Quiz embedded; đọc bằng ID cũ trả `DRAFT_REPLACED`; `latest` trả bản mới |
| Xuất bản snapshot thủ công (D09) | PASS | `POST /versions` 200, bản ghi insert-only ở `RoadmapPublishedVersion`; `RoadmapPublishedCurrent` không bị đổi |
| Published tách khỏi Draft | PASS | đổi nội dung node Draft (đã khôi phục, hash gốc khớp): revision Draft đổi, revision Published giữ nguyên |
| Nguồn đổi | PASS | `PUT` và `regenerate` với nguồn cũ trả 409 `SOURCE_CHANGED` |
| UI trong ứng dụng (5.3) | NOT RUN / BỊ CHẶN | `/materials` không còn trong `AppRoute.tsx` (tài liệu ghi còn). Editor `/roadmap/edt/<id>` với roadmap seed mở ra "Untitled Roadmap" + "Saving Draft…" + hộp thoại baseline (Yjs rỗng, lỗi đã biết của A); đã bấm "Leave editor", RoadmapDraft/RoadMap không đổi (3 draft, 8 node). Trang xem không mở panel node cho teacher |
| Chưa chạy | NOT RUN | teacher không phải chủ roadmap (chỉ có 2 tài khoản test); rollback khi nguồn đổi đồng thời; chuỗi Yjs→Redis→Mongo→Published; node nguồn rỗng (fixture node 07/08 đã mất); retry/timeout AI; đơn vị lớn/tải |

Lưu ý: một lần `PUT` 400 `INVALID_REQUEST` trong lượt thử là do script `sed` dựng JSON sai; chạy lại bằng client Node cho 200. Không coi là lỗi sản phẩm.

Bản ghi thử đã tạo (để dọn khi cần, không xóa hàng loạt): `KnowledgeCheckDraftFamily` `fa78bc5e-91e8-420d-a81e-a370ddeb4e39`, `10b021d7-edaf-4f1e-b87d-4cd2072a125c`, `47eb614a-0b1c-4a30-9273-425d9b6a17d2`; `RoadmapPublishedVersion` `ad41d8d4-9008-48ca-b8f9-b6d54d61636a` (roadmap teacher-draft).

Đánh giá: 5.2 và 5.4 có bằng chứng thật cho API/Mongo/JWT/gateway nhưng thiếu các ca NOT RUN ở trên; 5.3 chưa đóng vì phần UI chưa chạy được. Chưa đổi checkbox 5.2–5.4.

### Thay đổi dữ liệu tạm cho lượt thử UI 5.3 (06/11/2026)
Roadmap tạo qua UI trả 402 vì teacher-test ở gói FREE tổng hợp (3 roadmap, đã có 5 demo). Theo lựa chọn của người dùng, chèn gói PRO tạm vào Mongo local DB `payment`, collection `tbl_subscriptions`, `_id=b1-test-pro-teacher-test` (trước đó teacher-test không có bản ghi nào). Hoàn tác: `db.getSiblingDB("payment").tbl_subscriptions.deleteOne({_id:"b1-test-pro-teacher-test"})`. Một lần chèn nhầm vào DB `payment-db` đã xóa ngay (không còn bản ghi). Chỉ dữ liệu local, không phải thay đổi cấu hình payment-service.

### Kết quả thử UI trên roadmap tạo qua giao diện — 06/11/2026
Roadmap `[B1 UI TEST] Java co ban` (id `6aed9279d654f9f742715e71`, owner teacher-test) tạo bằng UI, thêm 1 node và nhập nội dung trong editor.

| Bước | Kết quả |
| --- | --- |
| Tạo roadmap qua UI | PASS sau khi nâng gói tạm (lần đầu 402 do gói FREE giới hạn 3). Gói PRO tạm đã xóa, teacher-test về FREE |
| Editor roadmap mới | PASS (khác roadmap seed: tiêu đề/canvas đúng, thêm node, nhập nội dung, "Auto-saved") |
| Realtime Yjs → Redis → Mongo | **FAIL (lỗi ngoài B1, thuộc A)**: Hocuspocus đẩy `DOCUMENT_UPDATED` (1 node) lên Redis Stream nhưng Mongo `RoadmapDraft`/`RoadMap` vẫn 0 node. Log roadmap-service: `IllegalArgumentException: Missing trusted Redis stream id` lặp lại. Nguyên nhân: `RoadmapDocumentSyncService` bắt buộc `_streamId`, còn `RedisStreamConsumerConfig.processAndAcknowledge` không thêm `message.getId()` vào event; chỉ `EmbeddingPendingStreamRecovery` thêm. Cũng có trên `origin/main`. Chưa sửa, chờ A |
| Workaround để thử tiếp | Ghi tay node (đúng `nodeId` và HTML editor đang giữ) vào `RoadMap.nodes`; chèn `RoadmapPublishedCurrent` (`_id` kiểu ObjectId, `migrationId=local-b1-ui-test-published-v1`) vì trang xem chỉ đọc Published. Nội dung node vì thế **do seed, không do realtime**. Không chèn `RoadmapPublishEvent` |
| Mở panel node (trang xem) → Create Quiz → AI-assisted | PASS: nguồn "Current lesson (Draft)" nạp đúng roadmap/node |
| Sinh qua UI (Easy; MCQ, True/false, Short answer × 1) | PASS: 3 câu bám nội dung bài, "Draft saved automatically" |
| Sửa và Save changes | PASS: Mongo `KnowledgeCheckDraftFamily` `8a76877a-47b1-4e7b-868b-c4b50ff6abee` `editRevision=1`, câu có chuỗi sửa, đã map sang Quiz embedded 3 câu |
| Tải lại | PASS: Node Quizzes → AI drafts → Saved drafts (1) hiện bộ 3 câu với câu đã sửa. Mở lại modal luôn về bước Configure, không tự nạp/sinh |
| Không chạy | Continue to publish / duyệt / phát hành cho learner (ngoài phạm vi B1); regenerate trong UI; nguồn Published trong UI; node nguồn rỗng; teacher không phải chủ |

Bản ghi thử thêm: `KnowledgeCheckDraftFamily` `8a76877a-47b1-4e7b-868b-c4b50ff6abee`, `RoadmapPublishedCurrent` `6aed9279d654f9f742715e71`. Xóa bản Published thử: `db.RoadmapPublishedCurrent.deleteOne({_id:ObjectId("6aed9279d654f9f742715e71"), migrationId:"local-b1-ui-test-published-v1"})`.

Đánh giá cập nhật: 5.3 có bằng chứng UI thật cho sinh/sửa/lưu/tải lại; điều kiện "nguồn node đến từ editor realtime" chưa đạt do lỗi `_streamId`. Chưa đổi checkbox 5.2–5.4.
