# Tasks

Owner chính A/A5, Phase 3, F01/F06. B review Quiz Attempt và lỗi nghiệp vụ; C review allocation, placement, completion và D11. Repo dự kiến: `roadmap-service`, `memap-frontend`, submodule `docs`, OpenSpec root; chỉ sửa `storage-service` nếu kiểm tra media chứng minh cần thay đổi. Đầu vào: A3, C2, D08 và ba lựa chọn chủ dự án đã chốt trong proposal. Không triển khai A6 hoặc migration dữ liệu thật.

## 1. Đối chiếu và chốt hợp đồng

- [x] 1.1 [A/A5] Đối chiếu `origin/vutran` C3 với checkout hiện tại theo `StudyEvidenceService`/hook/Quiz start và test, lập bảng tái sử dụng–cần chuyển–không dùng trong báo cáo A5; xác minh bằng commit/path cụ thể, không coi checkbox C3 là bằng chứng mã đã tích hợp.
- [x] 1.2 [A/A5] Reconcile D04 theo chính sách video 26/11/2026, giữ nguyên các quyết định PDF/D05 local và phần D11 dashboard chưa chốt.
- [ ] 1.3 [A/A5] Chốt DTO/scope/gate/error contract trong tài liệu API của `roadmap-service`, cập nhật quan hệ với OpenSpec C3 mà không ghi đè bằng chứng cũ; B và C review đúng phần tiêu thụ, kiểm tra ví dụ allocation, self-study, Published mới và legacy.

## 2. Evidence và thời gian học ở backend

- [x] 2.1 [A/A5] Trong `roadmap-service`, thêm state/session/event Mongo cùng unique/index cho learner + scope + `resourceId` + `contentRevision`, resolve identity từ Published hoặc legacy thật ở server; chạy test repository/service cho hai lớp, self-study, Publish không đổi tài nguyên, thay tài nguyên, nhiều session, duplicate event và revoked access.
- [x] 2.2 [A/A5] Thêm API mở/session và xác nhận cho reader tài nguyên legacy: lưu `lastReadPosition`/`reachedEndAt`, DOCX/link ngoài ghi `SELF_CONFIRMED`, video không nhận confirm. PDF được thay bằng `pdf-learning-tracking`; `__node_content__` được thay bằng `node-content-reading-tracking`; không áp dụng xác nhận thủ công của task này cho hai contract đó. Chạy test controller/service cho các luồng legacy, sai session/ID, thiếu quyền và retry.
- [ ] 2.3 [A/A5] Giữ heartbeat thống kê tài liệu/video và D11 như hiện có; đổi phần video sang pulse frontier tuần tự, clock server, cursor/sequence/idempotency, không dùng interval coverage cho progress; kiểm thử frontier, replay/seek, retry, stale pulse, tab hidden, nhiều session/tab, concurrency, 1x delta và failure giữa event/session/state.
- [x] 2.4 [A/A5] Trả evidence và `lastActiveAt` qua hợp đồng đọc để C có thể tính tiến độ từ cùng nguồn; test rằng điểm/teacher grading không cập nhật thời gian học và không có nguồn DONE thứ hai ghi đè evidence.
- [ ] 2.5 [A/A5] Thêm `maxWatchedMillis` vào `ResourceStudyState` hiện có; chỉ tăng bằng cập nhật atomic/CAS từ frontier hiện tại, tự ghi `completedAt` một lần ở 80%, trả frontier trong evidence/resume, giữ `ResourceStudyEvent` cho thống kê và không đọc interval video để tính progress/gate; kiểm thử mốc 7199/7200/7201 trên duration 9000ms, duration lỗi/overflow, generic completion bypass, allocation/revision isolation và hai session đồng thời.

## 3. Reader và player ở frontend

- [x] 3.1 [A/A5] Trong `memap-frontend` React/Vite, làm reader tài nguyên legacy lưu vị trí và chỉ xác nhận sau `reachedEndAt`; DOCX/link ngoài có tự xác nhận được gắn nhãn. PDF đã chuyển sang `pdf-learning-tracking`; `__node_content__` đã chuyển sang `node-content-reading-tracking`, không còn thuộc hành vi confirm của task này. Chạy Vitest cho các luồng legacy, teacher preview, lỗi API, allocation/self-study và reload.
- [x] 3.2 [A/A5] Cập nhật `TrackedVideoPlayer` hiện có: rate 1x, heartbeat 10 giây, frontier tạm thời, seek giới hạn trước completion, hidden pause nhưng blur không pause, buffering, retry cùng ID/sequence, pause nếu tracking chưa ACK sau 30 giây, resume từ backend frontier, dừng heartbeat và cho seek tự do sau completion; dùng English UI và test các trạng thái với fake clock.
- [x] 3.3 [A/A5] Phân loại file video có tracking với YouTube/iframe/URL ngoài/định dạng không hỗ trợ; hiển thị lý do chưa thể dùng làm gate, không hiện phần trăm giả; kiểm tra bằng component tests và `npm.cmd run type-check`, `npm.cmd run lint` trong `memap-frontend`.
- [ ] 3.4 [A/A5] Thay Blob download bằng native video URL Storage `/access`; dùng endpoint cấp cookie ngắn hạn, `HttpOnly`, cookie path đúng file, media token HS256 ký/xác thực bằng secret cấu hình, TTL ngắn, không trả token ở URL/body; kiểm tra CORS/credentials, browser Range qua Gateway, 206/416, MinIO offset/length và quyền file trước mọi lần đọc.
- [x] 3.5 [A/A5] Prefetch evidence PDF/video khi learner mở node trong `ContentView`, giữ cache theo learner/scope/resource content identity qua các tab, cập nhật từ reader/player; dùng skeleton khi tải và trạng thái không xác định khi API lỗi. Bảo vệ chuyển node/scope/revision nhanh khỏi response trễ, không gọi lại khi evidence còn hợp lệ; kiểm thử prefetch, reuse, completion update, failure và identity isolation mà không đổi tracking/completion.

## 4. Cấu hình và kiểm tra Quiz gate

- [x] 4.1 [A/A5] Lưu `requiredVideoResourceIds` trên Published attachment/class placement theo đúng quyền giáo viên, xác thực `resourceId`, `fileId`, node/scope và duration; test Quiz dùng lại ở hai placement, video mất sau Publish, nguồn ngoài, video optional và sửa cấu hình.
- [x] 4.2 [A/A5] Giữ guard mọi đường tạo Quiz Attempt, nhưng lấy `completedAt`/frontier 80% từ đúng `ResourceStudyState`; cập nhật boundary test dưới/đúng/trên 80%, nhiều video, request trực tiếp, scope/revision sai và quyền thu hồi.
- [ ] 4.3 [A/A5] Nối UI cấu hình và trạng thái gate ở màn Quiz/reader; B review đường start/resume và frontend Quiz client, C review placement; chạy tests cho Quiz không gate vẫn bắt đầu bình thường và Quiz có gate chỉ mở sau phản hồi server.

## 5. Nghiệm thu tích hợp và bàn giao

- [ ] 5.1 [A/A5] Trên môi trường thử đã xác định, chạy luồng teacher Publish tài nguyên → cấu hình Quiz → learner đọc PDF qua hai session/khôi phục vị trí/đến cuối/xác nhận, tự xác nhận DOCX/link ngoài, xem video → start Quiz qua UI và API cho hai lớp, self-study và Publish lại; ghi PASS/FAIL/NOT RUN kèm dữ liệu thử, không dùng fixture đơn lẻ để tuyên bố E2E.
- [ ] 5.2 [A/A5] Chạy test/build tương ứng trong `roadmap-service`, `memap-frontend`, `storage-service`, `api-gateway`; ghi baseline riêng, kiểm tra regression PDF, HTTP Range/media auth và cập nhật nghiệm thu F01/F06 chỉ theo kết quả đã chạy.
