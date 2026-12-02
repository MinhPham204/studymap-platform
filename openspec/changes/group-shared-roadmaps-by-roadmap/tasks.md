# Tasks

Owner B; reviewer C (danh sách lượt giao, quyền lớp), A (Published metadata). Không Dxx nào chặn. `roadmap-service` và `memap-frontend` đang có thay đổi chưa commit của việc khác: giữ nguyên. Lệnh chạy trong thư mục repo tương ứng, dùng môi trường thử.

## 1. API gộp theo roadmap (`roadmap-service`)

- [x] 1.1 [B/C2] Thêm `sources` vào `RoadmapResponse`; `listSharedRoadmaps` trả thêm `startAt`, `deadlineAt`, `groupId`, `groupName` cho mỗi lượt giao. Test trong `ClassSharedRoadmapsTest`: lượt giao cho nhóm có tên nhóm, lịch đúng lượt giao. Xác minh `./mvnw.cmd -Dtest=ClassSharedRoadmapsTest test`.
- [x] 1.2 [B/C2] Gộp theo `roadmapId` trong `getAccessibleRoadmaps` (cả nhánh có và không có lượt giao), phần chung theo design, lọc/sắp xếp/cắt trang theo mục, trường cấp mục để null khi gộp. Test trong `RoadmapServiceCatalogQueryTest`: hai lớp + chia sẻ trực tiếp thành một mục ba nguồn; `totalElements` theo roadmap; một roadmap không bị tách trang; tìm theo tên Draft không trả mục; tiến độ từng nguồn không bị cộng. Xác minh `./mvnw.cmd "-Dtest=RoadmapServiceCatalogQueryTest,RoadmapServiceTest" test`.
- [x] 1.3 [B/C2] Cập nhật `roadmap-service/docs/SHARED_ROADMAP_ALLOCATIONS.md` và thêm delta CT-03 vào `docs/codex/CONTRACTS.md` (dạng `sources`, phân trang theo roadmap, C/A chưa review). Xác minh bằng đối chiếu tên trường với DTO.

## 2. Thẻ Shared (`memap-frontend`)

- [x] 2.1 [B] Thêm kiểu `sources` vào `roadmap.dto.ts`; `RoadmapItem` hiện dòng nguồn (lớp/nhóm hoặc "Shared directly", tiến độ, hạn), mở đúng ngữ cảnh, thẻ một nguồn bấm cả thẻ, nhiều nguồn chọn dòng, "+N more" dùng bàn phím, dòng chưa bắt đầu không mở. Test trong `RoadmapItem.test.tsx` cho từng trường hợp. Xác minh `npm.cmd test -- --run src/features/roadmap/components/roadmap-item`.
- [x] 2.2 [B] Sửa số topic dùng preview khi không có node; `Dashboard` dùng key theo roadmap. Test "8 topics" cho mục chỉ có lượt giao và test Dashboard với mục nhiều nguồn. Xác minh `npm.cmd test -- --run src/pages/Dashboard.test.tsx src/features/roadmap/components/roadmap-item`.

## 3. Kiểm tra tích hợp và bàn giao

- [x] 3.1 [B] Chạy `./mvnw.cmd test` (roadmap-service) và `npm.cmd run lint`, `npm.cmd test -- --run`, `npm.cmd run type-check`, `npm.cmd run build` (memap-frontend); ghi PASS/FAIL/NOT RUN, tách lỗi baseline đã ghi ở `restrict-roadmap-assign-publish-to-owner`. Kết quả 02/12/2026: Java 958 test, 93 skip, FAIL 7, đúng 7 lỗi đã ghi ở change trước. Frontend: build PASS; lint PASS (0 lỗi, 11 warning); `type-check:node` PASS; `type-check:app` FAIL 47 lỗi như trước, không lỗi nào ở file của change; test 794 PASS, 10 FAIL ở 5 file thuộc nhóm lỗi đã ghi trước.
- [x] 3.2 [B] Trên stack local với `student-test`: trang Shared hiện mỗi roadmap một thẻ, số tổng theo roadmap, dòng lớp mở đúng `classId`/`allocationId`, tiến độ từng lớp khác nhau, không còn "0 topics"; kiểm tra bàn phím và màn hẹp. Chỉ đọc dữ liệu demo; ghi bằng chứng trong `LOCAL-3.2-REPORT.md`. Kết quả 02/12/2026: PASS. Phần tiến độ khác nhau kiểm bằng một bản ghi `DONE` tạm ghi thẳng vào Mongo local (người dùng đồng ý) rồi xóa; ứng dụng hiện không tự tạo được `DONE`, xem báo cáo.

## Workflow follow-up

- C và A review trước khi nghiệm thu; archive khi người dùng yêu cầu.
