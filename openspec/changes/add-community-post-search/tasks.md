# Tasks

Owner **B** (B5/F07). Không commit/push/deploy; reindex chỉ chạy trên môi trường thử. Chỉ tick sau khi kiểm chứng.

## 1. roadmap-service

- [x] 1.1 [B/B5] Hàm chuẩn hóa và trường `CommunityPost.search_text` (tùy chọn) theo D1, ghi ở tạo bài, sửa bài chưa duyệt, duyệt bản sửa; sửa bài đã duyệt không đổi trường. Kiểm chứng: test chuẩn hóa (dấu, `đ`, hoa/thường, HTML/PLAIN, khoảng trắng) và test từng đường ghi; test PASS.
- [x] 1.2 [B/B5] `GET /community/posts` nhận `q` theo D2 (2–100 ký tự, tối đa 5 từ, escape), kết hợp topic/type/sort/phân trang, chỉ bài công khai. Kiểm chứng: test khớp không dấu, khớp nội dung, AND nhiều từ, thẻ HTML, ký tự đặc biệt, 400 khi sai độ dài, loại bài PENDING/REJECTED/ẩn/xóa/bản sửa chờ duyệt; test controller/service PASS.
- [x] 1.3 [B/B5] `POST /api/admin/community/search/reindex` theo D3 (ADMIN, theo lô, ghi có điều kiện, trả `updated`, audit). Kiểm chứng: test 403 TEACHER/STUDENT, cập nhật bài thiếu trường, chạy lại trả 0, không đè trường đã có; test tích hợp Mongo trên database thử tự xóa; test PASS.

## 2. Frontend

- [x] 2.1 [B/B5] `memap-frontend`: `CommunityService.feed` có `q`; ô tìm kiếm trong `CommunityFeed` (debounce, URL `q`, về trang 1, trạng thái không có kết quả kèm xóa từ khóa, lỗi có thử lại, bỏ qua phản hồi cũ). Kiểm chứng: test component cho gõ/đợi/gọi API, tải lại với `q` trong URL, xóa từ khóa, không kết quả, lỗi, phản hồi cũ; test feed hiện có vẫn PASS.
- [x] 2.2 [B/B5] `memap-admin-frontend`: nút "Đánh chỉ mục tìm kiếm" trên màn Duyệt bài Community, hiện số bài đã cập nhật, lỗi giữ nguyên dòng, không báo thành công khi API lỗi. Kiểm chứng: `npm.cmd run build` PASS; kiểm thủ công ở 3.1.

## 3. Kiểm tích hợp và bàn giao

- [x] 3.1 [B/B5] Trên stack local (build lại `roadmap-service`): admin chạy reindex, tìm có dấu/không dấu, khớp nội dung, kết hợp topic/loại, khách tìm được, bài chờ duyệt/bản sửa chờ duyệt không xuất hiện, tải lại URL có `q`. Kiểm chứng: báo cáo + ảnh trong thư mục change; dọn dữ liệu thử.
- [x] 3.2 [B/B5] `./mvnw.cmd test`, `npm.cmd test -- --run`, `npm.cmd run type-check`, `npm.cmd run build` (cả hai frontend); ghi PASS/FAIL/NOT RUN, tách lỗi nền; cập nhật `docs/codex/CONTRACTS.md` (`q`, endpoint reindex). Kiểm chứng: báo cáo bàn giao.
