# Tasks

## 1. Hợp đồng và scope

- [x] 1.1 [B/F03, A/A5, C/C3] Reconcile active quiz/content/PDF/completion changes với personal scope và Complete mới; xác minh strict validation các change liên quan, không sửa checkbox chưa kiểm chứng.
- [x] 1.2 [B/F02] Audit marker bắt đầu và personal data hiện hữu, xác định giải pháp idempotent cả graph rỗng; ghi API và test concurrency/legacy.

## 2. P0 learning và Published

- [x] 2.1 [B/F07] Thêm Start/Continue và clone theo quyền vào preview, không ghi khi preview; kiểm thử role, loading, lỗi và idempotency.
- [x] 2.2 [A/A5] Workspace đọc Published và ghép progress theo Published, bảo vệ legacy callers; test draft khác Published, node thêm/xóa, reload.
- [x] 2.3 [A/A5] Content/PDF Complete server-authoritative cho STUDENT/TEACHER, giữ video tracking và tracker cũ bị hoãn; test completion, revision và error/loading.
- [x] 2.4 [A/B/C] Bảo vệ Published, progress, evidence, file/media theo quyền personal/allocation và revocation; test direct IDs, private, delete, restore và privacy.

## 3. P1 tích hợp học

- [x] 3.1 [B/F02] Learning Roadmaps trong My Learning cho STUDENT/TEACHER, progress và unavailable an toàn; test danh sách, quyền, empty/error và reload.
- [x] 3.2 [B/F03] Tích hợp Quiz, Flashcard, Assignment, AI, Discussion, bookmark/note theo personal contract; test quyền, scope và không có class-only data. Discussion của roadmap PUBLIC đọc/ghi node thuộc Published hiện hành; Assignment personal dùng submit contract hiện hữu, nhưng schema chưa có cờ required riêng nên không tự chặn node completion.
- [x] 3.3 [C/C3] NodeCompletionService tính required Published content/resource/activity theo scope, không trộn allocation; test pending, optional, quiz pass và revision.

## 4. P2 xác minh tích hợp

- [x] 4.1 [A/B/C] Chạy frontend tests/type-check/build và backend unit/integration phù hợp; báo PASS/FAIL/NOT RUN và baseline. Type-check current FAIL (35 diagnostics; HEAD baseline 47), hai lỗi mới tại ContentLibraryPage ngoài phạm vi Public Learning.
- [ ] 4.2 [A/B/C] Kiểm thử runtime/E2E trong môi trường cô lập: roles, preview/start/reload, activity, completion, hai allocation, publish, revoke/restore, clone và Draft; review diff từng repo.

## 5. Simplified My Learning MVP được giao

- [x] 5.1 [B/F02, C review] Mở rộng marker tối thiểu theo allocation và truy xuất allocation hợp lệ có start date, bảo đảm authorization, idempotency và không lộ metadata; test personal/allocation, quyền và hai lớp.
- [x] 5.2 [B/F02] Ghi marker khi mở workspace học đúng context; không ghi preview, Draft hoặc teacher class management; public Start và personal workspace dùng implementation hiện hữu.
- [x] 5.3 [B/F02] Chỉ hiển thị Personal Learning và Class Roadmaps trên My Learning, giữ nguyên saved item source/API/data; hỗ trợ teacher, loading/empty/error/unavailable và route đúng context.
- [x] 5.4 [B/F02, A/C review] Chạy focused tests/build phù hợp; chỉ xác nhận runtime khi có môi trường cô lập, ghi rõ giới hạn và acceptance thực tế. Runtime/E2E chưa chạy vì chưa xác nhận được môi trường cô lập.
