# Tasks

**Phân công:** Owner A / A4, Phase 2, F04–F05. Repo: `memap-frontend`, `roadmap-service`, `storage-service`, OpenSpec root và tài liệu API liên quan. Theo yêu cầu của chủ dự án, không yêu cầu B/C review. Không triển khai hoặc sửa dữ liệu thật trong môi trường production.

## 1. Quiz editor và phiên Save/Cancel — `memap-frontend`

- [x] 1.1 [A/A4] Nối action Open Quiz của Content Library tới `QuizQuestionsPage`; truyền `returnTo` trong URL cho Library/Node/Roadmap/Class, validate nội bộ và giữ luồng `/quizzes/new/questions` hiện có. Kiểm chứng mở/tải lại/quay lại đúng context cho từng nguồn và hồi quy tạo Quiz mới.
- [x] 1.2 [A/A4] Tạo baseline chuẩn hóa cho mọi trường Quiz có thể chỉnh sửa, gồm metadata, Settings, danh sách/câu hỏi theo thứ tự, đáp án/options và illustration. Chuyển xóa/reorder/Settings sang working state; thêm dirty navigation blocker/`beforeunload`; Cancel và Save no-op không gọi API. Kiểm chứng sửa rồi hoàn tác, thay thứ tự key, bỏ temp IDs, xóa/thêm câu hỏi, đổi settings và mọi đường rời trang.
- [x] 1.3 [A/A4] Thay chuỗi Save frontend bằng một request Save nội dung cho Quiz chưa dùng; chỉ nhận baseline mới sau response thành công, giữ working state khi lỗi. Kiểm chứng không báo thành công khi request lỗi, payload đúng toàn bộ nội dung và không gửi request khi dữ liệu chuẩn hóa không đổi.
- [x] 1.4 [A/A4] Với Quiz đã dùng, mở dialog/luồng Create Quiz hiện có, điền working payload và cho sửa title; khi Cancel hoặc Create lỗi giữ nguyên editor state, khi thành công mở Quiz ID mới trong Library. Dùng request ID/idempotency hiện có. Kiểm chứng Quiz mới đầy đủ, tạo retry không nhân bản asset và không thay attachment nguồn.
- [x] 1.5 [A/A4] Hoàn thiện editor, Save as New dialog, unsaved dialog và trạng thái quota/error theo `memap-frontend/DESIGN.md`, semantic tokens `src/index.css`, typography hiện có, responsive và theme; ưu tiên hover có chủ đích, focus-visible và shadow/elevation đẹp nhưng tiết chế. Kiểm chứng keyboard, hover/focus, màn nhỏ, nội dung dài, loading/saving/error/disabled và code review UI; cập nhật user manual nếu màn hướng dẫn hiện hành mô tả luồng cũ.

## 2. Save Quiz nguyên tử và bảo vệ asset — `roadmap-service`

- [x] 2.1 [A/A4] Thêm API/service Save metadata và danh sách câu hỏi theo một request; validate đầy đủ trước khi ghi, áp dụng create/update/delete/reorder/options cùng metadata trong Mongo transaction hiện có. Kiểm chứng lỗi giữa chừng rollback mọi document và API chỉ trả success sau commit; cập nhật `docs/implementation-plan/ROADMAP-VERSION-CONTRACT.md` và API contract liên quan.
- [x] 2.2 [A/A4] Hoàn thiện usage resolver cho Draft attachments, Published hiện hành, class placements/shared overrides và các tham chiếu legacy thực sự còn được đọc; không tính tên/title hoặc tự dựng identity thiếu. Áp guard cho metadata, visibility và các API create/update/delete/duplicate/reorder question cùng batch Save để Quiz đã dùng không thể sửa trực tiếp. Kiểm chứng từng usage state cho phép/chặn đúng, owner trái quyền bị từ chối, và Quiz không usage giữ ID khi Save.
- [x] 2.3 [A/A4] Bảo toàn Quiz, attachments và attempt/evidence snapshots khi tạo Quiz mới hoặc khi Save asset chưa dùng; dùng endpoint tạo Quiz cùng questions hiện có với idempotency. Kiểm chứng snapshot/result cũ đọc đúng, Quiz mới không có placement/evidence và không có mutation trên nguồn.

## 3. Illustration của option và quyền truy cập — `roadmap-service`, `storage-service`, `memap-frontend`

- [x] 3.1 [A/A4] Thêm `imageUrl` optional cho `Option` qua request/response DTO, entity, mapper, create/update/batch, Content Library preview/copy, Quiz attempt snapshot/response và UI editor/display. Kiểm chứng upload → Save → tải lại → preview/attempt → Save as New giữ đúng file reference cho cả question và từng option; dữ liệu cũ thiếu trường tiếp tục đọc được.
- [x] 3.2 [A/A4] Mở rộng đường đọc Storage để nhận `attemptId` context và xác thực qua roadmap-service rằng caller có quyền với attempt, snapshot tham chiếu đúng file; giữ owner-read hiện tại và deny-by-default cho URL/file ID đoán được. Chặn delete nếu file còn được Quiz, option hoặc attempt snapshot tham chiếu. Kiểm chứng owner, learner đúng attempt, teacher có quyền, learner khác, file không thuộc snapshot và delete khi còn reference/evidence.
- [x] 3.3 [A/A4] Cập nhật API/gRPC contract và tài liệu file access để mô tả `attemptId` authorization, snapshot và bảo toàn image file; kiểm chứng cả image question và option, attempt hiện tại lẫn lịch sử không lộ nội dung cho người ngoài.

## 4. Áp quota `UPLOAD` cho mọi file — `storage-service`

- [x] 4.1 [A/A4] Tách check/reserve/commit/release entitlement `UPLOAD` cấp user/kỳ khỏi điều kiện `roadmapId`; áp dụng cho mọi object upload, giữ attribution `RoadmapStorage` chỉ cho upload thực sự có roadmap. Kiểm chứng file Illustration không `roadmapId` tiêu quota đúng user/kỳ, vượt quota bị từ chối, không trừ Credit, và payment/storage failure rollback reservation cùng object/metadata.
- [x] 4.2 [A/A4] Khi `maxTotalStorageBytes` được bật, kiểm tra tổng bytes file object theo metadata owner để bao gồm file không roadmap và không đếm lại object có nhiều reference; giữ mặc định cấu hình đang tắt. Kiểm chứng object dùng bởi nhiều Quiz tính một lần, file mới tính đủ và quota total hiện hành vẫn áp dụng.
- [x] 4.3 [A/A4] Cập nhật thông tin API Storage và xử lý lỗi quota cho frontend theo response/error code hiện tại. Kiểm chứng upload lỗi quota không trả URL/file ID sử dụng được, editor giữ dữ liệu và file đã upload không bị xóa tự động khi Cancel/thay ảnh.

## 5. Tích hợp và xác minh change

- [ ] 5.1 [A/A4] Chạy kiểm tra mục tiêu và phù hợp trong `memap-frontend`, `roadmap-service`, `storage-service` trên môi trường test; xác minh Content Library → editor → Save/Cancel/no-op/Save as New, ảnh option và quota upload cùng nhau. Ghi lệnh/kết quả PASS/FAIL/NOT RUN, lỗi baseline và giới hạn môi trường vào báo cáo triển khai; không dùng dữ liệu thật.
- [x] 5.2 [A/A4] Đối chiếu các scenario của `reusable-learning-content`, `learning-file-access`, `file-storage-quota` với API/UX đã thực hiện và chạy `openspec validate quiz-edit-session-and-illustration-quota --strict`; cập nhật contract/tài liệu owner phù hợp, không archive change nếu chưa được yêu cầu.
