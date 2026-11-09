# Xác minh — sanitize-submission-html-backend

Ngày 05/11/2026, máy dev Windows, JDK 21. Chạy từ thư mục `roadmap-service`. Chưa chạy trên dữ liệu thật; chưa kiểm trên stack local với bài nộp thật (task 4.2: NOT RUN).

## Thư viện

- `org.jsoup:jsoup:1.23.2` (phát hành 26/08/2026). Bản mới nhất trên Maven Central lúc chọn là 1.24.1 (03/11/2026) nên bị loại vì chưa đủ hai tuần. Không kiểm tra thông báo bảo mật riêng của phiên bản này.
- `./mvnw.cmd -q -DskipTests compile`: thành công. `docker compose build roadmap-service`: **BUILD SUCCESS**, Jsoup được tải từ Maven Central, không cần đổi `Dockerfile`.

## Test

| Lệnh | Kết quả |
| --- | --- |
| `-Dtest=SubmissionHtmlSanitizerTest` | **PASS** 29/29 |
| `-Dtest=SubmissionTextPolicyTest` | **PASS** 5/5 |
| `-Dtest=AssignmentSubmissionServiceImplTest` | **PASS** 18/18 (10 cũ giữ nguyên + 8 mới) |
| `-Dtest=AssignmentSubmissionHtmlBackfillTest` | **PASS** 8/8 |
| `AssignmentSubmissionHtmlBackfillIntegrationTest` với `SUBMISSION_BACKFILL_TEST_MONGO_URI` trỏ tới MongoDB 7 dùng một lần (container riêng, cổng 57017, database tạm đã xóa; stack `memap-mongo` không bị đụng) | **PASS** 1/1: dry-run không đổi byte nào; chế độ ghi chỉ đổi `text_content`, mọi trường khác giữ nguyên; lần chạy thứ hai báo 0; phân trang theo `id` đúng qua 10 dòng với batch 3; dòng không có chữ bị bỏ qua. Mặc định test này bị bỏ qua (cần biến môi trường). |
| `./mvnw.cmd test` (toàn bộ) | 293 test, **0 failure, 2 error**, 34 skipped (gồm test tích hợp cần DB/biến môi trường) |

Hai error của toàn bộ bộ test đều không liên quan thay đổi này:

- `RoadmapServiceApplicationTests.contextLoads`: `UnknownHostException: redis` khi tạo `streamMessageListenerContainer` — host `redis` chỉ phân giải trong mạng Docker (lỗi môi trường).
- `EmbeddingPendingStreamRecoveryTest.failureStaysPendingAndSuccessAcknowledgesReclaimedEntry`: `Only void methods can doNothing()` — cách dùng Mockito trong chính test này (phần đồng bộ embedding). File test và mã nó kiểm thử không bị sửa trong change này; kết luận dựa trên đối chiếu `git status`, chưa chạy lại trên cây sạch.

## Test có thật sự bắt lỗi không (kiểm tra bằng cách phá thử rồi khôi phục)

- Bộ làm sạch: bỏ bước giới hạn `style` → 1 test đỏ; cho phép giao thức `javascript` → 4 test đỏ; bỏ gỡ thẻ `<a>` thiếu `href` → 1 test đỏ.
- Service: bỏ làm sạch khi đọc → 2 test đỏ; lưu thô → 3 test đỏ; bỏ kiểm trần → 1 test đỏ.
- Mọi phá thử đã được khôi phục; các lớp test trên chạy lại PASS.

## Quan sát khi triển khai

- `AssignmentSubmission` dùng `@MongoId` trên `String id` nên `_id` lưu dạng chuỗi (không phải ObjectId); backfill phân trang theo `id` chuỗi và đã được kiểm trên Mongo thật.
- Hành vi Jsoup 1.23.2 với các thẻ không cho phép, đã khóa bằng test: `script`/`style`/`iframe` mất cả nội dung; `textarea`, `form`, `details`, `font`, `svg` bị bỏ thẻ nhưng giữ chữ; link bị từ chối `href` được gỡ thẻ `<a>` và giữ chữ; 6000 tầng `<div>` lồng nhau và ~2 MB không gây lỗi.

## Kiểm chứng trên stack local, API thật (task 4.2) — 05/11/2026

Người dùng cho phép và cung cấp mật khẩu tài khoản thử. Image `roadmap-service` build lại từ code của change, container recreate, **healthy**; log không có dòng backfill nào (mặc định tắt). Bài tập dùng: `…course-2-assignment-1` có sẵn (`TEXT_SUBMISSION`, đang mở, trước đó 0 bài nộp) nên không tạo bài tập mới. Gọi qua gateway `localhost:8090` bằng token thật.

| Bước | Tài khoản | Kết quả |
| --- | --- | --- |
| Gửi `textContent` 200001 ký tự | `student-test` (STUDENT) | **HTTP 400**, mã 1002; DB vẫn 0 bài nộp |
| Gửi `<script>…</script><img onerror=…>` không file | `student-test` | **HTTP 400**, mã 1002; DB vẫn 0 bài nộp |
| Gửi bài có `script`, `img onerror`, link `javascript:`, `<form><input><button>`, `style="position:fixed…"` + `onclick`, cùng đoạn căn lề, đậm/nghiêng và link https hợp lệ | `student-test` | **HTTP 201**; response sạch: mất `script`, `img`, `href` của link xấu (giữ chữ "link xấu"), form (giữ chữ "Đăng nhập"), `style`/`onclick` (giữ chữ "phủ màn hình"); giữ `text-align:center`, đậm, nghiêng, link tốt với `rel="noopener noreferrer nofollow"` và `target="_blank"` |
| Đọc `my-submission` | `student-test` | Cùng nội dung sạch |
| Đọc trực tiếp bản ghi trong Mongo | — | `text_content` **đã lưu ở dạng sạch** (không còn `script`/`onerror`/`javascript:`/`<form`/`position:fixed`/`onclick`) |
| Chèn thủ công một dòng "cũ" lưu thô (`<img onerror>` + `<script>`, student giả) rồi giáo viên đọc danh sách | `teacher-test` (TEACHER) | **HTTP 200**; cả hai dòng sạch (`anyActiveContent=false`); dòng cũ trả `<p>Bài cũ lưu thô</p>` |
| Đọc lại dòng cũ trong Mongo sau khi giáo viên đọc | — | **Vẫn lưu thô** (lần đọc không sửa dữ liệu) |

Dọn dẹp: đã xóa đúng 2 bản ghi thử (`qa-legacy-submission-1` và bài nộp do học sinh gửi); còn 0 bài nộp, 8 bài tập và 5 roadmap nguyên vẹn. Trình duyệt thử được trả về phiên `teacher-test`.

Chưa kiểm: hiển thị trên giao diện thật của giáo viên (xem UI chấm bài); trường hợp có file đính kèm trên stack thật; backfill trên dữ liệu thật (không chạy). Mỗi ca chạy một lần.
