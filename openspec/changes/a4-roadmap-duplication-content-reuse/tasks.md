# Tasks

Owner chính A / A4 / F04–F05, Phase 2. Phụ thuộc A1/A2, B2 asset/evidence và C2 allocation/placement; D16/D17 CONFIRMED, D15 legacy migration OPEN và ngoài phạm vi. Repo dự kiến `roadmap-service`, `storage-service`, `memap-frontend`, `docs`; `notification-serice` chỉ khi audit hợp đồng chứng minh thiếu. Theo yêu cầu chủ dự án: **không cần B/C review**, **không chạy UI test**; owner A tự hoàn thành và đối chiếu hợp đồng. Giữ thay đổi chưa commit của đồng đội, không reset dữ liệu thật.

## 1. Duplicate độc lập

- [x] 1.1 [A/A4] Audit API/UI duplicate hiện có so với A1: nguồn Published current hoặc Draft checkpoint ack, quyền edit, identity, attachment và trạng thái Published ban đầu; ghi gap cụ thể trước sửa.
- [x] 1.2 [A/A4] Hoàn thiện duplicate transaction/rollback: roadmap ID, Draft, Published ban đầu và node/resource IDs mới; không copy allocation, placement, progress, attempt, submission. Xử lý checkpoint pending/stale và retry không tạo bản sao ngoài ý muốn.
- [x] 1.3 [A/A4] Giữ bytes/`fileId` dùng chung; bổ sung API tham chiếu/ACL idempotent ở storage owner cho roadmap đích, xác minh quyền nguồn, ngữ cảnh URL/access/download, revoke an toàn và bù trừ khi duplicate lỗi; kiểm tra public/private, Draft/Published, nhiều roadmap cùng file và evidence cũ qua test ACL/unit. Live Mongo integration **NOT RUN**.
- [x] 1.4 [A/A4] Hoàn thiện dialog nguồn/tên/trạng thái đích và hướng dẫn giáo viên Publish chủ động; rà code, type-check và build. UI reload/error/permission test **NOT RUN** theo yêu cầu.

## 2. Asset library và replace có phạm vi

- [x] 2.1 [A/A4, B contract] Audit ContentLibrary, create-from-node, Quiz/Assignment/Flashcard duplicate và usage API: asset owner, privacy, Draft/Published/allocation mapping, version evidence.
- [x] 2.2 [A/A4, B contract] Hoàn thiện copy-on-edit cho asset đã dùng và request idempotency; giữ asset nguồn/attempt/submission snapshot, không đổi ID cũ. Từ chối actor không có quyền.
- [x] 2.3 [A/A4, C contract] UI/API preview nơi dùng, chọn và xác nhận chính xác một Draft attachment, Published attachment hoặc allocation placement mỗi thao tác; dùng expected event/revision để từ chối preview lỗi thời, cho biết nơi thành công/thất bại.
- [x] 2.4 [A/A4] Rà luồng create/usage/replace qua code và backend test; hai allocation được kiểm tra bằng unit test. UI reload test **NOT RUN** theo yêu cầu; live two-class integration **NOT RUN** vì thiếu `A1_LIVE_MONGO_URI`.

## 3. Diff, reconciliation và thông báo

- [x] 3.1 [A/A4, C contract] Audit/hoàn thiện reconciliation khi node bị xóa: Publish dừng đến khi giáo viên chọn `MOVE` sang node tồn tại trong Published mới hoặc `REMOVE` từng placement riêng lớp; kiểm tra quyền/revision, không để placement mồ côi và không xóa asset/attempt/submission/evidence cũ.
- [x] 3.2 [A/A4] Hoàn thiện preview tác động/diff và event idempotent sau Publish/patch; nội dung không lộ đáp án, dữ liệu lớp khác hoặc giả định full graph history.
- [x] 3.3 [A/A4, C contract] Đối chiếu notification outbox/recipient hiện tại: chỉ thành viên hiện tại của allocation bị tác động nhận in-app sau commit; retry không gửi trùng, lỗi ghi không phát thông báo.

## 4. Xác minh và bàn giao

- [x] 4.1 [A/A4] Cập nhật API contract, user manual và tài liệu kỹ thuật. UI A4 được rà theo `typography.instructions.md`, `color-palette.instructions.md` và component hiện có; có phân cấp, spacing, responsive layout, hover/focus-visible và trạng thái tương tác. Không chạy UI test theo yêu cầu.
- [x] 4.2 [A/A4] Chạy compile, backend tests, storage ACL tests, type-check, lint, build và OpenSpec validation. Phân biệt live Mongo integration **NOT RUN** (`A1_LIVE_MONGO_URI` không được cấu hình), UI test **NOT RUN**, B/C review **NOT REQUIRED**; xem bảng kiểm chứng và giới hạn trong report.
- [x] 4.3 [A/A4] Đã tạo `docs/implementation-plan/A4-ROADMAP-DUPLICATION-CONTENT-REUSE-REPORT.md` với repo/file chính, lệnh kiểm tra và PASS/FAIL/NOT RUN, quyết định OPEN, giới hạn, UI test NOT RUN, B/C review NOT REQUIRED và bàn giao. Không archive change.
