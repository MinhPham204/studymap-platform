# Tasks

Owner B; reviewer A (Publish) và C (giao lớp). Không Dxx nào chặn. Hai submodule bị sửa đang có thay đổi chưa commit của việc khác: giữ nguyên. Lệnh chạy trong thư mục repo tương ứng, dùng môi trường thử.

## 1. Giao lớp chỉ cho chủ roadmap (`roadmap-service`)

- [x] 1.1 [B/C2] Đổi kiểm tra roadmap khi tạo lượt giao sang `ownerId`; thêm test: chủ lớp + chủ roadmap tạo được (lớp và nhóm), người có `EDIT`/`VIEW` bị `CANNOT_ACCESS_RESOURCE`, chủ roadmap không phải chủ lớp bị từ chối, không insert khi từ chối. Xác minh `./mvnw.cmd -Dtest=ClassRoadmapAllocationServiceTest test`.
- [x] 1.2 [B/C2] Thêm test cho lượt giao cũ có chủ lớp không phải chủ roadmap: đọc Published, danh sách "Shared with me" và quản lý lịch vẫn hoạt động. Xác minh `./mvnw.cmd "-Dtest=ClassRoadmapAllocationServiceTest,ClassSharedRoadmapsTest" test`.

## 2. Published chỉ cho chủ roadmap (`roadmap-service`)

- [x] 2.1 [B/A1] Dùng `@CheckRoadmapOwner` cho Publish, `publish-conflicts` và `publish-placement-impacts`; mở rộng `RoadmapPublishApiPermissionTest`: chủ được, người có `EDIT` và người lạ nhận 403 và service không được gọi, người có `EDIT` vẫn đọc Draft/Published. Xác minh `./mvnw.cmd -Dtest=RoadmapPublishApiPermissionTest test`.
- [x] 2.2 [B/A1] Dùng `@CheckRoadmapOwner` cho patch attachment Published và video-gate Published; giữ video-gate Draft theo quyền sửa và video-gate bài riêng theo chủ lớp. Test API cả ba trường hợp video-gate và patch (chủ được, `EDIT` bị 403). Xác minh bằng `./mvnw.cmd -Dtest=<lớp test API đã thêm> test`.
- [x] 2.3 [B/A1] Ghi delta CT-01 vào `docs/codex/CONTRACTS.md` (repo `docs`): danh sách endpoint, người được phép, mã lỗi, lượt giao cũ giữ nguyên, A/C chưa review. Xác minh bằng cách đối chiếu từng endpoint với code.

## 3. Giao diện (`memap-frontend`)

- [x] 3.1 [B/A1] Trình soạn chỉ hiện Publish cho chủ roadmap và hiện thông báo cho người đồng biên soạn; ẩn khi chưa biết chủ. Xác nhận id người dùng ở store trùng định danh dùng làm `ownerId`. Test ba trạng thái trong `npm.cmd test -- --run src/components/Header/EditorHeader.test.tsx`.
- [x] 3.2 [B/A1] Thêm `canManagePublished` cho `LearningKitPanel` và truyền đúng từ Published Preview và trang học (theo lớp: `false` cho attachment dùng chung; bài riêng của lớp vẫn cấu hình được). Test các trường hợp bằng `npm.cmd test -- --run` trên file test đã thêm hoặc sửa.

## 4. Kiểm tra tích hợp và bàn giao

- [x] 4.1 [B] Rà `scripts/` xem có lệnh giao roadmap bằng tài khoản không phải chủ; ghi danh sách hoặc xác nhận không có (chỉ đọc, không chạy seed). Kết quả 02/12/2026 (đọc mã, không chạy): `scripts/seed-class-content-demo.cjs` cấp `EDIT` cho giảng viên khác rồi để họ giao roadmap của `teacher-test` vào lớp mình; chạy mới từ đầu sẽ bị 403 ở bước giao (chạy lại với inventory cũ không gọi lại bước này). `seed-classes-dashboard-demo.cjs` và `seed-classes-dashboard-resources.cjs` giao và Publish bằng `teacher-test` trên roadmap của chính tài khoản đó. Chưa sửa script.
- [x] 4.2 [B] Chạy `./mvnw.cmd test` (roadmap-service), `npm.cmd run lint`, `npm.cmd test -- --run`, `npm.cmd run type-check`, `npm.cmd run build` (memap-frontend); ghi PASS/FAIL/NOT RUN và tách lỗi baseline. Kết quả 02/12/2026: Java 953 test, 93 skip, FAIL 7: 6 lỗi tái hiện trên bản sao không có change này (`A5VideoGateApiTest` 1, `LegacyCompletionGuardTest` 2, `RoadmapActivityCreationServiceTest` 2, `RoadmapDraftAttachmentTest` 1); `contextLoads` lỗi do host Redis trong cấu hình local của repo, PASS (có change) trên bản sao không nạp file đó. Frontend: build PASS; lint PASS (0 lỗi, 11 warning); `type-check:node` PASS; `type-check:app` FAIL 47 lỗi, không lỗi nào ở file của change; test 784 PASS, 11 FAIL ở 6 file không import module bị sửa.
- [x] 4.3 [B] Trên stack local với tài khoản demo: người đồng biên soạn không thấy Publish và bị 403 khi giao hoặc Publish qua API; chủ roadmap giao và Publish được; học sinh vẫn mở được một lượt giao cũ. Ghi bằng chứng; chỉ thao tác trên dữ liệu thử. Kết quả 02/12/2026: API 22/22 PASS, giao diện người đồng biên soạn PASS; chi tiết và phần chưa chạy trong `LOCAL-4.3-REPORT.md`.

## Workflow follow-up

- A và C review trước khi coi change đã nghiệm thu; archive khi người dùng yêu cầu.
