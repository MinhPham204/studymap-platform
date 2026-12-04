# Tasks

> **Điều chỉnh nghiệp vụ:** Quyết định mới ngày 02/12/2026 về Learning: hoàn thành PDF bằng nút Complete, không yêu cầu cuộn cuối. Các yêu cầu zone, dwell, heartbeat và tự động theo dõi đọc bên dưới là thiết kế hoãn, không phải cơ chế hiện hành và không được kích hoạt lại trong change này. Xem `enable-public-roadmap-learning` cho yêu cầu hiện hành; giữ implementation cũ để tương thích.

Owner chính A/A5, reviewer C cho quyền/allocation/Node Progress. Repos: `roadmap-service`, `memap-frontend`, root OpenSpec và docs submodule. Giữ nguyên code/task chưa hoàn tất trong `a5-activity-tracking-video-quiz-gate`; không archive change đó. Không chạy migration trên database thật.

## 1. Backend state, contract và quyền

- [ ] 1.1 [A/A5] Mở rộng `ResourceStudyState` và evidence/API cho PDF page count, map page-mask/time, kiểm tra serialization và operators OR/MAX của Spring Data Mongo; test document legacy thiếu field và updates atomic trong `roadmap-service`.
- [ ] 1.2 [A/A5] Mở rộng `/activity` riêng PDF để validate session/scope/revision/pageCount/page/mask/time, merge snapshot nguyên tử và tự set completion ở `ceil(90%)`; bảo đảm retry không tạo `ResourceStudyEvent` PDF và giữ API behavior video, bằng unit/Mongo tests.
- [ ] 1.3 [A/A5] Cho phép STUDENT/TEACHER ở controller nhưng giữ service authorization; xác minh reader learning route không được gọi từ Draft authoring/preview, và test owner/public/shared/allocation/unauthorized/ADMIN.
- [x] 1.4 [A/A5] Đối chiếu `NodeProgressTrackingService`; xác nhận `ResourceStudyState` không được dùng làm Node Completion signal và `DONE` vẫn cần completion evidence. Không thêm tích hợp khiến PDF hoàn tất node hoặc bỏ qua yêu cầu còn thiếu.

## 2. Frontend tracking và UI

- [ ] 2.1 [A/A5] Giữ PDF.js continuous/lazy reader; tracking 10 vùng theo tọa độ PDF chuẩn hóa, dwell 500ms, page time tối đa 5000ms, visibility/focus và page sizing/zoom; unit/component tests cho cuộn, dwell, tab và kích thước trang.
- [ ] 2.2 [A/A5] Gửi snapshot dirty qua `/activity` mỗi 15 giây, flush/retry best effort và seed từ backend; không gửi theo scroll hoặc vị trí đơn thuần; tests cho nhiều session, retry, lỗi mạng và không tạo heartbeat khi idle.
- [ ] 2.3 [A/A5] Bỏ PDF resume/save-position và manual complete UI; luôn mở trang 1, hiển thị overall progress chỉ từ backend, sidebar trang có thể thu gọn với trạng thái và First/Next unread, rail đúng 10 vùng cho trang đang chọn, thời gian/trạng thái vùng từ counter thật và local-vs-confirmed Syncing. Giữ danh sách nhẹ/bounded đến 2,000 trang, không sinh evidence từ điều hướng, dùng reduced motion/keyboard labels; test vùng bỏ sót, pending ACK, navigation và list/canvas bounds. Giữ video và NodeContentStudy behavior qua regression tests.

## 3. Quyết định và nghiệm thu

- [x] 3.1 [A/A5] Cập nhật riêng D05 cho PDF trong docs submodule và tài liệu/spec phase liên quan nếu có; không thay chính sách loại tài liệu khác; xác minh diff chỉ chạm quyết định PDF.
- [ ] 3.2 [A/A5] Chạy tests backend/frontend liên quan, type-check/lint/build và E2E học PDF cùng Video/NodeContentStudy regression theo môi trường thử; ghi PASS/FAIL/NOT RUN và không đánh dấu kiểm tra chưa chạy.

## 4. Temporary confirmation mode

- [x] 4.1 [A/A5] Giữ nguyên tracker hiện có sau một công tắc tạm; khi tắt, PDF không tạo evidence/session/activity, chỉ hiện `Confirm complete` sau khi reader cuộn tới cuối và xác nhận qua API server-authoritative. Giữ nguyên PDF.js lazy reader và không đổi NodeProgress/unlock.
- [ ] 4.2 [A/A5] Bổ sung kiểm thử cho điều kiện chạm cuối trang, confirm thành công/lỗi, retry idempotent, từ chối resource không phải PDF, giữ completion cũ, không tạo session/activity và không ảnh hưởng video/NodeContentStudy khi bật lại tracking.
