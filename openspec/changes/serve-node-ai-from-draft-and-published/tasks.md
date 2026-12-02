# Tasks

Owner và người thực hiện: B. Reviewer: A (nguồn), C (quyền). Chỉ apply khi B yêu cầu. Working tree `roadmap-service` đang có thay đổi chưa commit của change khác: giữ nguyên. B đã chốt gộp nhóm 2–3. Thứ tự và chi tiết thực hiện ở `CODEX_PLAN.md`.

## 0. Đầu vào cần chốt

- [x] 0.1 [B/B1] Ghi câu trả lời Q1–Q3 (người xác nhận, ngày) vào `design.md`; nếu khác đề xuất thì cập nhật proposal/specs/tasks và validate lại. Chặn nhóm 1–4. Chốt 28/11/2026: theo đề xuất, F5 sửa trong change này.
- [x] 0.2 [B/B1, A/C review] Kiểm SURVEY F5 bằng test: roadmap không có `RoadmapPublishedCurrent` nhưng có snapshot knowledge check thì `getCurrent` trả gì cho người `VIEW`. Kết quả 28/11/2026: **lộ**, test mock PASS, xem `CONSUMERS-F1-F5.md`; A/C chưa review, chưa kiểm trên Mongo thật.
- [ ] 0.3 [B/B1, A review, C quyền] Tách snapshot knowledge check khỏi các reader version của A (đề xuất trong `CONSUMERS-F1-F5.md`, bước 1; không chuyển dữ liệu) và có test hồi quy. Chặn nhóm 1 và task 2.3.

## 1. Nguồn node cho chat và tóm tắt (`roadmap-service`)

- [ ] 1.1 [B/B1] Thêm thành phần chọn nguồn chỉ đọc (Draft, Published, seed khi chưa có Draft); test từng nhánh, xác minh không có lệnh ghi và không rơi nguồn khi thiếu node.
- [ ] 1.2 [B/B1] Cho `chat-source` dùng thành phần đó cho bài, tên và node lân cận, với revision theo loại nguồn và nội dung; cập nhật `NodeChatSourceTest` gồm ma trận owner/`EDIT`/`VIEW`/`PUBLIC`/ngoài quyền/role `TEACHER`/chưa đăng nhập/đã xóa, chưa Publish, node chỉ có ở một nguồn, sửa node khác giữ revision.
- [ ] 1.3 [B/B1] Chuyển test thăm dò thành test hồi quy: sau `DRAFT_CHECKPOINT` người soạn thấy bài mới, người đọc giữ bài Published, sau publish người đọc thấy bài mới. Chạy test AI `NodeChatSourceClientTest`, `NodeChatServiceTest`, `NodeChatRagTest` và test tóm tắt node liên quan để xác nhận chuỗi revision mới không làm hỏng consumer.

## 2. Knowledge check nguồn Draft (`roadmap-service`)

- [ ] 2.1 [B/B1] Cho nguồn `DRAFT` đọc Draft với revision theo nội dung node; test node mới/sửa/xóa, sửa node khác, revision cũ bị coi là đã đổi, quyền owner giữ nguyên.
- [ ] 2.2 [B/B1, A review] Chuyển fence giao dịch sang Draft, giữ kiểm owner/soft-delete; test đổi nguồn giữa lúc sinh và chưa có Draft; test tranh chấp với `applyDraftSnapshot` trên Mongo thử có replica set (không dùng DB thật; thiếu môi trường thì ghi NOT RUN và để task mở).
- [ ] 2.3 [B/B1] Cho snapshot D09 chụp graph Draft; test snapshot khớp Draft, snapshot và publication cũ không đổi (`KnowledgeCheckSourceVersionTest`, `KnowledgeCheckPublicationTest`, `KnowledgeCheckDraftServiceTest`).

## 3. Frontend (`memap-frontend`)

- [ ] 3.1 [B/B1] `LearningMaterialsPage` liệt kê node theo Draft; test node mới hiển thị, lỗi tải Draft không rơi về dữ liệu cũ, `ensureNodePersisted` chấp nhận revision mới và vẫn chặn nội dung chưa lưu. Chạy `type-check` (tách lỗi nền), `lint`, `test -- --run`, `build`.

## 4. Kiểm chứng, tài liệu, bàn giao

- [ ] 4.1 [B/B1] Chạy các lớp test chọn và `./mvnw.cmd test` nếu đủ môi trường; ghi lệnh và PASS/FAIL/NOT RUN, phân biệt lỗi nền.
- [ ] 4.2 [B/B1, C review] Trên stack local, chỉ khi B cho phép (kể cả lượt gọi provider/credit): sửa và thêm node trong editor trên giao diện, so `chat-source`, chat, tóm tắt, knowledge check của owner và người học trước/sau Publish; dùng roadmap thử, ghi báo cáo và dữ liệu đã đổi.
- [ ] 4.3 [B/B1] Cập nhật CT-01/CT-02 trong `docs/codex/CONTRACTS.md` và `NODE_CHAT_RAG.md` (nguồn theo quyền, định dạng revision, bản nháp cũ); ghi khuyến nghị Q5 vào change embedding nếu B đồng ý.
- [ ] 4.4 [B/B1] Bàn giao cho A và C review với danh sách F1–F5 còn mở; chỉ ghi đã review khi có người thật xác nhận. Không tự commit/push/deploy/archive.
