# Design

## Context

Đường đi của nội dung văn bản bài nộp (đã đọc mã ngày 05/11/2026):

1. Frontend soạn bằng TipTap (StarterKit, Underline, Highlight, Link, TextAlign) và gọi `submitText` → `SubmitAssignmentRequest.textContent` (`String`, không `@Size`; chỉ có `@AssertTrue isAtLeastOnePresent` yêu cầu một trong `textContent`/`fileIds`).
2. `AssignmentSubmissionServiceImpl.submit` (khoảng dòng 151) gán `submission.setTextContent(request.getTextContent())`. Đây là **chỗ ghi duy nhất** của `text_content` trong `roadmap-service`.
3. Đọc qua `getSubmissions` (giáo viên) và `getMySubmission` (học sinh), cả hai ánh xạ bằng MapStruct `AssignmentSubmissionMapper.toAssignmentSubmissionResponse`, trường `textContent` ánh xạ theo tên.
4. Frontend map `content ← textContent` và hiển thị bằng `dangerouslySetInnerHTML`. Từ 05/11/2026 hai chỗ này đã qua `sanitizeSubmissionHtml` (allow-list, chỉ giữ `text-align`, link `rel` an toàn).

Khảo sát khác: không service nào ngoài `roadmap-service` đọc `textContent`; `roadmap-service` chưa có thư viện làm sạch HTML (không Jsoup trong `pom.xml` hay `~/.m2`); JSON body không có trần kích thước riêng (chỉ `spring.servlet.multipart` 5 MB cho multipart); đã có mẫu runner migration bật bằng cấu hình (`AssignmentSubmissionRoundIndexMigrationRunner`, `@ConditionalOnProperty`). `ErrorCode` của service có mã số trùng giữa A/B/C (1031–1034, 1041) nên change này **không thêm mã lỗi mới**.

## Goals / Non-Goals

**Goals:**
- Không lưu và không trả HTML chủ động từ bài nộp, kể cả khi gọi API trực tiếp và với bản ghi cũ.
- Giữ nguyên định dạng mà editor hiện tại tạo ra.
- Giới hạn kích thước và xử lý bài nộp rỗng sau làm sạch mà không đổi quyền, trạng thái, lịch sử.
- Có đường dọn dữ liệu cũ an toàn, mặc định không ghi.

**Non-Goals:**
- Thay đổi API/DTO/schema Mongo; sửa frontend; làm sạch các trường văn bản khác (feedback, mô tả bài tập); nội dung node, quiz.
- Kiểm duyệt nội dung (từ ngữ, spam). Đây chỉ là an toàn markup.

## Decisions

### 1. Dùng Jsoup `Safelist` thay vì tự viết regex

Thêm `org.jsoup:jsoup` (phiên bản cố định, chọn bản ổn định đã phát hành ít nhất hai tuần và xác minh trên Maven Central lúc apply) vào `roadmap-service/pom.xml`. Spring Boot không quản lý phiên bản này nên phải khai báo tường minh.

Phương án khác đã cân nhắc:
- OWASP Java HTML Sanitizer: cũng phù hợp, nhưng Jsoup có API ngắn hơn, đã dùng rộng và parse theo HTML5 như trình duyệt, giảm khác biệt trình phân tích giữa backend và trình duyệt (nguồn gốc của nhiều lỗi bypass).
- Escape toàn bộ HTML (`HtmlUtils.htmlEscape`): an toàn nhưng làm mất định dạng người dùng soạn, và frontend đang render HTML.
- Regex: dễ bị bypass, loại bỏ.

### 2. Một component `SubmissionHtmlSanitizer`, hai điểm gọi

Component Spring nhỏ (không trạng thái) trong `com.techmap.learning` với `String sanitize(String html)` và `boolean hasVisibleText(String sanitizedHtml)`.

- **Khi lưu:** trong `submit`, sau kiểm tra trần độ dài và trước `setTextContent`. Lưu bản đã làm sạch.
- **Khi đọc:** sau `toAssignmentSubmissionResponse`, đặt `textContent` của response bằng `sanitize(entity.textContent)`. Không ghi ngược vào DB. Làm ở lớp service (hoặc `@Mapping` với `qualifiedByName`), chọn cách ít đổi mapper nhất khi apply; kết quả phải giống nhau cho cả `getSubmissions` và `getMySubmission`.

Lý do làm cả hai: làm sạch khi lưu bảo vệ consumer tương lai đọc thẳng DB; làm sạch khi đọc bảo vệ bản ghi cũ ngay lập tức, không phụ thuộc thời điểm chạy backfill. Chi phí đọc nhỏ (một trang bài nộp, đã có phân trang).

Bất biến để chống lặp: làm sạch lặp lại trên kết quả đã sạch phải không đổi (idempotent); test kiểm.

### 3. Chính sách allow-list (khớp frontend)

Thẻ: `p, br, hr, div, span, blockquote, pre, code, strong, b, em, i, u, s, mark, h1–h6, ul, ol, li, a, table, thead, tbody, tr, th, td`. Thuộc tính: `href, title` (và `colspan, rowspan` cho ô bảng), `style` chỉ khi khớp đúng `text-align: left|right|center|justify` (xử lý bằng bước hậu kiểm sau `Jsoup.clean`, vì `Safelist` không lọc giá trị style). Giao thức link: `http, https, mailto`. Link giữ lại được thêm `rel="noopener noreferrer nofollow"` và `target="_blank"`. Không cho ảnh, `data-*`, `aria-*`, `class`/`id`.

Khớp với `sanitizeSubmissionHtml.ts` ở frontend; hai bên có thể khác nhau chút ở trường hợp biên và không bắt buộc giống từng byte, nhưng test của change này kiểm cùng một bộ payload và cùng một bộ nội dung hợp lệ để phát hiện lệch. `Document.OutputSettings.prettyPrint(false)` để không chèn xuống dòng, và giữ `escapeMode` mặc định (base) để không làm hỏng ký tự tiếng Việt.

Nội dung bên trong `script`/`style` bị bỏ hoàn toàn (Jsoup coi là `DataNode`); chữ trong các thẻ không được phép khác được giữ (Jsoup bỏ thẻ, giữ text node). Hành vi của `iframe`, `textarea` ở phiên bản Jsoup được chọn cần được test khóa lại, và spec chỉ cam kết cho `script`/`style`.

### 4. Trần độ dài, kiểm trước khi làm sạch

`@Size(max = …)` trên `SubmitAssignmentRequest.textContent`, giá trị từ cấu hình `app.learning.submission-text-max-chars` (mặc định 200 000). Cách gắn giá trị cấu hình vào annotation tĩnh không trực tiếp được; nên kiểm trong `submit` (đầu phương thức, trước mọi truy vấn DB) và ném `AppException(ErrorCode.METHOD_ARGUMENT_NOT_VALID)`, mã hiện có (HTTP 400). Không thêm mã mới vì số mã đang va chạm giữa A/B/C. Giới hạn đặt trên chuỗi thô vì đó là thứ client kiểm soát; làm sạch chỉ làm ngắn lại. Giá trị mặc định chọn rộng so với bài nộp thật (đủ vài chục trang văn bản) và chỉ để chặn lạm dụng. Đây là ngưỡng kỹ thuật, có thể đổi bằng cấu hình, không phải quyết định nghiệp vụ Dxx.

### 5. Nội dung rỗng sau làm sạch

`hasVisibleText` kiểm văn bản sau khi bỏ thẻ và khoảng trắng. Quy tắc: nếu `textContent` thô không rỗng nhưng bản sạch không có văn bản hiển thị và `fileIds` rỗng, ném cùng lỗi validation như khi thiếu cả hai. Nếu có file hợp lệ thì chấp nhận và lưu `textContent` rỗng (hoặc null). Tránh trường hợp bài nộp "Đã nộp" nhưng giáo viên thấy trống.

Không thay `isAtLeastOnePresent` (chạy trước ở lớp validation); kiểm bổ sung nằm trong `submit` vì cần kết quả làm sạch. Quy tắc nộp lặp, vòng làm lại, cửa sổ thời hạn, allocation/phiên bản giữ nguyên; kiểm tra mới đặt sau các kiểm tra quyền/thời hạn để không đổi thứ tự lỗi hiện có (lỗi quyền vẫn ưu tiên hơn lỗi nội dung).

### 6. Backfill: dry-run mặc định, ghi cần cờ riêng

`SubmissionHtmlBackfill` (+ runner theo mẫu `ApplicationRunner` + `@ConditionalOnProperty`):

- `app.learning.submission-html-backfill=true` bật runner; **mặc định tắt**.
- `app.learning.submission-html-backfill-write=true` mới ghi; mặc định `false` = dry-run, chỉ log số bản ghi sẽ đổi và id (không log nội dung).
- Duyệt theo trang (batch cấu hình được), chỉ cập nhật `text_content` bằng `updateFirst` theo id khi bản sạch khác bản cũ; không đụng trường khác, không xóa bản ghi. Idempotent nhờ Quyết định 2.
- Không tự chạy trong test hay khi khởi động nếu chưa bật; không chạy trên dữ liệu thật trong phạm vi change này (phù hợp quy tắc repo). Ghi hướng dẫn chạy trên bản sao/DB thử và backup trước khi bật ghi.

Rollback: backfill là thay đổi có mất mát. Trước khi bật ghi trên môi trường có dữ liệu cần backup collection `AssignmentSubmission`; sau ghi không có cách tự khôi phục phần đã bị loại.

### 7. Tương thích và triển khai

- Hình dạng API không đổi; client cũ nhận nội dung đã làm sạch. Frontend đã vá có thể triển khai trước hoặc sau, độc lập.
- Triển khai: gửi bản có làm sạch khi lưu và khi đọc trước; backfill là bước vận hành riêng sau đó. Thứ tự này đảm bảo không có khoảng thời gian dữ liệu cũ bị trả thô.
- Tải: Jsoup parse trên mỗi trang đọc (≤ vài chục bài nộp) và mỗi lần nộp; không đáng kể so với I/O Mongo.

## Risks / Trade-offs

- **Allow-list quá chặt làm hỏng bài hợp lệ** (ví dụ bài dán từ Word có ảnh, màu chữ). Giảm thiểu: bộ test với mẫu nội dung từ editor hiện tại; ảnh không được cho phép vì editor bài nộp không tạo ảnh; có thể mở rộng allow-list bằng một change nhỏ nếu giáo viên báo mất nội dung.
- **Mất mát khi lưu và backfill** không phục hồi được phần bị loại. Chấp nhận vì là mã chủ động; backfill mặc định chỉ báo cáo.
- **Hai allow-list (frontend và backend) có thể lệch theo thời gian.** Giảm thiểu: cùng bộ payload trong test hai phía; ghi trong docs. Backend là nguồn chính.
- **Lỗi phiên bản thư viện** (Jsoup có lịch sử sửa lỗi bypass hiếm). Giảm thiểu: phiên bản cố định, kiểm lại khi nâng cấp bằng chính bộ payload; frontend vẫn là lớp thứ hai.
- **Trần độ dài chặn nhầm bài rất dài** — cấu hình được, mặc định rộng.
- **Chưa phủ các trường văn bản khác** (feedback, mô tả bài tập): ghi là việc theo dõi, cần khảo sát riêng.
