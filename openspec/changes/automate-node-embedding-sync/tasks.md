# Tasks

> **TẠM DỪNG từ 05/11/2026 — 8/20 xong, các task còn lại KHÔNG được coi là đang chờ làm.** Lý do, phần mã đang tắt/đóng, vì sao không rollback và điều kiện làm tiếp: xem `proposal.md`. Không đánh dấu thêm checkbox nếu chưa chạy và kiểm chứng; mọi cờ `app.embedding-sync.*` giữ tắt.

Owner chính B; hỗ trợ A/A1 cho writer/CT-01; reviewer A và C cho quyền. Repo tổng giữ artifacts/config, service giữ code sở hữu. Đây là kế hoạch hỗ trợ B1/F02 và P0-C2, không nghiệm thu toàn phase. Đọc AGENTS từng submodule trước khi sửa, giữ mọi thay đổi sẵn có. Chỉ apply sau yêu cầu riêng; chưa task nào được thực hiện.

Đầu vào: projection chat-source và nguồn CURRENT/revision của change `fix-node-chat-source-and-conversational-rag`, writer CAS/Redis ordering, Mongo transaction, RabbitMQ/pgvector hiện hữu. Không phụ thuộc chốt D01/D04/D08/D15 vì không đổi completion/video/allocation/Published migration; giữ D09 bất biến. Provider thật/backfill cần xác định phạm vi môi trường và chi phí riêng, không suy ra từ unit tests.

## 1. Hợp đồng nguồn và snapshot nội bộ

- [x] 1.1 [A/A1 + B/B1] Trong roadmap-service tách projection dùng chung plainText/rawContentHash/canonical revision cho chat-source và snapshot CURRENT; test HTML/entity/legacy null/revision và chứng minh chat-source response hiện tại không đổi.
- [x] 1.2 [A/A1 + B/B1] Thêm API snapshot ACTIVE/DELETED đầy đủ node với service identity/quyền embedding-source:read; test snapshot nhất quán, unauthorized/forbidden, tombstone và phân biệt timeout/404 không xác định với xóa thật; kiểm tra route không public qua gateway.
- [x] 1.3 [B/B1, A/C review] Ghi schema event v2/pointer, identity, canonical revision và numeric watermark vào docs/codex/CONTRACTS.md/NODE_CHAT_RAG.md; đối chiếu contract tests với JSON fixture, không dùng tên trong proposal như schema đã deploy.

## 2. Writer transaction và outbox

- [x] 2.1 [A/A1] Thêm Mongo outbox/tombstone cùng transaction nguồn tại insert/save/saveAll từng phần tử và soft-delete roadmap; test CAS conflict/rollback không để lại outbox, commit có đúng revision, join transaction B1 không commit sớm.
- [x] 2.2 [A/A1] Tích hợp outbox với RoadmapDocumentSyncService trực tiếp ghi Mongo; test Redis duplicate/out-of-order không phát tác vụ, snapshot mới tạo tác vụ, lỗi outbox rollback cập nhật nguồn và Redis entry còn để retry.
- [x] 2.3 [A/A1 + B/B1] Thêm dispatcher có lease, confirms, mandatory returns và resend; test broker down, unroutable, restart, crash sau confirm-trước mark-sent; ghi hướng dẫn outbox/metrics và yêu cầu replica set vào runbook, không tự migration DB thật.

## 3. Worker RabbitMQ và xử lý phiên bản

- [x] 3.1 [B/B1] Khai báo event mapping v2, queue/retry/DLQ riêng trên exchange hiện có; kiểm chứng topology bằng RabbitMQ test cô lập và payload allowlist/version; không sửa arguments hoặc purge queue legacy.
- [x] 3.2 [B/B1] Implement source client nội bộ, reconcile/coalescing per-roadmap, lease/fencing/watermark và scheduling lại khi nguồn đổi; test duplicate, worker đồng thời, revision 5 trước 4, event đến trong lúc đang xử lý và nguồn tạm cũ.
- [ ] 3.3 [B/B1] Thêm retry hữu hạn cho timeout/429/5xx, xử lý Retry-After, DLQ/replay và log an toàn; test virtual clock tránh sleep dài, kiểm tra không lặp nóng, không ghi nội dung/key/token; cập nhật cấu hình/runbook thông số concurrency/debounce/retry và giới hạn provider.

## 4. Embedding generation và chuyển head

- [ ] 4.1 [B/B1] Thêm schema/state/staging/head/watermark scoped CURRENT trong DB AI và adapter dùng model hiện cấu hình; test schema pgvector thử riêng, bảo toàn chat/memory và xác nhận không đụng DB service khác.
- [ ] 4.2 [B/B1] Chuẩn hóa chunk từ projection plainText, fingerprint model/dimensions/splitter và tái sử dụng embedding khi text không đổi; test tạo mới, sửa text, HTML-only, kéo thả/style, sửa node A chỉ cập nhật metadata node B; mock chứng minh không gọi provider khi không cần.
- [ ] 4.3 [B/B1] Implement chuẩn bị generation ngoài transaction và atomic head switch bằng SQL transaction/CAS/fencing; test provider lỗi giữa chunk, lỗi SQL, lease hết hạn, source đổi, retry/restart và chỉ có một generation live đầy đủ.
- [ ] 4.4 [B/B1] Implement EMPTY/tombstone cho xóa nội dung/node/soft-delete roadmap và cleanup CURRENT có phạm vi; test stale worker không hồi sinh node, tạo lại revision mới hợp lệ, không xóa Published/history hoặc row legacy chưa phân loại.
- [ ] 4.5 [B/B1, A/C review] Ghép retriever với index live giữ nguyên roadmap/node/sourceRevision và source validation/fallback; test nguồn đổi ngay sau recheck, quyền bị thu hồi, không đọc generation staging/cũ và không trộn roadmap/node; cập nhật NODE_CHAT_RAG về semantics READY theo revision.

## 5. Cutover và vận hành tương thích

- [ ] 5.1 [B/B1 + A/A1] Bỏ trigger ingest của GENERATE trước lưu, chuyển mọi nguồn tác vụ sang commit nguồn; test generate thành công nhưng chưa lưu không tạo index, lưu sau generate tự có tác vụ, không thay response/frontend workflow hiện tại.
  - 2026-11-28: change `secure-ai-service-access` (task 3.3) đã bỏ trigger ingest của GENERATE và có test; publisher/listener/queue legacy còn giữ. Phần còn lại của task này: nguồn tác vụ sau commit nguồn.
- [ ] 5.2 [B/B1 + C/P0-C2] Thêm feature flags/config credentials/source URL và runbook staged rollout, drain/quarantine legacy, rollback, retry/replay; test cấu hình disabled không gọi provider và queue legacy không thể xóa index v2 sau cutover; không thay Hocuspocus writer hoặc thêm microservice.
- [ ] 5.3 [B/B1] Thêm reconcile/backfill có dry-run, filter phạm vi, giới hạn và kiểm kê legacy vectors; test thiếu revision/raw HTML không được relabel giả, chạy lại không duplicate, không tự crawl link hoặc gọi provider toàn DB. Tài liệu nêu rõ cần phê duyệt riêng trước dữ liệu/provider thật.

## 6. Kiểm chứng tích hợp và bàn giao

- [ ] 6.1 [B/B1 + A/A1] Chạy các unit/contract tests đã thêm ở từng nhóm cùng test chat-source/RAG/CAS/B1 liên quan theo docs/codex/VERIFICATION.md; ghi lệnh và PASS/FAIL/NOT RUN, phân biệt baseline, không bỏ test lỗi để làm xanh.
- [ ] 6.2 [B/B1 + C/P0-C2] Trên môi trường test cô lập với provider stub, kiểm chứng API và editor realtime tạo/sửa/xóa, broker restart, provider lỗi, retry/DLQ, concurrent workers, revision chỉ đổi metadata và tombstone; đối chiếu DB nguồn/outbox/vector/head cùng hành vi CHAT fallback/quyền. Ghi bằng chứng, không dùng health UP làm E2E.
- [ ] 6.3 [B/B1, A/C review] Lập báo cáo giới hạn và kịch bản smoke provider thật có phạm vi/chi phí để người dùng duyệt riêng nếu cần; bàn giao hướng dẫn vận hành/reconcile/rollback và ghi trạng thái review thực tế, không đánh dấu provider test chưa chạy là PASS.

## Workflow follow-up

- Chỉ archive khi người dùng yêu cầu sau triển khai và review; không commit/push/deploy/archive trong bước proposal.
