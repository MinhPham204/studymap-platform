# Tasks

Owner B (bài nộp), reviewer A; C chỉ cần biết nếu có consumer dữ liệu bài nộp (khảo sát ngày 05/11/2026: không có). Repo: `roadmap-service`, `docs`. Không Dxx OPEN chặn. Lệnh Maven chạy trong `roadmap-service`; test dùng dữ liệu giả/mock, không chạy backfill ghi trên DB thật.

## 1. Thư viện và bộ làm sạch

- [x] 1.1 [B] Thêm `org.jsoup:jsoup` vào `roadmap-service/pom.xml` với phiên bản cố định, đã phát hành ít nhất hai tuần (xác minh trên Maven Central); xác nhận `./mvnw.cmd -q -DskipTests compile` thành công và build Docker không cần thay đổi khác.
- [x] 1.2 [B] Tạo `SubmissionHtmlSanitizer` (component trong `com.techmap.learning`) với `sanitize` và `hasVisibleText` theo allow-list ở design: thẻ, `href/title/colspan/rowspan`, `style` chỉ `text-align`, giao thức `http/https/mailto`, link có `rel`/`target` an toàn, `prettyPrint(false)`, tiếng Việt không bị đổi ký tự.
- [x] 1.3 [B] Viết `SubmissionHtmlSanitizerTest`: các payload (script, `img onerror`, svg onload, iframe, `details ontoggle`, form/input/button, `<style>`, `javascript:`/`data:` href, `style` có position/z-index, sự kiện trên thẻ hợp lệ), nội dung hợp lệ giữ nguyên (đậm/nghiêng/gạch chân/danh sách/tiêu đề/trích dẫn/bảng/căn lề/tiếng Việt có dấu), chữ trong thẻ không cho phép được giữ, nội dung `script`/`style` bị bỏ, idempotent (làm sạch hai lần = một lần), null/rỗng, nội dung rất dài; khóa lại hành vi `iframe`/`textarea` của phiên bản đã chọn; chạy `./mvnw.cmd -Dtest=SubmissionHtmlSanitizerTest test`.

## 2. Làm sạch khi lưu và khi đọc

- [x] 2.1 [B] Thêm cấu hình `app.learning.submission-text-max-chars` (mặc định 200000); trong `AssignmentSubmissionServiceImpl.submit` kiểm trần trên chuỗi thô ngay đầu phương thức bằng `ErrorCode.METHOD_ARGUMENT_NOT_VALID`, rồi làm sạch trước `setTextContent`; nếu thô có chữ nhưng sạch không còn chữ hiển thị và không có file thì từ chối cùng lỗi, đặt sau các kiểm tra quyền/thời hạn/nộp lặp để thứ tự lỗi hiện có không đổi; có file thì lưu `textContent` rỗng.
- [x] 2.2 [B] Làm sạch `textContent` trong response ở cả `getSubmissions` và `getMySubmission` (cùng một chỗ dùng chung), không ghi ngược DB; không đổi chữ ký API.
- [x] 2.3 [B] Mở rộng `AssignmentSubmissionServiceImplTest` (mock repository): nộp có mã chủ động lưu bản sạch; đúng trần chấp nhận, vượt trần từ chối trước khi chạm repository; chỉ `<script>` không file bị từ chối, có file được chấp nhận; bản ghi cũ chứa `onerror` được trả sạch ở cả hai đường đọc và `save` không bị gọi khi đọc; nộp lặp, vòng làm lại, ngoài thời hạn, sai quyền vẫn cho đúng lỗi cũ; chạy `./mvnw.cmd -Dtest=AssignmentSubmissionServiceImplTest test`.

## 3. Backfill dữ liệu cũ

- [x] 3.1 [B] Tạo `SubmissionHtmlBackfill` và runner theo mẫu `AssignmentSubmissionRoundIndexMigrationRunner`: bật bằng `app.learning.submission-html-backfill`, ghi chỉ khi `app.learning.submission-html-backfill-write=true`, mặc định dry-run; duyệt theo trang, chỉ cập nhật `text_content` theo id, log số lượng và id (không log nội dung), idempotent, không xóa bản ghi.
- [x] 3.2 [B] Test backfill với `MongoTemplate` mock hoặc DB thử cô lập: dry-run không ghi và báo đúng số bản ghi cần đổi; chế độ ghi sửa đúng bản ghi và lần chạy thứ hai báo 0; không bật cờ thì runner không được tạo; bản ghi không có `text_content` bị bỏ qua. Không chạy trên DB đang dùng thật.

## 4. Kiểm chứng và tài liệu

- [x] 4.1 [B] Chạy `./mvnw.cmd test` trong `roadmap-service`; ghi PASS/FAIL/NOT RUN, tách lỗi baseline (test cần DB/Keycloak) khỏi lỗi mới; không bỏ test lỗi để làm xanh.
- [x] 4.2 [B] Trên stack local đã rebuild: nộp một bài qua API bằng tài khoản học sinh thử có `<img src=x onerror=…>` và `<script>`, đọc lại bằng tài khoản giáo viên thử, ghi kết quả; cần dữ liệu thử riêng và xin phép trước khi tạo bài tập/bài nộp thử, rồi dọn đúng bản ghi đã tạo.
- [x] 4.3 [B] Cập nhật `docs/codex/` (VERIFICATION hoặc tài liệu bài nộp phù hợp): chính sách allow-list, trần độ dài, cách chạy backfill dry-run/ghi, backup trước khi ghi, giới hạn đã biết (các trường văn bản khác chưa phủ; allow-list frontend/backend có thể lệch), trạng thái review thực tế.

## 5. Bàn giao

- [ ] 5.1 [B] Gửi A review thay đổi lưu/đọc bài nộp; báo C nếu có consumer dữ liệu bài nộp ở lớp/dashboard; ghi trạng thái review thực tế, không ghi giả; chỉ archive/commit/push theo yêu cầu riêng.
