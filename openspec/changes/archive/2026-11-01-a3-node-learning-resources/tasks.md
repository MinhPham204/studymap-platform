# Tasks

**Owner:** A / A3 / F01. Chủ dự án yêu cầu không có B/C review cho change này. A chịu trách nhiệm API, UI, kiểm thử và tài liệu; phối hợp bằng hợp đồng allocation hiện có, không giao task cho B/C. Repo tác động: `roadmap-service`, `storage-service`, `api-gateway`, `memap-frontend`, `docs`, OpenSpec root.

## 1. Model và Draft/Published tài nguyên node

- [x] 1.1 [A/A3] Mở rộng `ResourceNode`, DTO/types và validation cho identity, fileId/URL, kind, purpose, required/reference, order; giữ đọc `title/url` cũ. Kiểm chứng bằng test deserialize/roundtrip legacy và metadata mới trong `roadmap-service`/frontend.
- [x] 1.2 [A/A3] Nối thao tác thêm/sửa/gỡ/sắp thứ tự tài nguyên của node vào editor Hocuspocus Draft, không tạo whole-Draft REST writer; tuân thủ Memap typography/color instructions và pattern component hiện hữu. Xác minh bằng frontend test tương tác và kịch bản keyboard/focus; checkpoint/reload được kiểm qua service test và kịch bản UI.
- [x] 1.3 [A/A3] Xác nhận checkpoint và Publish giữ nguyên metadata tài nguyên node trong `RoadmapPublishedCurrent`, Draft edit chưa Publish không đổi reader; kiểm chứng bằng service/API test trên `roadmap-service`.
- [x] 1.4 [A/A3] Ghi hợp đồng tài nguyên node, cách đọc `title/url` cũ và việc không chuyển `RoadMap.resources` hiện có vào tài liệu API; đối chiếu payload mẫu với DTO thực tế.

## 2. Quyền file và vòng đời storage

- [x] 2.1 [A/A3] Thiết lập hợp đồng gRPC nội bộ để `storage-service` hỏi `roadmap-service` quyền file theo tham chiếu Draft, Published, allocation/public và assignment evidence cũ; xác minh bằng roadmap-service tests cho Draft, Published riêng, hai lớp, Published public, evidence và file không tham chiếu.
- [x] 2.2 [A/A3] Áp quyền đó cho access/download/info ở `storage-service` và route `api-gateway`, bỏ bypass public chung theo file ID nhưng cho phép anonymous khi file thuộc Published của roadmap public; xác minh 200/403 và không lộ metadata/bytes trái quyền bằng API tests. Matcher hỗ trợ UUID và ObjectId 24 ký tự do Storage hiện trả ObjectId.
- [x] 2.3 [A/A3] Thay xóa đồng bộ trong `RoadmapService.removeResource` bằng gỡ tham chiếu; bảo vệ file còn ở Published/evidence hoặc tham chiếu legacy và từ chối xóa vật lý file còn tham chiếu. A3 giữ bytes chưa dùng để đối chiếu/reclaim về sau; không xóa dữ liệu/file hiện có. Kiểm chứng bằng permission/service tests.
- [x] 2.4 [A/A3] Cập nhật tài liệu quyền file public/private và quy trình đối chiếu file không còn dùng; đối chiếu với cấu hình gateway/storage thực tế, không chứa secret.

## 3. Màn học và trải nghiệm tài liệu

- [x] 3.1 [A/A3] Reader hiện dùng Published hiện hành qua API roadmap/allocation và hiển thị tài nguyên node theo `order`; không lấy `RoadMap.resources` legacy làm nguồn bài học. Kiểm chứng bằng code path hiện hữu, frontend reader test và kịch bản nhiều allocation/Draft chưa Publish/responsive.
- [x] 3.2 [A/A3] File PDF/ảnh mở inline qua `access`, DOCX tải qua `download`, URL ngoài mở như link; API áp quyền và no-store. Kiểm chứng bằng frontend test href/order và storage API tests allow/deny; kịch bản UI ghi rõ preview/denied/fallback.
- [x] 3.3 [A/A3] Tạo file kịch bản UI thủ công gồm teacher thêm/sửa/gỡ/sắp xếp, Publish, learner, khách public, người ngoài private, fallback tải, font/màu, focus, keyboard, trạng thái và màn hẹp/rộng theo Memap rules. Kịch bản có dữ liệu và kết quả mong đợi. UI manual execution: NOT RUN theo chấp thuận của chủ dự án cho phép để script tự chạy sau.

## 4. Kiểm chứng tích hợp và bàn giao

- [x] 4.1 [A/A3] Trên môi trường thử riêng, chạy luồng upload → Draft checkpoint → Publish → khách public xem/tải; kiểm tra gỡ Draft không mất Published và đổi public sang private thu hồi quyền. PASS trên Mongo/Redis/MinIO/Rabbit containers và ports riêng; Published giữ tài nguyên sau Draft seq 4 xóa tham chiếu, DELETE file trả 409, public trả 200 và private thu hồi Published/file thành 403. Assignment evidence giữ file được xác minh bằng `RoadmapGrpcFileAccessTest`.
- [x] 4.2 [A/A3] Chạy kiểm tra phù hợp từng repo và `openspec validate a3-node-learning-resources --strict`; ghi kết quả thực tế, tách baseline failure, không coi test skip hoặc UI chưa chạy là PASS.
- [x] 4.3 [A/A3] Sau apply, tạo `docs/implementation-plan/A3-NODE-LEARNING-RESOURCES-REPORT.md` tổng hợp code/API đã làm, kiểm chứng, UI manual NOT RUN/PASS theo thực tế, quyết định còn thiếu và bàn giao. Kiểm chứng báo cáo khớp test log cùng trạng thái checkbox.

## Workflow follow-up

- Không đặt việc mapping `RoadMap.resources` hiện có làm điều kiện nghiệm thu A3; nếu về sau cần chuyển dữ liệu thật thì lập việc riêng với quy tắc mapping được chủ dự án xác nhận.
- A5/D04/D05 xử lý opened/completed và quy tắc video; A3 chỉ cung cấp tài nguyên có thể mở/xem.
