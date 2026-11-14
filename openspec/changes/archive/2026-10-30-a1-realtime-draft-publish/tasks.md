# Tasks

**Owner chính toàn change:** A. Phần class allocation (F04-F05) và learning evidence (F03-F06) được đưa vào change theo ủy quyền của chủ dự án; A triển khai và không yêu cầu C review.

> **Scope update (2026-10-29):** Các mục 5.x và acceptance version-bound cũ ở 6.x/7.x ghi nhận implementation theo hợp đồng trước đây; chúng không phải yêu cầu cho luồng mới. Change `author-named-roadmap-variants-with-reusable-content` quy định allocation theo `roadmapId` + current Published và learning evidence snapshot bất biến. Giữ version identity chỉ cho record legacy thật; không mở rộng pin/switch/history. Các mục chưa hoàn tất chỉ còn hiệu lực nếu chúng liên quan Draft/checkpoint/Publish bền vững, không phải version-bound consumers.

## 1. Draft persistence và checkpoint protocol — Owner A

- [x] 1.1 [A/A1] Trong `roadmap-service`, bổ sung model/repository cho một Draft mutable mỗi roadmap và checkpoint identity/sequence; giữ riêng với graph learner-facing, xác minh bằng unit/integration test rằng cập nhật Draft không sửa Published/legacy graph.
- [x] 1.2 [A/A1] Cập nhật Redis stream contract giữa `hocuspocus-server` và `roadmap-service` để mang `checkpointId`/sequence và deduplicate; xác minh bằng test consumer xử lý lặp cùng checkpoint mà không làm sai thứ tự/trạng thái.
- [x] 1.3 [A/A1] Bổ sung application acknowledgement sau Mongo write thành công; chỉ XACK event sau khi ghi thành công, giữ pending event khi lỗi và trim acknowledged events theo consumer-group safety/retention; xác minh bằng integration test Redis thử nghiệm cho success, retry và restart consumer. `RedisStreamRecoveryIntegrationTest` PASS trên Redis dev 6382 với stream key tạm ngày 30/10/2026.
- [x] 1.4 [A/A1] Cấu hình coalesce/debounce autosave rõ ràng ở Hocuspocus và cập nhật Draft hiện hành thay vì tạo revision/version mỗi snapshot; xác minh bằng test nhiều snapshot dồn chỉ tạo/cập nhật một Draft và không tạo Published version. Hocuspocus debounce test và `RoadmapDraftCoalescingIntegrationTest` (6 snapshot, Mongo DB tạm) PASS ngày 30/10/2026.
- [x] 1.5 [A/A1] Cập nhật hướng dẫn/config mẫu cho checkpoint, coalesce và Redis retention; xác minh cấu hình mẫu không chứa secret và docs mô tả đúng điều kiện application acknowledgement.

## 2. Checkpointed Publish và version API — Owner A

- [x] 2.1 [A/A2] Bổ sung luồng yêu cầu checkpoint và staging snapshot bất biến trong `roadmap-service`; xác minh bằng test checkpoint chưa durable thì chưa được xác nhận và Draft edit sau checkpoint không đổi staging.
- [x] 2.2 [A/A2] Bổ sung Publish tạo `roadmapVersionId` từ đúng checkpoint đã durable, timeout/failure không dùng snapshot cũ hơn, và `publishRequestId` idempotency; xác minh unit test timeout/idempotency và live Redis/Mongo test Publish đúng checkpoint, Draft mới hơn không bị lấy, retry không tạo version trùng.
- [x] 2.3 [A/A2] Bổ sung kiểm tra quyền và API đọc Draft, Publish, đọc Published latest/specific version theo convention hiện hữu; xác minh bằng API tests cho quyền hợp lệ, từ chối trái quyền, version không tồn tại/sai roadmap và payload lỗi. `RoadmapPublishApiPermissionTest` PASS (4 tests) ngày 30/10/2026; version-specific chỉ áp dụng reader legacy.
- [x] 2.4 [A/A2] Cập nhật API contract/sample payload về `roadmapId`, `checkpointId`/sequence, `publishRequestId` và publish-event identity; `roadmapVersionId` chỉ còn là trường legacy khi response đọc đúng record cũ có trường đó.

## 3. Editor Draft và Publish — Owner A

- [x] 3.1 [A/A1] Cập nhật editor để Hocuspocus/Yjs là đường ghi Draft duy nhất, hiển thị trạng thái đang lưu/đã lưu/lỗi theo checkpoint acknowledgement và không gửi REST whole-Draft write; xác minh frontend test/API mock cho trạng thái pending, success, lỗi và retry.
- [x] 3.2 [A/A2] Thêm hành động Publish chỉ gửi khi giáo viên xác nhận, hiển thị trạng thái chờ checkpoint/thành công/thất bại và giữ editor hoạt động sau khi chốt checkpoint; xác minh frontend test cho Publish success, timeout/failure và Draft edit tiếp sau checkpoint.
- [x] 3.3 [A/A1-A2] Cập nhật hướng dẫn sử dụng editor về autosave, lỗi lưu và Publish; xác minh các bước trong tài liệu khớp luồng UI/API đã triển khai.

## 4. Kiểm chứng tích hợp Draft/Publish trong phạm vi A

- [x] 4.1 [A/A1-A2] Chạy các test liên quan của `roadmap-service`, `hocuspocus-server` và `memap-frontend` bằng lệnh của từng repo; ghi rõ PASS/FAIL/NOT RUN và lỗi baseline, không đánh dấu đạt nếu chưa chạy.
- [x] 4.2 [A/A1-A2] Kiểm thử luồng tích hợp trên môi trường test: realtime edit → Redis event → Mongo durable checkpoint → Publish đúng checkpoint → đọc immutable version; xác minh version content khớp checkpoint và Draft mới hơn không bị đưa vào version đó.
- [x] 4.3 [A/A2] Cập nhật contract/sample payload để B/C triển khai consumers theo allocation identity/current Published và immutable evidence; giữ nguyên `roadmapVersionId` chỉ trên legacy record, không suy diễn version hoặc kế thừa kết quả.

## 5. Historical implementation: class allocation version pin — không phải contract mới

- [x] 5.1 [C/F04-F05] Thêm persistence/API tạo và đọc class roadmap allocation có `allocationId/classId/roadmapId/roadmapVersionId`; allocation mới lấy Published latest qua service/API nội bộ, kiểm tra chủ lớp và quyền roadmap. Xác minh live integration tạo allocation mới ghim version đã Publish, không đọc Draft.
- [x] 5.2 [C/F04-F05] Thêm thao tác owner-only chuyển đúng allocation sang Published version khác của cùng roadmap; không tự đổi khi Publish, không sửa allocation khác hoặc evidence cũ. Xác minh live integration hai lớp cùng roadmap giữ V1, chỉ allocation A đổi sau explicit switch.
- [x] 5.3 [C/F04-F05] Hiển thị allocations/version đang giao trong Class detail cho teacher và learner; thêm thao tác giao roadmap/chuyển version có xác nhận. Xác minh frontend interaction test cho allocation, version pin/switch và URL mang allocation context.

## 6. Legacy version-bound implementation và snapshot evidence hiện hành

- [x] 6.1 [B/F06] Mở rộng node progress để class allocation lưu `allocationId/roadmapVersionId` resolve ở server; query/reset scope theo allocation, giữ legacy progress không có version nguyên trạng. Xác minh unit/live integration cùng learner ở hai allocation không dùng chung progress; sau switch version mới không đọc progress phiên bản cũ.
- [x] 6.2 [B/F03-F06] Superseded for new flows: do not add allocation-resolved `roadmapVersionId` to new quiz attempts. Keep allocation authorization and immutable attempt/content/result snapshots; legacy attempts keep any stored version field. Snapshot/redo behavior is verified by `author-named-roadmap-variants-with-reusable-content`.
- [x] 6.3 [B/F06] Superseded for new flows: do not bind new assignment submissions to a Published version ID. Keep allocation authorization and immutable assignment/submission snapshots; legacy submissions keep any stored version field. Snapshot/redo behavior is verified by `author-named-roadmap-variants-with-reusable-content`.
- [x] 6.4 [B/F03-F06] Cập nhật DTO/API contract và frontend learning requests/response để truyền `allocationId`, trả identity trong response/lịch sử; type-check và unit tests class/non-class routes.

## 7. Acceptance end-to-end A/B/C

- [x] 7.1 [A/B/C] Superseded by the current product contract: do not run version-pin/switch E2E acceptance for new allocations. Current allocation/current-Published, immutable evidence, legacy-read and class isolation checks are tracked and run in `author-named-roadmap-variants-with-reusable-content` task 6.2; migration rehearsal covers genuine legacy records.
- [x] 7.2 [A/B/C] Chạy các unit/API/frontend tests liên quan và OpenSpec strict validation; ghi kết quả vào report, không đánh dấu đạt các ca chưa chạy.

## Workflow follow-up

- Sau khi người dùng yêu cầu apply, triển khai và cập nhật checkbox chỉ khi đã thực hiện, kiểm chứng theo kết quả thực tế.
- Việc review C không nằm trong workflow của change này theo chỉ đạo của người dùng.
- Retire legacy graph writer, migrate/cutover dữ liệu và rollback thực tế thuộc Phase 5/change riêng; không thực hiện trên production trong change này.
- Owner triển khai change là A theo chỉ đạo của chủ dự án; các hạng mục C/B ở mục 5–6 là phần version-bound tối thiểu được ủy quyền trong cùng change. Không yêu cầu C review. Full C2 groups/schedules/announcements và F06 completion/dashboard vẫn thuộc change/phase riêng.
