# Tasks

## 1. Tạo Assignment từ Library

- [ ] 1.1 [B/B-P2, F03] Trong `memap-frontend`, ẩn Roadmap trong dialog tạo Assignment từ Content Library và bảo đảm route lưu asset vào Library; giữ nguyên lựa chọn scope của Flashcard. Xác minh bằng test component và thao tác tạo asset không truyền `roadmapId`.

## 2. Unlimited Assignment rounds

- [ ] 2.1 [B/B-P2, F03] Trong `roadmap-service`, cho phép submit tạo round mới sau mọi round đã gửi, giữ nguyên round cũ và liên kết redo khi có; giữ nguyên quyền, scope, version và thời hạn. Xác minh bằng test service cho lần đầu, pending, graded, redo, version lịch sử và hết hạn.

- [ ] 2.2 [B/B-P2, F03/C-C3, F06] Xác minh API và UI trả round mới nhất làm trạng thái hiện hành, lịch sử giữ đủ các round cũ và không trộn allocation/activity. Chạy test tích hợp phù hợp trong môi trường test.
