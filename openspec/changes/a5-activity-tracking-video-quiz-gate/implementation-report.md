# Báo cáo triển khai A5 — Activity Tracking & Video Quiz Gate

Ngày xác minh: 07/11/2026. Change: `a5-activity-tracking-video-quiz-gate`. Repo bị tác động: OpenSpec root, `docs`, `roadmap-service`, `memap-frontend`, `storage-service`. Không chạy migration trên database thật, không commit/push/deploy/archive.

## Đã triển khai

- Backend lưu `ResourceStudyState`, `ResourceStudySession`, `ResourceStudyEvent` với index duy nhất theo người học/scope/resource/revision, session và event retry. Identity được resolve phía server từ Published/current hoặc snapshot legacy; allocation và self-study độc lập.
- API learner evidence/session, cập nhật vị trí PDF, reached-end, xác nhận tài liệu, hoạt động và video pulse. PDF/nội dung app yêu cầu reader tới cuối rồi bấm xác nhận; DOCX/link ngoài lưu `SELF_CONFIRMED`; video chỉ hoàn thành từ coverage phía server.
- Thời gian active dựa trên clock backend, ghép khoảng không chồng; pulse video kiểm tra sequence, thời gian, player state, visibility/focus, seek, duration MP4 lấy từ storage metadata. Publish thay resource tạo revision mới; không ghi đè evidence cũ.
- Cấu hình `requiredVideoResourceIds` cho Draft/Published attachment và class placement; mỗi video yêu cầu độ phủ `coveredMillis * 3 >= durationMillis * 2`. Gate nằm trước hai luồng tạo Quiz Attempt; lỗi HTTP 409, code 3529. Tự học được hỗ trợ qua Published attachment; Quiz không gate giữ hành vi cũ.
- Frontend React/Vite có PDF reader, node-content reader, HTML5 video player, resource-study client và UI chọn video bắt buộc. DOCX/link ngoài hiện xác nhận thủ công; nguồn ngoài/không đo được không chọn làm gate. Thêm API read-only tổng hợp D11 theo allocation/node có teacher-owner authorization; response chỉ gồm learner còn trong roster và union interval qua resources.
- Storage-service bổ sung đọc duration MP4 `mvhd` từ file để backend dùng metadata do server xác thực.
- D04/D05 và phần A5 của D11 được cập nhật trong `docs/implementation-plan/DECISIONS.md`. D11 dashboard inactive/abandoned vẫn OPEN.

## Kiểm tra đã chạy

| Phạm vi | Kết quả | Chi tiết |
| --- | --- | --- |
| Backend targeted A5 hiện tại | PASS | Recompiled changed tests and ran the targeted A5 suite: 33 tests, 0 failures/errors/skips; isolated Mongo replica set on port 27029. Includes 3 parameterized HTTP cases (below/exactly/above 2/3) against both start routes using real `QuizAttemptServiceImpl`. Covers D11 roster/owner/overlap, independent placement configuration, missing allocation fail-closed, removed video, multiple videos, revoked allocation, no attempt on gate rejection, Quiz without a configured gate still starts without reading video evidence, and quiz scoring does not write study evidence. |
| Teacher grading isolation | PASS | `AssignmentSubmissionServiceImplTest.gradeSubmission_marksSubmissionAsGraded`: 1 of 12 test cases now verifies grading saves only the submission and makes no `MongoTemplate` writes; full class 12/12 PASS. Source audit finds A5 state/event writes only in `ResourceStudyService`, not a parallel DONE writer. |
| Backend targeted A5 trước lần chạy mới | PASS (đã thay bằng kết quả mới) | Kết quả cũ 23 tests không còn là số liệu hiện hành. |
| `roadmap-service ./mvnw.cmd test` (chạy lại 07/11/2026, Mongo/Redis cô lập) | FAIL ở test compilation | Maven biên dịch được 441 main source nhưng dừng tại 2 lỗi overload mơ hồ ở `AdminRoadmapOverviewServiceIT.java:66,92` (`AdminRoadmapOverviewService.search` nhận `null` khớp enum hoặc String). Suite không bắt đầu chạy; lỗi ngoài A5. Full run trước trên checkout trước đó từng chạy 334 test với 3 failure, 1 error, 38 skipped; kết quả lịch sử không thay thế run hiện tại. |
| Frontend A5 Vitest hiện tại | PASS | 7 files, 18 tests: client, PDF resume/reader and DOCX, teacher preview without learner tracking, HTML5 seek/heartbeat/hidden tab/retry/resume/unsupported source, node content, gate editor, Quiz UI blocked until server returns an attempt. |
| Frontend full Vitest (chạy lại sau tất cả test A5 bổ sung) | FAIL | 62 files passed, 4 failed; 8/245 tests failed. Lỗi: ClassActivityPlacementPanel (2), ResourceNode storage URL expectation (1), ContentView.history selectors (3), ResourceProperties selector (2). A5 focused suite PASS 18/18. |
| Frontend type-check (chạy lại sau sửa fixture) | FAIL, baseline diện rộng | `npm.cmd run type-check` exit 2, 82 TypeScript errors trong module ngoài A5. Không còn lỗi tại `ResourceStudyReader`, `TrackedVideoPlayer`, `VideoGateEditor`, `LearningKitPanel`, `NodeContentStudy`, hoặc resource-study clients/tests. |
| Frontend lint | PASS có cảnh báo | Full lint exit 0, 12 warnings, 0 errors. Lint các file changed cũng exit 0 (3 warnings). |
| Frontend build | PASS | `npm.cmd run build` chạy lại sau D11 API/client và PDF resume test, exit 0; cảnh báo Keycloak logo chưa resolve tại build-time và chunk lớn >500 kB. |
| Storage duration parser | PASS | Sau clean, `./mvnw.cmd clean -Dtest=Mp4DurationReaderTest test`: 2/2 PASS. |
| Storage full suite | FAIL | Full test trước clean: 46 tests, 10 errors tại MinIO/config/mocks và class parser chưa được build do build state; targeted clean parser test hiện PASS. Cần phân loại/fix suite storage riêng. |
| Teacher → Publish → learner UI/API end-to-end | NOT RUN (đã thử thiết lập môi trường cô lập) | Không ghi vào stack dùng chung. Dựng được project Docker riêng `studymap-a5e2e` với Mongo replica set, Redis, RabbitMQ, MinIO, Keycloak, Storage và Admin; `roadmap-service` chạy với Mongo/Redis/Rabbit cô lập, cùng payment stub cục bộ. Teacher test tạo được category và roadmap qua API; đọc Draft qua API trả 200. Gateway health và Keycloak JWKS trả 200, nhưng gateway kiểm tra trạng thái tài khoản qua Profile; Profile cô lập chưa chạy do build lỗi ở baseline ngoài A5 nên downstream request trả 503. Direct API xác nhận quiz cần node có thật (node test giả bị 404), vì vậy chưa đủ tiền đề để chạy đủ Publish → learner → Quiz. UI tải trang chủ nhưng Keycloak từ chối redirect `127.0.0.1:5173` chưa có trong allowlist; chưa chạy được learner UI. Không đánh dấu E2E đạt. Môi trường có test users `a5-teacher`/`a5-student`, roadmap `6aeef1c6e6bc747d1bb46a52` và category `6aeef1057fcc6f2a2687517f`, chỉ trong DB cô lập. |

## Việc còn mở

1. Task 1.3 và 4.3 cần B review Quiz Attempt/client và C review allocation/placement/D11. Tài liệu API `docs/roadmap-service/A5_ACTIVITY_EVIDENCE_API.md` đã đối chiếu controller/service/entity; UI test xác nhận server gate trước khi mở Quiz; reviewer chưa xác nhận. Không tự ghi review thay B/C.
2. Task 2.4 đã được xác minh: allocation/node API trả evidence/lastActiveAt; Mongo test covers quyền lớp, roster hiện hành và interval chồng; quiz score test không gọi `ResourceStudyService`; teacher assignment grading test không ghi qua MongoTemplate; source audit không tìm thấy writer `ResourceStudyState` ngoài A5 service. Consumer C review vẫn nằm ở task 1.3.
3. Tasks 3.1–3.3 đã được kiểm tra bằng focused Vitest: reader short PDF/manual completion, saved offset across sessions, allocation/self-study, API failure, teacher preview, tracking pause/seek/hidden-tab/retry/resume, unsupported external/non-MP4 sources. Task 4.3 có thêm 2 Quiz UI provider tests. Lint PASS; full type-check FAILs on 82 unrelated errors, with no A5-path errors.
4. Tasks 4.1–4.2 đã được kiểm tra. Gate tests cover Published/placement, distinct allocations for reused Quiz, missing allocation context fail-closed, removed/unsupported video, below/exact/above 2/3 at both start HTTP routes, multiple videos, legacy route and revoked allocation; gate rejection leaves attempt unsaved.
5. Task 5.1 E2E chưa chạy; phần dựng stack cô lập và smoke API được ghi chi tiết trong bảng nhưng không thay cho hành trình E2E yêu cầu. Task 5.2 đã chạy và ghi nhận kết quả, nhưng quality gates chưa xanh: full Maven dừng ở hai compile errors ngoài A5; full frontend Vitest có 8 lỗi regression ngoài A5 và type-check có 82 lỗi ngoài A5. Full Spring suite đã được chạy lại với Mongo/Redis cô lập, không dùng listener trên `localhost:27017`.

Do đó A5 đã có implementation đáng kể nhưng change chưa đủ điều kiện đánh dấu hoàn thành hoặc archive. Task 5.2 được đánh dấu x vì các lệnh đã chạy và kết quả/baseline đã cập nhật; dấu x không khẳng định các suite lỗi đã PASS. Review B/C và E2E vẫn để mở.

## Cập nhật triển khai — 26/11/2026

Phần dưới cập nhật riêng chính sách video theo quyết định mới trong D04. Các số liệu ngày 07/11 phía trên là lịch sử; video interval/2⁄3 trong phần đó không còn là contract hiện hành. PDF/D05 và phần D11 chưa chốt được giữ nguyên.

- `roadmap-service`: video progress hiện lấy từ `ResourceStudyState.maxWatchedMillis`, pulse chỉ nối đúng frontier, dùng CAS, 1x và server clock; backend tự ghi `VIDEO_SEQUENTIAL`/`completedAt` ở 80%. Quiz gate kiểm tra cả `completedAt` và frontier đúng scope. Generic complete/reached-end không hoàn thành video. First pulse được tính từ segment phát để thời gian chờ bấm Play không bị tính là học.
- `memap-frontend`: `TrackedVideoPlayer` phát native Storage URL thay vì tải Blob, xin media cookie trước khi phát, resume từ frontier, hạn chế seek trước completion, retry cùng event ID/sequence, dừng phát sau 30 giây không ACK, hidden pause/blur tiếp tục phát và dừng polling heartbeat sau completion. Có test UI tiếng Anh.
- `storage-service`: endpoint cấp cookie HttpOnly, file-scoped, TTL ngắn; token HS256 có purpose/file claim được xác thực bằng secret cấu hình, chỉ cho phép ở GET `/access`. Mỗi Range request vẫn chạy authorization file hiện có. Credentialed CORS dùng allowlist tường minh khớp với Gateway (kể cả admin origin), không dùng wildcard; `MEDIA_COOKIE_SECURE` bật mặc định và compose dev override cho HTTP local. Tests kiểm tra token, cookie, resolver, CORS allowlist, Range 206/416 và từ chối media token ở API nghiệp vụ.
- `docs/roadmap-service/API.md`, deployment, D04, Phase 3, acceptance và OpenSpec A5 đã được cập nhật sang sequential 80% và HTTP Range.

| Xác minh cập nhật | Kết quả | Chi tiết |
| --- | --- | --- |
| Storage targeted tests | PASS | 14 tests, 0 failures/errors/skips: media token, resolver, explicit CORS allowlist, media-cookie endpoint và Range controller. |
| Storage backend Range tests | PASS | `StorageRangeTest` 2/2 và `MinioStorageBackendTest` 11/11; xác nhận xử lý byte slice/offset trong unit test. |
| Roadmap targeted tests | PASS | 30 tests, 0 failures/errors/skips: ResourceStudyService unit, QuizAttemptServiceImpl, hai start-route boundary 7199/7200/7201 và API gate errors. |
| Frontend focused Vitest | PASS | 10 tests, 0 failures: player heartbeat/retry/timeout/seek/resume/visibility/unsupported source và Quiz gate UI. |
| Frontend lint | PASS có cảnh báo | Full ESLint exit 0, 15 warnings, 0 errors; changed-file ESLint exit 0. |
| Frontend type-check | FAIL | `npm.cmd run type-check` còn nhiều lỗi TypeScript ở các module khác; không còn diagnostic trong `TrackedVideoPlayer` hay resource-study client sau khi sửa kiểu `eventId`. |
| Frontend production build | PASS | `npm.cmd run build` exit 0; existing unresolved Keycloak logo and large-chunk warnings remain. |
| `roadmap-service` và `storage-service` compile | PASS | `mvnw.cmd -q -DskipTests compile` exit 0 ở cả hai repo. |
| API Gateway test suite | PASS | `mvnw.cmd -q test` exit 0; cấu hình route `/storage/**` được nạp trong Spring context. Không thay đổi source Gateway. |
| Runtime secret configuration | NOT SET | Workspace hiện không có `MEDIA_TOKEN_SECRET`; Compose dev yêu cầu secret này trước khi chạy Storage với media authentication. Không sinh hoặc ghi secret vào workspace trong task này. |
| Mongo atomic/concurrency integration | NOT RUN | `A5_TEST_MONGO_URI` chưa được cấu hình; không kết nối hoặc ghi vào Mongo dùng chung. Test integration được giữ để chạy trên URI cô lập. |
| MinIO/Gateway/browser media E2E | NOT RUN | `MINIO_IT_ENDPOINT` credentials chưa cấu hình và không có môi trường browser stack; do đó MinIO thật, CORS/cookie trong browser và luồng 206/416 qua Gateway chưa được chứng nhận E2E. |
| OpenSpec validation | PASS | `openspec validate a5-activity-tracking-video-quiz-gate` hợp lệ; chưa archive. |

Task 3.2 và 4.2 đã được xác minh bằng tests mục tiêu; tasks 2.3/2.5, 3.4, 5.1/5.2 vẫn mở vì còn kiểm thử Mongo atomic/concurrency, browser Range E2E, full type-check/build và review B/C. Không coi test unit hoặc Gateway context startup là E2E.



