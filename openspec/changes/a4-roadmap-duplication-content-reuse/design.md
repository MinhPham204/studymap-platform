# Design

## Context

A4 trong `docs/plan-code.md` gồm duplicate, thư viện asset dùng lại và diff/reconciliation. Code đã có `RoadmapDuplicationService`, nút duplicate từ ViewRoadmapPage, ContentLibraryPage, asset usage, duplicate Quiz/Assignment/Flashcard, patch attachment và event/diff trong RoadmapVersionService. Đây là nền cần audit theo contract thực tế; trạng thái có code không chứng minh đã đạt nghiệm thu. `RoadmapDuplicationService` hiện ghi RoadMap + Draft và dùng lại `fileId` trên node, nên cần kiểm tra trạng thái Published ban đầu và quyền storage của bản sao.

## Goals / Non-Goals

**Goals:** Hoàn thiện A4 end-to-end, giữ asset/attempt/submission cũ bất biến, hiển thị tác động đúng nơi trước xác nhận và thông báo đúng lớp sau commit.

**Non-Goals:** Full graph history/picker/restore; copy allocation/progress/results; tự quyết công thức completion/deadline; di chuyển legacy writer; reset DB thật.

## Decisions

1. **Duplicate:** Một lần duplicate chọn rõ `PUBLISHED` current hoặc checkpoint Draft đã được ack. Roadmap đích mặc định private/group, owner là actor, ID và node/resource identity mới. Tạo Draft từ snapshot nguồn và Published rỗng ban đầu theo A1; giáo viên phải Publish chủ động để người học thấy nội dung. Không copy allocation/placement/evidence. Checkpoint Draft phải có sequence đã bền vững; không đọc trạng thái Yjs chưa ack làm nguồn. Tạo metadata + Draft + Published ban đầu trong transaction Mongo hoặc bù trừ có kiểm chứng.
2. **File/resource:** Giữ bytes và `fileId` dùng chung; không sao chép file. Trước khi xác nhận duplicate, xác minh actor có quyền dùng từng file nguồn và đăng ký tham chiếu `fileId` ↔ roadmap đích qua API của storage owner, idempotent theo cặp ID. Storage kiểm tra quyền hiện hành theo roadmap chứa tham chiếu trong Draft/Published; URL/tải file phải mang hoặc phân giải được ngữ cảnh roadmap đích, không lấy quyền từ metadata roadmap nguồn. Khi gỡ tham chiếu khỏi một roadmap, chỉ thu hồi quyền tương ứng sau khi cả Draft/Published của roadmap đó không còn dùng file; không xóa bytes nếu roadmap khác hoặc evidence cũ còn tham chiếu. Nếu bất kỳ đăng ký tham chiếu nào lỗi, fail/rollback bản sao và bù trừ các đăng ký đã tạo. Không đọc DB storage trực tiếp từ roadmap-service.
3. **Asset library:** Asset Quiz/Assignment/Flashcard thuộc teacher; creation từ node/roadmap dùng API asset hiện hữu rồi gắn attachment riêng. Asset đã có usage được copy-on-edit với ID mới; snapshot attempt/submission cũ và ID asset nguồn giữ nguyên. ContentLibraryPage chỉ hiển thị usage actor có quyền. Mỗi thao tác replace chọn một usage cụ thể và `expectedPublishEventId`/revision tương ứng; muốn thay nhiều nơi thì lặp từng thao tác với preview/confirmation, hiển thị kết quả từng nơi. Draft chỉ sửa qua writer/hợp đồng phù hợp A1; không tạo REST whole-Draft graph writer.
4. **Published/placement change:** Patch nơi dùng đã chọn ghi bền vững trước khi tạo outbox notification. Event có ID idempotent, diff ngắn: node, hoạt động và vị trí thay; không chứa answer key. Khi node bị xóa, mỗi placement riêng lớp trên node đó bắt buộc chọn `MOVE` sang node còn trong Published mới hoặc `REMOVE` placement; hệ thống kiểm tra allocation, node đích và revision trước commit. `REMOVE` chỉ gỡ placement hiện hành, không xóa asset hoặc attempt/submission/evidence cũ. Không giữ placement trỏ node đã mất. Đối chiếu hai lớp/cùng roadmap, hai lần publish và retry.
5. **UI:** Duplicate dialog nêu nguồn, Published rỗng ở bản sao đến khi Publish; library có nơi dùng và chọn một nơi replace; preview nêu phạm vi học sinh/lớp bị tác động. Bắt buộc tuân thủ `memap-frontend/.github/instructions/typography.instructions.md`, `color-palette.instructions.md` và component hiện có. Mọi màn A4 phải có phân cấp thị giác rõ, cỡ chữ dễ đọc, khoảng cách đều, bố cục responsive, tên/hành động/trạng thái nhất quán với toàn project; ưu tiên hover có chủ đích, đồng thời giữ focus-visible, keyboard/touch, empty/loading/error/disabled. Preview tác động phải dễ quét và làm nổi phạm vi thay trước nút xác nhận. Xác minh bằng code review và type-check/build; không chạy UI test theo yêu cầu chủ dự án.

## Risks / Trade-offs

- Storage authorization đang gắn metadata file với roadmap nguồn; cần mở rộng hợp đồng tham chiếu/ACL theo roadmap để giữ cùng `fileId` mà không cấp sai quyền. Kiểm tra compatibility với URL/file metadata legacy, revoke và bù trừ khi duplicate lỗi.
- Multi-place replace có thể partial nếu triển khai thành nhiều request; UI không được trình bày như một batch atomic. Mỗi request một nơi với idempotency và kết quả rõ.
- Asset đã dùng có thể tồn tại ở Draft, Published và allocation cùng lúc; usage query phải phân biệt state/scope và không suy đoán snapshot cũ từ publish diff.
- D15 migration legacy vẫn OPEN; A4 xử lý dữ liệu mới và record legacy có identity thực, không giả tạo lịch sử.

## Verification / rollout

Đối chiếu API/schema và test hiện có trước sửa, kiểm tra rollback duplicate, quyền file/asset, hai lớp, kết quả cũ, stale revision, retry event. Chạy kiểm tra code/backend phù hợp trong môi trường thử theo docs/codex/VERIFICATION.md; **UI test NOT RUN**. Không chạy migration/seed DB thật. Sau khi mọi task triển khai hoàn thành, bắt buộc tạo `docs/implementation-plan/A4-ROADMAP-DUPLICATION-CONTENT-REUSE-REPORT.md` ghi file/repo sửa, lệnh và PASS/FAIL/NOT RUN, giới hạn, quyết định còn thiếu, **B/C review NOT REQUIRED** và bàn giao. Chỉ archive khi chủ dự án yêu cầu.
