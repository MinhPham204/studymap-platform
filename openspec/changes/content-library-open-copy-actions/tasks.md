# Tasks

## 1. Hợp đồng lưu bản copy

- [x] 1.1 [A/A4] Trong `roadmap-service`, xác định DTO/API materialize copy theo cấu trúc Quiz/Assignment/Flashcard hiện hữu, gồm source identity, payload đã chỉnh và idempotency request ID; cập nhật contract liên quan và kiểm chứng payload không chứa attachment, placement, evidence hoặc kết quả.
- [x] 1.2 [A/A4] Triển khai writer Save copy cho ba loại với kiểm tra owner/quyền dùng source, validation, atomicity phù hợp và idempotency; kiểm chứng bằng test service/controller cho thành công, retry, trái quyền, payload lỗi và không tạo asset dở dang. Không sửa hoặc xóa duplicate endpoint đang có cho consumer khác.

## 2. Preview chỉ xem và working copy

- [x] 2.1 [A/A4] Trong `memap-frontend`, tạo route/surface preview read-only dùng API đọc asset hiện hữu cho Quiz, Assignment, Flashcard; nối `Open` từ Content Library vào preview và kiểm chứng không render/call mutation handler, xử lý loading/not-found/trái quyền rõ ràng.
- [x] 2.2 [A/A4] Tạo working-copy model và IndexedDB repository có namespace/version, snapshot nguồn, dirty state, quota/error handling, Resume/Discard và cleanup; kiểm chứng bằng test logic lưu/tải/xóa, asset/type isolation và dữ liệu lỗi/phiên bản cũ.
- [x] 2.3 [A/A4] Tạo copy editor adapter cho Quiz questions, Assignment và Flashcard cards để tái sử dụng form/validation nhưng chỉ sửa working state; Save copy gọi writer mới đúng một lần, xóa local draft sau thành công và giữ draft khi lỗi. Kiểm chứng source không bị mutation, Discard không tạo asset và Save trả asset ID mới đã listed.

## 3. Rời trang, phục hồi và Replace riêng biệt

- [x] 3.1 [A/A4] Thêm navigation blocker cho Back/Close/chuyển route khi dirty với dialog `Save copy` / `Discard` / `Continue editing`; thêm `beforeunload` native cho reload/tab/browser close và recovery panel khi quay lại. Kiểm chứng logic từng lựa chọn, không tuyên bố Save khi request chưa thành công và không cố dùng custom dialog lúc browser close.
- [x] 3.2 [A/A4] Đổi action `Copy` ở Content Library để mở working copy mà chưa gọi duplicate API; sau Save chỉ thông báo/lưu library asset. Đưa `Replace usage…` thành action riêng chỉ khả dụng với copy đã lưu và giữ nguyên preview tác động/confirm/redo hiện hữu; kiểm chứng không tải usage hoặc hỏi target khi vừa bấm Copy hay Save.

## 4. Chất lượng giao diện và bàn giao

- [x] 4.1 [A/A4] Hoàn thiện preview, copy editor, unsaved dialog và recovery panel theo design tokens, typography, spacing, radius và component patterns của project; có hover có chủ đích, focus-visible, disabled/loading/error/empty và responsive classes. Rà soát code/CSS và chạy type-check/build cùng test logic liên quan; UI test/browser walkthrough NOT RUN theo yêu cầu, không yêu cầu B/C review.
- [x] 4.2 [A/A4] Cập nhật hướng dẫn Content Library nếu có và tạo `implementation-report.md` trong change, ghi repo/file sửa, hành vi hoàn tất, lệnh kiểm tra PASS/FAIL/NOT RUN, giới hạn browser, quyết định còn thiếu và bàn giao; xác minh báo cáo phản ánh đúng trạng thái thực tế.
