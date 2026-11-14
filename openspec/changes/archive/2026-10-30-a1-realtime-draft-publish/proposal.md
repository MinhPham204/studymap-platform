# Proposal

## Why

> **Contract reconciliation (2026-10-29):** Change `author-named-roadmap-variants-with-reusable-content` is the current product direction for new flows: one independent Draft, one current Published, allocations reference `roadmapId`, and Publish replaces current Published. Keep version-specific endpoints/data only for compatible reads of genuine legacy records while migration is pending. Do not extend version pin/switch/history as the new allocation contract. Existing checkbox evidence describes implementation under the earlier contract; it is not approval of superseded behavior.

Giáo viên cần cộng tác realtime trên Draft mà không làm nội dung Published học sinh đang dùng thay đổi. Luồng Hocuspocus hiện gửi full snapshot qua Redis để consumer ghi vào graph `RoadMap`; chưa có ranh giới xác nhận snapshot đã bền vững để Publish đúng nội dung, cũng chưa có Published version bất biến riêng.

## What Changes

- Dùng Hocuspocus/Yjs làm writer duy nhất của Draft mutable. Redis chuyển các snapshot đã coalesce; roadmap-service cập nhật một Draft hiện hành thay vì ghi graph learner-facing hoặc tạo version cho từng autosave. Không thêm REST whole-Draft writer cạnh tranh.
- Bổ sung checkpoint có ID/sequence và application-level acknowledgement sau khi roadmap-service đã ghi đúng snapshot vào Mongo. Redis event được dọn sau khi xác nhận theo retention; pending event được giữ để xử lý lại.
- Khi giáo viên chủ động chọn Publish, chốt snapshot cụ thể. Chỉ thay Published hiện hành sau khi service xác nhận checkpoint đã ghi bền vững; nếu timeout/lỗi thì từ chối Publish. Retry cùng publish request không lặp thay đổi hoặc thông báo. Sửa Draft sau checkpoint không làm đổi nội dung Publish đang chờ.
- Cung cấp API đọc Published hiện hành theo roadmap. Version-specific readers và trường `roadmapVersionId` chỉ tương thích với records legacy thật; allocation mới tham chiếu `roadmapId`, và learning evidence mới giữ allocation identity cùng snapshot nội dung/kết quả.
- Giữ Hocuspocus/Yjs cho Draft sau này; chỉ retire đường snapshot legacy ghi vào graph cũ trong migration riêng. Không thực hiện production migration/cutover, Publish theo lịch, compare/restore hay chính sách thông báo trong change này.

## Capabilities

### New Capabilities

- `roadmap-versioned-publishing`: cộng tác và lưu Draft riêng, chốt checkpoint đã lưu, thay Published hiện hành và cung cấp publish-event identity cho consumer.

### Modified Capabilities

- None.

## Impact

- **Task:** A1/A2 trong `docs/plan-code.md`; F05 và phần allocation-scoped tối thiểu của F04/F06, Phase 1. Owner chính A (người dùng); các phần tích hợp được giao rõ cho C (allocation) và B (learning evidence). Không yêu cầu C review.
- **Hiện trạng đã đối chiếu:** `hocuspocus-server/src/server.ts` tải graph legacy từ Mongo và `onStoreDocument` serializes full graph vào Redis Stream. `roadmap-service` consumer ghi các trường graph top-level rồi XACK. Luồng này chưa có checkpoint sequence, acknowledgement từ Mongo trả tới Publish, hay version collection riêng.
- **Repos bị tác động:** `hocuspocus-server` (Draft load/checkpoint event), `roadmap-service` (Draft/current-Published APIs, class allocation và immutable learning evidence), `memap-frontend` (editor Publish và class allocation UI), OpenSpec root, tài liệu trong `docs`.
- **Contracts:** `roadmapId`, `publishEventId`, `allocationId`, `classId`, `nodeId`, `checkpointId`/sequence, `publishRequestId`; new allocations resolve current Published by roadmap, learning evidence keeps allocation identity and content/result snapshots. `roadmapVersionId` remains only on genuine legacy records.
- **Decisions:** D08, D09, D16 đã xác nhận. D17 (ai nhận thông báo Publish và khi nào) vẫn OPEN nhưng không chặn nền Draft/Publish vì thông báo nằm ngoài scope change này. D15 về migration roadmap cũ vẫn OPEN và được để cho Phase 5.
- **Assumptions:** một Draft mutable hiện hành trên mỗi roadmap; Publish tạo snapshot từ checkpoint riêng trong khi Draft có thể tiếp tục nhận sửa đổi; staging checkpoint được giữ đến khi Publish thành công hoặc được xử lý/thu hồi an toàn. Không gán version ngược cho lịch sử cũ; không triển khai toàn bộ C2 như deadline, group allocation, announcements, hay completion/dashboard.
