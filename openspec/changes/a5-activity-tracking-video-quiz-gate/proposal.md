# Proposal

## Why

A5/F01/F06 hiện mới cho người học mở tài nguyên; checkout `TuanKit` chưa lưu bằng chứng đã mở/hoàn thành, thời gian học hoặc ngưỡng xem video ở các API bắt đầu Quiz. Mã C3 trên `origin/vutran` có cơ chế gần mục tiêu nhưng gắn với allocation/version legacy và coi YouTube là nguồn đo được, nên cần đối chiếu và tích hợp có chọn lọc với mô hình Published hiện hành theo D08.

## What Changes

- Ghi `openedAt` riêng với `completedAt` cho tài liệu/video theo học sinh, allocation hoặc scope tự học, `resourceId` và revision của chính tài nguyên. PDF/nội dung có reader chỉ cho xác nhận hoàn thành sau `reachedEndAt`; DOCX tải xuống và link ngoài cho tự xác nhận với loại bằng chứng riêng. Lưu `lastReadPosition`, phiên học và các khoảng hoạt động; Publish không đổi tài nguyên giữ tiến độ, thay nội dung tạo revision mới và giữ evidence cũ.
- Dùng native HTML5 Video với HTTP Range qua Storage `/access`; cấp cookie HttpOnly chứa media token HS256 thời hạn ngắn, giới hạn theo file và chỉ dùng cho media. Storage xác thực cookie và kiểm tra quyền file trên mọi request, gồm từng Range.
- Lưu frontier tuần tự `maxWatchedMillis` ở backend. Player cố định 1x, chỉ cho seek tới vị trí đã xem hợp lệ trước completion, resume từ frontier, gửi heartbeat mỗi 10 giây và tự hoàn thành ở 80%. Retry giữ event ID/sequence; nếu tracking không được xác nhận trong 30 giây khi đang phát thì pause. Tab hidden pause; window blur khi tab còn visible không pause.
- Giáo viên cấu hình rõ các `resourceId` video cần xem cho từng Quiz. Mọi video bắt buộc phải có backend completion evidence ở ngưỡng **80%**; Quiz không cấu hình gate giữ hành vi hiện tại. Backend kiểm tra trước khi tạo attempt ở mọi đường start áp dụng, gồm lớp và tự học.
- Ghi thời gian học chủ động của cả tài liệu và video theo D11 qua nhiều session, chống gửi lặp, sai thứ tự, chồng khoảng và trộn hai lớp; thời gian này chỉ phục vụ thống kê, không tự quyết định `completed` hoặc Video Gate.
- Prefetch PDF/video evidence khi mở node học, giữ trạng thái ở `ContentView` theo learner/scope/resource identity để badge dùng lại giữa các tab; trong lúc tải hiện skeleton, khi lỗi hiện trạng thái không xác định thay vì suy diễn Required. Không thay đổi API hoặc quy tắc tracking/completion.
- Đối chiếu mã/test C3 từ `origin/vutran`, tái sử dụng phần phù hợp và hòa giải OpenSpec C3/A5 với checkout hiện tại. Đồng bộ D04/D05/D11 đã được chủ dự án chốt trong lượt này vào `docs/implementation-plan/DECISIONS.md` khi apply.

## Capabilities

### New Capabilities

- `learning-activity-evidence`: bằng chứng mở/hoàn thành tài nguyên, đoạn video đã xem và thời gian học chủ động theo scope bất biến.
- `video-quiz-gate`: cấu hình quan hệ Quiz–video và kiểm tra ngưỡng ở server trước mọi đường tạo attempt.

### Modified Capabilities

- `node-learning-resources`: phân loại nguồn video có thể đo, mở player theo dõi được và hiển thị trạng thái học từ backend.

## Impact

- **Task/owner:** A5, Phase 3, F01/F06; A chịu trách nhiệm trọn API/UI/test/tài liệu. B review đường Quiz Attempt và hợp đồng kết quả; C review allocation, activity/completion và D11.
- **Repo:** `roadmap-service`, `memap-frontend`, có thể `storage-service` nếu luồng media cần chỉnh quyền/truyền file; tài liệu trong submodule `docs`; OpenSpec tại repo tổng. Frontend thực tế là React/TypeScript/Vite, không phải Next.js.
- **Phụ thuộc:** A3 node resources/Published, C2 allocation, các đường Quiz Attempt của B, D08 đã xác nhận. D04/D05 và phần thời gian học chủ động D11 được chốt bởi yêu cầu này; các quy tắc D11 về bỏ dở/không hoạt động cho dashboard ngoài phạm vi vẫn cần chốt riêng.
- **Ngoài phạm vi:** Node Completion, A6/dashboard, full Published history, streaming trả phí, Kafka, microservice mới, migration dữ liệu video cũ. `ResourceStudyEvent` tiếp tục phục vụ thống kê, nhưng interval video không còn dùng tính progress. Evidence legacy/self-study không có đủ identity không được tự gán sang allocation hoặc revision mới.
