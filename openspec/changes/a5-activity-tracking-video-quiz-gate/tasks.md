# Tasks

Owner chính A/A5, Phase 3, F01/F06. B review Quiz Attempt và lỗi nghiệp vụ; C review allocation, placement, completion và D11. Repo dự kiến: `roadmap-service`, `memap-frontend`, submodule `docs`, OpenSpec root; chỉ sửa `storage-service` nếu kiểm tra media chứng minh cần thay đổi. Đầu vào: A3, C2, D08 và ba lựa chọn chủ dự án đã chốt trong proposal. Không triển khai A6 hoặc migration dữ liệu thật.

## 1. Đối chiếu và chốt hợp đồng

- [x] 1.1 [A/A5] Đối chiếu `origin/vutran` C3 với checkout hiện tại theo `StudyEvidenceService`/hook/Quiz start và test, lập bảng tái sử dụng–cần chuyển–không dùng trong báo cáo A5; xác minh bằng commit/path cụ thể, không coi checkbox C3 là bằng chứng mã đã tích hợp.
- [x] 1.2 [A/A5] Cập nhật `docs/implementation-plan/DECISIONS.md` cho D04/D05 và phần D11 đã chốt (HTML5 file đo được, 2/3 từng video, tài liệu xác nhận, thời gian học tài liệu+video), giữ phần dashboard inactive/abandoned chưa chốt; đối chiếu nội dung với yêu cầu người dùng và proposal.
- [ ] 1.3 [A/A5] Chốt DTO/scope/gate/error contract trong tài liệu API của `roadmap-service`, cập nhật quan hệ với OpenSpec C3 mà không ghi đè bằng chứng cũ; B và C review đúng phần tiêu thụ, kiểm tra ví dụ allocation, self-study, Published mới và legacy.

## 2. Evidence và thời gian học ở backend

- [x] 2.1 [A/A5] Trong `roadmap-service`, thêm state/session/event Mongo cùng unique/index cho learner + scope + `resourceId` + `contentRevision`, resolve identity từ Published hoặc legacy thật ở server; chạy test repository/service cho hai lớp, self-study, Publish không đổi tài nguyên, thay tài nguyên, nhiều session, duplicate event và revoked access.
- [x] 2.2 [A/A5] Thêm API mở/session, lưu `lastReadPosition`/`reachedEndAt` và xác nhận tài liệu: PDF/nội dung reader cần đến cuối rồi bấm xác nhận, DOCX/link ngoài ghi `SELF_CONFIRMED`, video không nhận confirm; chạy test controller/service cho mở–đến cuối–xác nhận–reload, học nhiều lần, sai session/ID, thiếu quyền và retry.
- [x] 2.3 [A/A5] Thêm heartbeat tài liệu/video và bộ hợp interval có clock server, cursor/sequence/idempotency, tính tổng thời gian chủ động qua nhiều session nhưng không dùng thời gian để quyết định complete/gate; chạy test mốc thời gian, seek/replay, gửi lặp/sai thứ tự, nhiều tab, trang ẩn, chuyển lớp và clock client sai.
- [x] 2.4 [A/A5] Trả evidence và `lastActiveAt` qua hợp đồng đọc để C có thể tính tiến độ từ cùng nguồn; test rằng điểm/teacher grading không cập nhật thời gian học và không có nguồn DONE thứ hai ghi đè evidence.

## 3. Reader và player ở frontend

- [x] 3.1 [A/A5] Trong `memap-frontend` React/Vite, làm reader PDF/nội dung app ghi trang cuối và vị trí đọc, resume qua nhiều session, chỉ bật Đánh dấu hoàn thành sau `reachedEndAt`; DOCX/link ngoài có tự xác nhận được gắn nhãn; chạy Vitest cho file ngắn, cuộn đến cuối chưa complete, học lại, teacher preview, lỗi API, allocation/self-study và reload.
- [x] 3.2 [A/A5] Tạo hook/component HTML5 Video tracking dùng `play/pause/timeupdate/seeking/seeked/ended/visibilitychange`, heartbeat khoảng 5 giây và flush best effort; chạy Vitest với fake clock cho seek, pause, tab ẩn, lỗi/retry và reload lấy tiến độ backend.
- [x] 3.3 [A/A5] Phân loại file video có tracking với YouTube/iframe/URL ngoài/định dạng không hỗ trợ; hiển thị lý do chưa thể dùng làm gate, không hiện phần trăm giả; kiểm tra bằng component tests và `npm.cmd run type-check`, `npm.cmd run lint` trong `memap-frontend`.

## 4. Cấu hình và kiểm tra Quiz gate

- [x] 4.1 [A/A5] Lưu `requiredVideoResourceIds` trên Published attachment/class placement theo đúng quyền giáo viên, xác thực `resourceId`, `fileId`, node/scope và duration; test Quiz dùng lại ở hai placement, video mất sau Publish, nguồn ngoài, video optional và sửa cấu hình.
- [x] 4.2 [A/A5] Nối guard chung vào mọi đường tạo Quiz Attempt trong `roadmap-service`, gồm allocation, self-study và đường legacy có gate; trả lỗi nghiệp vụ với video thiếu, không ghi attempt khi lỗi; chạy test API cho dưới/đúng/trên 2/3, nhiều video, request trực tiếp, thiếu context, đổi ID và thu hồi quyền.
- [ ] 4.3 [A/A5] Nối UI cấu hình và trạng thái gate ở màn Quiz/reader; B review đường start/resume và frontend Quiz client, C review placement; chạy tests cho Quiz không gate vẫn bắt đầu bình thường và Quiz có gate chỉ mở sau phản hồi server.

## 5. Nghiệm thu tích hợp và bàn giao

- [ ] 5.1 [A/A5] Trên môi trường thử đã xác định, chạy luồng teacher Publish tài nguyên → cấu hình Quiz → learner đọc PDF qua hai session/khôi phục vị trí/đến cuối/xác nhận, tự xác nhận DOCX/link ngoài, xem video → start Quiz qua UI và API cho hai lớp, self-study và Publish lại; ghi PASS/FAIL/NOT RUN kèm dữ liệu thử, không dùng fixture đơn lẻ để tuyên bố E2E.
- [x] 5.2 [A/A5] Chạy `./mvnw.cmd test` trong `roadmap-service` và `npm.cmd run type-check`, `npm.cmd run lint`, `npm.cmd test -- --run`, `npm.cmd run build` trong `memap-frontend` theo phạm vi; ghi lỗi baseline riêng với lỗi A5, báo thay đổi `storage-service` nếu có và cập nhật checklist nghiệm thu F01/F06 bằng kết quả thực chạy.
