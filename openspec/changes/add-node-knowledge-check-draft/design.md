# Design

## Context

B1/F03, owner B, reviewer A và C review quyền; người dùng cho phép triển khai không cần xác nhận A/C. Chưa ghi nhận review thực tế. Truy vết B-P1-01–25; B review C1 (B-P1-26) là bàn giao riêng. D02 và D09 CONFIRMED ngày 23/10/2026, D03 và các quyết định khác còn OPEN theo DECISIONS. Không chạy DB/provider thật, seed/migration, commit/push/deploy/archive.

## Goals / Non-Goals

Goals: sinh MCQ/TF/SA/flashcard từ văn bản node, nguồn Draft revision hoặc Published bất biến, validate AI, quản lý draft riêng tư, revision ở writer hiện hữu, source/write transaction, UI node và kiểm thử mock/fixture. D09 cho phép bổ sung thao tác owner xuất bản roadmap đã lưu thành snapshot riêng.

Non-goals: approve/publish assessment, chấm SA, làm bài B2, allocation C2, Community, video gate, restore/compare/cutover, pin/xóa file phiên bản, OCR/file/link extraction. Không đồng nhất PUBLIC với Published hoặc gọi demo memory là E2E. Không tự chọn D01/D03/D08/D14/D15; không sinh lịch sử giả cho dữ liệu cũ.

## Decisions

1. **Service hiện hữu và nguồn server.** Learning nằm trong roadmap-service, đọc RoadMapRepository cùng service; AI không truy cập Mongo roadmap. Controller lấy identity/teacher từ token, không nhận owner/text từ browser. Chỉ chủ roadmap sinh, chỉ người tạo quản lý draft; VIEW/EDIT/role teacher đơn lẻ không cấp quyền B1.
2. **Revision toàn roadmap.** RoadMap thêm sourceRevision nullable cho legacy. Fragment RoadMapRevisionWriter override save/saveAll, create bắt đầu 0, update CAS kỳ vọng null hoặc counter hiện tại rồi tăng 1; mismatch lỗi conflict, không upsert/retry ghi đè. Mọi node/metadata write qua các đường save hiện hữu đều tăng counter; thay node khác/metadata cũng có thể làm stale. Consumer giữ targeted update, thêm sourceRevision cùng update và numeric Redis stream watermark (millis, sequence), bỏ qua duplicate/out-of-order. Stream ID do consumer chèn từ Redis message, không tin timestamp producer. Không tháo Yjs/Redis hoặc migration.
3. **SourceRef.** Draft: `draft-r<N>:b1-content-sha256:<hash>`, versionId null; legacy chưa counter dùng draft-rlegacy. SHA-256 của raw HTML, còn prompt chỉ lấy plain text đã bỏ script/style/iframe/tag và decode HTML entities. Counter phát hiện ABA qua writer mới; hash bổ sung đối chiếu HTML node trong UI. Token fingerprint-only từ client cũ không được chấp nhận như ref mới, phải tải lại.
4. **D09: snapshot thủ công.** RoadmapPublishedVersion insert-only với UUID, roadmapId/owner, name/description, nodes/edges/resources inline, sourceRevision và UTC publishedAt. Owner bấm xuất bản toàn bộ bản đã lưu trên server; không tự xuất bản hoặc đổi scope. Ref Published là `published:<versionId>` và versionId tương ứng. Đọc node từ snapshot, kiểm tra owner ở roadmap hiện hành; không dùng node Draft để lấy nội dung Published, kể cả node Draft bị xóa. Draft/V2 không sửa V1. Chỉ metadata phiên bản được list cho owner; không thêm reader learner hoặc vòng đời file trong B1.
5. **Nhất quán nguồn/ghi.** KnowledgeCheckSourceTransactions dùng MongoTransactionManager/TransactionTemplate: conditional fence ghi vào roadmap theo owner/not-deleted và (Draft) node/revision, rồi insert/replace family hoặc Published trong cùng transaction. Root writer chạm cùng document nên write conflict ngăn chấp nhận nguồn stale. Boolean CAS thất bại đặt rollbackOnly; exception rollback; không giữ transaction trong lúc đợi AI. Cần replica set/cluster hỗ trợ transaction, không fallback ghi rời trên standalone. Unit/mock chỉ kiểm tra query, dispatch và transaction marker, chưa chứng minh server rollback/concurrency.
6. **Private draft family.** KnowledgeCheckDraftFamily có family revision và records embedded. Quiz/Question/Option và FlashcardSet/Card reuse riêng, visible=false, default yêu cầu nullable ở mức bộ theo D02; không thêm cờ từng item, không ghi learner collections. Regenerate tạo UUID mới, giữ old SUPERSEDED/replacedBy cùng CAS một family. Lỗi sinh/ghi không thay old. Xóa hết item vẫn lưu rỗng. BSON limit trả lỗi, chưa có policy retention/chia kho. Allocation mapping ở tài liệu CT-03, runtime B2/C2 ngoài B1.
7. **AI transport.** Giữ AIChatExecutor/prompt/validator hiện hữu; internal endpoint trong context /ai cần teacher JWT và X-Knowledge-Check-Key riêng. Learning forward JWT/key, connect 5s/read 60s; UI timeout generation 75s. Thiếu config không gọi provider. AI nhận snapshot plainText/roadmap/node/revision, learning gắn item UUID và metadata; validation schema/semantic/đủ loại, timeout/error rõ, không raw content/token logging. Tests executor/HTTP mocks.
8. **UI node.** ContentView gắn owner-gated entry. Chọn Draft/Published, xuất bản nguồn thủ công có confirm, source/latest từ shared axios; không auto generate khi mở. MCQ/TF reuse QuestionEditor mode text và mapper answer text→option ID, SA/flashcard text review riêng. Dirty/error giữ chỉnh sửa, confirm đổi nguồn/tạo lại/tải lại nguồn. Hash raw HTML local phải khớp server trước tạo/lưu/xuất bản Draft. Đây là gate node, không RPC flush hoặc ACK toàn graph Yjs; UI yêu cầu lưu/chờ, xuất bản chỉ snapshot dữ liệu đã lưu trên server. Published bỏ qua so HTML Draft local. Server vẫn kiểm tra lại source/quyền trước/sau AI và ở transaction fence.
9. **Trang thử độc lập.** knowledge-check-demo.html chỉ development, entry riêng không import app bootstrap/axios/Keycloak, fixture memory và lỗi mô phỏng, reload xóa dữ liệu. Không đưa demo vào route production. Hướng dẫn B1-UI-TEST.md phân biệt demo với app thật.

## API triển khai B1

Prefix gateway `/roadmap/api/v1/knowledge-check`; controller trong servlet `/road-map` nhận `/api/v1/knowledge-check` và alias `/learning/api/v1/knowledge-check`. Response dùng learning ApiResponse code 1000/result; lỗi code 1031/message reason an toàn. Writer roadmap conflict dùng code 1032/HTTP 409 qua shared handler.

- GET `/source?roadmapId=r&nodeId=n[&versionId=v]`; GET `/drafts/latest` cùng query.
- GET `/versions?roadmapId=r` → metadata `{versionId,publishedAt,draftRevision}[]`; POST `/versions` với `{source:<Draft SourceRef>}` → metadata snapshot mới.
- POST `/drafts`, POST `/drafts/{id}/regenerate`: `{source,types:[MULTIPLE_CHOICE,TRUE_FALSE,SHORT_ANSWER,FLASHCARD],difficulty:MEDIUM}`.
- GET/PUT/DELETE `/drafts/{id}`; PUT `{source,items}`. Generate/regenerate response draft riêng có items/source/owner/status/editRevision; frontend không gửi owner.
- MCQ/TF item `{id,type,prompt,answer:optionId,explanation,options:[{id,text,correct}]}`; MCQ 2–6 lựa chọn/1 đúng, TF đúng 2/1 đúng. SA/flashcard `{id,type,prompt,answer,explanation,options:[]}`; flashcard dùng prompt/answer làm front/back.
- HTTP 403 FORBIDDEN, 404 NOT_FOUND, 409 SOURCE_CHANGED/CONFLICT/DRAFT_REPLACED, 400 SOURCE_EMPTY/INVALID_REQUEST/INVALID_CONTENT, 504 AI_TIMEOUT, 503 AI_UNAVAILABLE/SOURCE_UNAVAILABLE, 502 INVALID_AI_RESPONSE/GENERATION_FAILED, 500 STORE_FAILED. Không phản hồi raw lỗi DB/provider.

## Verification / giới hạn

Unit/mock/converter/MockMvc/React test không mở Spring context/DB/provider; Spring Data repository factory test kiểm tra dispatch fragment trong bộ nhớ. Vite dev smoke chỉ HTML/module transform, không browser visual QA. Type-check app còn baseline 82; không giảm strictness hoặc sửa unrelated source.

DB roundtrip thật, transaction rollback/concurrency, JWT/gateway, chuỗi Yjs→Redis→Mongo và demo ứng dụng thật giữ NOT RUN theo ràng buộc người dùng. Task 5.2–5.4 không được đóng chỉ nhờ fixture. Xem evidence.md và B1-UI-TEST.md. Không dùng snapshot B1 để xác nhận toàn bộ A1/A2 hoặc F03/B2 đã xong.

## Runtime authorization — 26/10/2026

AI service chuẩn hóa realm roles thành ROLE_ + uppercase (giống roadmap-service), bỏ role không hợp lệ và không cấp quyền khi thiếu realm_access. Giữ hasRole('TEACHER') và service key độc lập. AccessDenied trả 403/code 4001, không đi qua handler 500; AI transport ánh xạ upstream 401/403 thành FORBIDDEN an toàn. Test dùng JWT giả qua converter production + method-security proxy, MockMvc và HTTP mock; không xác nhận JWT/gateway thật.
