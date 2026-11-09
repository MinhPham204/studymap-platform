# Proposal

## Why

Luồng AI hiện sinh MCQ theo title, chưa tạo đủ MCQ/TF/SA/flashcard từ nội dung node và chưa có bản cần duyệt riêng. B1/F03 cần nền sinh, kiểm tra kết quả và review an toàn trước khi ghép hợp đồng nguồn/version của A.

## What Changes

- Owner B, reviewer chính A; C review quyền và tác động kết quả. Truy vết B-P1-01–26 trong docs/implementation-plan/member-b/PHASE-01-KNOWLEDGE-CHECK.md.
- Tái sử dụng AIChatExecutor và module learning, không tạo microservice hay hệ làm bài riêng.
- Bổ sung DTO nội bộ/prompt/semantic validation cho bốn loại; lỗi rỗng, schema, provider/timeout và thay đổi nguồn không thành kết quả hợp lệ.
- Bổ sung orchestration draft riêng tư trong learning qua Source/Generator/Store port; kiểm thử store/nguồn in-memory trong test, lượt đầu chưa đăng ký Spring bean/HTTP/Mongo mặc định; các lượt tiếp đã nối runtime theo thiết kế hiện tại.
- Bổ sung UI generate/review/edit/delete/save/reload thông qua adapter được inject, test bằng adapter giả. Lượt đầu component độc lập; lượt tiếp đã gắn vào node thật với source API kiểm tra owner; không hiển thị dữ liệu thử như dữ liệu đã lưu server.
- Apply tiếp theo yêu cầu không cần A/C xác nhận: đã gắn node entry + shared axios client, API private draft/source/latest/regenerate, adapter đọc node đã lưu, Mongo private family CAS với embedded Quiz/FlashcardSet và AI internal endpoint/HTTP transport có service key. Test dùng mocks/converter, chưa chạy app/DB/provider; ghi đè trạng thái chỉ-stub trước đó, không coi các giới hạn nguồn/version đã hết.
- Theo xác nhận người dùng 23/10/2026: sinh từ cả Draft/Published, đợt đầu chỉ văn bản node; chỉ chủ roadmap sinh và người tạo quản lý draft. Nguồn Draft đổi phải sinh lại; Published V1 không bị thay bởi Draft/V2.
- Tách quiz và FlashcardSet nhưng liên kết cùng lần sinh/nguồn để review chung. Tạo lại tạo bản mới, chỉ thay bản cũ sau khi bản mới lưu thành công; giữ record cũ riêng tư và ẩn khỏi danh sách chính. Cho lưu draft rỗng; không tự approve/publish.
- D02 đã CONFIRMED: yêu cầu theo cả quiz/bộ flashcard, mặc định do người tạo chọn và có thể chưa chọn ở draft; yêu cầu riêng từng lần giao/lớp. Chọn/duyệt/thực thi theo lần giao thuộc B2/C2.
- D09 CONFIRMED: owner chủ động xuất bản roadmap đã lưu thành snapshot riêng; bổ sung canonical revision qua repository/realtime và transaction fence. Kiểm chứng DB/JWT/realtime/E2E thật vẫn còn, không chờ A/C và không thu hẹp nghiệm thu bằng demo memory.

## Capabilities

### New Capabilities

- `node-knowledge-check`: sinh nội dung theo node/revision, validate và review draft riêng tư; bao gồm lỗi và quyền ở boundary.

### Modified Capabilities

Không có main spec hiện hữu; inventory CLI đang rỗng.

## Impact

Repo: roadmap-ai-service, roadmap-service, memap-frontend, docs và OpenSpec root. Theo xác nhận D09 mới, B bổ sung nguồn Published thủ công và revision repository/realtime, source/write transaction fence; không còn fingerprint-only. B1 private UI/API tiếp tục dùng service hiện hữu, không cần A/C xác nhận và không ghi review giả. Snapshot B1 không thay toàn bộ A2/file lifecycle. Mongo transaction yêu cầu deployment hỗ trợ, chưa thay compose/chạy DB. Không chạy provider/seed/migration/integration/E2E, commit/push/deploy; giữ thay đổi có sẵn của người khác. CT-03/allocation/chấm/phát hành assessment thuộc B2/C2; D03 vẫn OPEN. Chi tiết design/evidence và hướng dẫn thử giao diện riêng trong docs.
