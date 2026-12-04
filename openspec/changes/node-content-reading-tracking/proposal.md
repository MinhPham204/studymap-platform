# Proposal

> **Điều chỉnh nghiệp vụ:** Quyết định mới ngày 02/12/2026 về Learning: hoàn thành Learning Content bằng nút Complete, không yêu cầu cuộn cuối. Các yêu cầu manifest, segment, dwell, heartbeat và tự động theo dõi đọc bên dưới là thiết kế hoãn, không phải cơ chế hiện hành và không được kích hoạt lại trong change này. Xem `enable-public-roadmap-learning` cho yêu cầu hiện hành; giữ implementation cũ để tương thích.

## Why

Hiện `NodeContentStudy` tạo backend session ngay khi nội dung được mở, ghi vị trí theo heartbeat và chỉ hoàn thành khi người học bấm xác nhận sau khi tới cuối. Cần phân biệt rõ mở nội dung với bằng chứng đọc, ghi nhận coverage theo từng khối nội dung và tự hoàn thành theo ngưỡng đã được người dùng duyệt.

## What Changes

- Thêm tracking riêng cho nội dung HTML Published trong Learning Mode, không phụ thuộc quyền OWNER/EDIT/VIEW; Edit Draft và mọi Preview không ghi tracking.
- Tách chế độ học khỏi quyền chỉnh sửa nội dung để student vẫn được tracking trong allocation read-only; chỉ mount tracker khi backend cho phép tạo session.
- Giữ source identity của HTML frontend, manifest backend và `contentRevision` cùng trỏ tới Published hiện hành; diagnostic dev ghi identity đã băm, không ghi HTML/token.
- Giữ một IntersectionObserver và một timer chung; chỉ đo geometry cho unit đang intersect và chưa đủ trọng số, cập nhật progress UI khi giá trị hiển thị đổi.
- Tạo manifest khối đọc nhất quán giữa client/server, cộng thời gian đủ điều kiện theo revision và tự hoàn tất khi đạt 90% trọng số.
- Lưu vị trí đọc và coverage độc lập; resume theo block/offset, tự retry có idempotency và xử lý thay revision, offline, nhiều session/tab.
- Thay nút “Đánh dấu hoàn thành” và “Lưu vị trí đọc” bằng progress bar mảnh cùng trạng thái đồng bộ; giữ nội dung mở sau completion.
- Giữ nguyên tracking PDF/video, `NodeProgress`, evaluator/unlock, điểm/quiz/assignment, và route legacy; ghi nhận route legacy có thể đặt DONE là việc deferred riêng.

## Capabilities

### New Capabilities
- `node-content-reading-progress`: Bằng chứng đọc nội dung HTML theo block, resume, coverage và tự hoàn tất độc lập.

### Modified Capabilities
- `learning-activity-evidence` và `node-learning-resources` trong A5: giới hạn hợp đồng legacy, trỏ PDF sang PDF change và `__node_content__` sang change này.
- `class-learning-progress` trong C3: xác nhận resource completion của `__node_content__` không tự hoàn thành node/class hoặc unlock.
- `pdf-learning-tracking`: làm rõ PDF change không định nghĩa lại resume/completion của `__node_content__`; chính sách PDF/video vẫn giữ nguyên.

## Impact

- Owner A/A5; reviewer C cho ranh giới completion; repos: `roadmap-service`, `memap-frontend`, repo tổng OpenSpec và submodule `docs`.
- Reuse `ResourceStudyController`/`ResourceStudyService`, `ResourceStudyState`, SHA-256 revision identity, `NodeContentStudy`, sanitization/render mode hiện có và Jsoup; không tạo service/collection/infra mới.
- API mở rộng evidence/session/activity/close chỉ cho resource `__node_content__`; PDF/video giữ nguyên. State và session hiện hữu cần bổ sung coverage/checkpoint cho content.
- Phụ thuộc Published current/legacy identity và scope/auth hiện có. F01/F06 liên quan; không thay đổi quy tắc hoạt động bắt buộc của node. D1–D12 được duyệt riêng trong yêu cầu implementation này; các Dxx toàn dự án khác giữ nguyên.
- Các file `docs/codex/README.md`, `docs/TEAM_PLANS.md`, `docs/codex/TEAM_A.md`, `docs/codex/TEAM_C.md`, `docs/codex/CONTRACTS.md` và `docs/implementation-plan/PHASE-03.md` không có trong checkout; không tạo thay thế suy đoán.
