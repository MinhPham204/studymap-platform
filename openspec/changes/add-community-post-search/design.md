# Design

## Context

Xem proposal.md. Hiện trạng: `CommunityService.feed(topicId, type, sort, page, size)` dựng `Criteria` từ `publicPosts()` (chưa xóa, chưa ẩn, trạng thái duyệt `APPROVED` hoặc thiếu trường) cộng lọc topic/loại, sắp `recent`/`replies`. Nội dung bài lưu HTML (`body_format=HTML`) hoặc chữ thuần (PLAIN, bài cũ). Bản sửa chờ duyệt nằm trong `pending_revision`, trường chính giữ bản đang hiển thị. Số bài hiện tại nhỏ (26 bài trên stack local ngày 16/11/2026).

## Goals / Non-Goals

**Goals:** tìm không dấu ổn định với tiếng Việt; không lộ bài chưa công khai hay bản sửa chưa duyệt; không tự sửa dữ liệu cũ khi khởi động.

**Non-Goals:** xếp hạng theo độ liên quan, tìm trong trả lời, hiệu năng cho hàng trăm nghìn bài.

## Decisions

### D1. Trường chuẩn hóa `search_text`
`search_text = normalize(title + " " + plainText(body))`, trong đó `plainText` dùng jsoup `text()` cho HTML và giữ nguyên cho PLAIN; `normalize` = chữ thường theo `Locale.ROOT`, Unicode NFD rồi bỏ dấu kết hợp, `đ/Đ` → `d`, gộp khoảng trắng. Ghi khi tạo bài, khi sửa bài chưa duyệt (ghi thẳng trường chính) và khi duyệt bản sửa; sửa bài đã duyệt chỉ ghi `pending_revision` nên không đổi `search_text`.
- Thay thế: text index MongoDB trên `title`/`body` (index text không đổi `đ` thành `d` và có đánh cả tên thẻ HTML); Atlas Search/Elasticsearch (hạ tầng mới).

### D2. So khớp bằng biểu thức chính quy theo từng từ
Từ khóa được chuẩn hóa như D1, tách theo khoảng trắng, lấy tối đa 5 từ, mỗi từ được escape (`Pattern.quote`) và thêm điều kiện `search_text` chứa từ đó (AND). Kết hợp với `publicPosts()` và các lọc hiện có; sắp xếp/phân trang giữ nguyên.
- Lý do chọn regex thay vì text index: khớp được một phần từ ("trin" khớp "trinh") và kiểm soát được chuẩn hóa. Regex không dùng được index nên quét các bài công khai; chấp nhận ở quy mô hiện tại.

### D3. Đánh chỉ mục bài cũ do admin chủ động
`POST /api/admin/community/search/reindex` (ADMIN): duyệt theo lô 200 các bài `search_text` không tồn tại, tính và ghi có điều kiện `search_text` vẫn chưa tồn tại (không đè bản ghi vừa được ghi bởi luồng thường). Trả `{updated}`; audit `COMMUNITY_SEARCH_REINDEX` qua `AdminAuditOutboxWriter`. Không chạy tự động khi khởi động, theo quy tắc không tự chạy cập nhật dữ liệu trên DB thật.
- Thay thế: runner khi khởi động (tự sửa dữ liệu thật mỗi lần deploy); tìm dự phòng trên `title/body` cho bài thiếu trường (không bỏ dấu được trên dữ liệu thô).

### D4. Frontend
`CommunityService.feed` thêm `q`. `CommunityFeed` thêm ô tìm kiếm trong thanh lọc, debounce 300ms, đọc/ghi `q` vào query string bằng `useSearchParams`, về trang 1 khi đổi từ khóa, bỏ qua phản hồi cũ (đã có cơ chế `active`). Chỉ số "N discussions" ở header vẫn là tổng không lọc. Admin: nút ở màn Duyệt bài gọi reindex và hiện số bài.

## Risks / Trade-offs

- [Quét toàn bộ bài công khai mỗi lần tìm] → giới hạn 5 từ, độ dài 2–100; theo dõi khi dữ liệu lớn; chuyển sang text index/n-gram ở change sau.
- [Bài cũ không tìm thấy nếu admin chưa chạy reindex] → hướng dẫn trong báo cáo bàn giao; nút ở màn admin.
- [Ghi `search_text` sai khi một luồng ghi mới bị bỏ sót] → test cho mọi đường ghi (tạo, sửa PENDING/REJECTED, duyệt bản sửa); reindex chỉ xử lý bài thiếu trường nên không sửa được bài đã có trường sai — có test đối chiếu.
- [Lộ bài chưa duyệt qua tìm kiếm] → điều kiện tìm luôn nằm trên `publicPosts()`; test cho từng trạng thái.

## Migration Plan

Không migration tự động. Sau khi deploy, admin chạy reindex trên môi trường thử để bài cũ tìm được; trên môi trường thật chỉ chạy khi chủ dự án đồng ý. Rollback: bỏ qua trường `search_text` (tùy chọn), tham số `q` bị bỏ qua bởi bản cũ.
