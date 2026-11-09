# Proposal

## Why

Bài nộp dạng văn bản của học sinh được backend lưu **nguyên văn** rồi trả lại cho giáo viên và chính học sinh. `AssignmentSubmissionServiceImpl.submit` gán `request.getTextContent()` vào `AssignmentSubmission.textContent` mà không làm sạch, không giới hạn độ dài; `roadmap-service` không có thư viện làm sạch HTML nào (không Jsoup, không OWASP sanitizer; chỉ có `sanitizeStyleMap` cho style node roadmap). Frontend hiển thị trường này bằng `dangerouslySetInnerHTML`.

Hậu quả: một học sinh gọi thẳng API (không qua editor TipTap) với `<img src=x onerror=…>` thì script chạy trong phiên của giáo viên khi mở bài nộp, dùng được token của giáo viên để sửa điểm hoặc đọc dữ liệu lớp (XSS lưu trữ). Giao diện soạn thảo chỉ làm sạch ở phía trình duyệt nên không chặn được việc này.

Lớp hiển thị đã được vá (frontend, ngày 05/11/2026): hai chỗ render bài nộp giờ qua `sanitizeSubmissionHtml` (whitelist thẻ). Đó chỉ là một lớp phòng thủ. Dữ liệu trong DB, API response và mọi consumer tương lai (xuất PDF, email thông báo, dashboard của C) vẫn có thể nhận HTML thô. Change này đặt phòng thủ chính ở backend.

## What Changes

- Owner B (assignment/bài nộp), reviewer A, C chỉ được báo nếu có consumer dữ liệu bài nộp bên lớp/dashboard (khảo sát ngày 05/11/2026: không có service nào khác đọc `textContent`). Task nhóm B2 (kết quả/bài nộp). Không đổi Dxx nào còn OPEN.
- **Làm sạch khi lưu.** Thêm một thành phần làm sạch HTML bằng allow-list (cùng tập thẻ với helper frontend `sanitizeSubmissionHtml`), dùng cho `submit`. Nội dung lưu vào `text_content` là bản đã làm sạch.
- **Làm sạch khi đọc cho dữ liệu cũ.** Response bài nộp đi qua cùng bộ làm sạch, để các dòng đã lưu thô trước đây không còn được trả thô, không phụ thuộc việc chạy backfill.
- **Giới hạn độ dài.** `textContent` có trần cấu hình được (mặc định 200 000 ký tự HTML thô trước khi làm sạch); vượt trần trả lỗi validation hiện có (`METHOD_ARGUMENT_NOT_VALID`), không thêm mã lỗi mới.
- **Bài nộp rỗng sau khi làm sạch.** Nếu nội dung thô có chữ nhưng sau làm sạch không còn văn bản hiển thị (ví dụ chỉ có `<script>`) và không có file đính kèm, từ chối như quy tắc "ít nhất một trong textContent/fileIds".
- **Backfill tùy chọn, mặc định chỉ báo cáo.** Runner bật bằng cấu hình, mặc định dry-run (đếm số dòng sẽ đổi, không ghi). Ghi chỉ khi bật cờ riêng; theo mẫu runner migration hiện có. Không tự chạy trên dữ liệu thật.
- **Giữ lớp frontend** như phòng thủ chiều sâu; không sửa frontend trong change này.

**Ngoài phạm vi:**
- Siết cấu hình DOMPurify của khung chat AI (đã ghi ở `improve-node-chat-answer-quality/evaluation.md`).
- Làm sạch các trường văn bản khác: nhận xét/feedback của giáo viên và mô tả bài tập hiện được frontend hiển thị dạng text, nhưng chưa kiểm tra mọi consumer; ghi là việc theo dõi.
- Nội dung node roadmap (A) và nội dung quiz/câu hỏi.
- Hạn mức dung lượng file nộp (storage-service, A).
- Thay đổi schema Mongo hoặc API public.

## Capabilities

### New Capabilities
- `assignment-submission-content-safety`: hành vi an toàn của nội dung văn bản bài nộp, gồm làm sạch khi lưu và khi đọc, giới hạn độ dài, xử lý nội dung rỗng sau làm sạch và backfill dữ liệu cũ. Không có capability bài nộp/assignment nào trong `openspec/specs/` nên đây là capability mới, tách khỏi quy tắc chấm điểm và nộp bài.

### Modified Capabilities
- (không có — main specs hiện chưa có capability bài nộp)

## Impact

- **`roadmap-service`:**
  - Thêm thư viện làm sạch HTML vào `pom.xml` (chưa có trong dự án; phiên bản cố định, xác minh khi apply).
  - Thêm một component làm sạch.
  - Sửa `AssignmentSubmissionServiceImpl.submit` và đường mapping response.
  - Thêm `@Size` cho `SubmitAssignmentRequest.textContent` và một runner backfill.
- **Tương thích:** không đổi hình dạng API. Client nhận nội dung đã làm sạch. Bài nộp hợp lệ do editor tạo ra giữ nguyên nội dung hiển thị; thẻ/thuộc tính ngoài allow-list bị loại.
- **Rủi ro dữ liệu:** làm sạch khi lưu là thay đổi có mất mát (không phục hồi được phần bị loại). Chấp nhận vì phần bị loại là mã chủ động; backfill mặc định chỉ báo cáo để người vận hành quyết định.
- **Phụ thuộc:** không phụ thuộc change khác. Có thể làm độc lập với `improve-node-chat-answer-quality`.
- **Docs:** cập nhật `docs/codex/` (mục verification hoặc contract bài nộp) khi apply.
