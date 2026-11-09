# Tasks

Task nhóm B3 / F02; owner B; reviewer A (nguồn, resource) và C (quyền lớp). Không chờ A/C. D06 OPEN không chặn vì highlight ngoài phạm vi.

## Quy ước thực thi (áp dụng cho Codex và Claude)

- Đọc theo thứ tự: `AGENTS.md` (repo tổng), `roadmap-service/AGENTS.md`, `memap-frontend/AGENTS.md`, rồi `proposal.md`, `specs/my-learning-saved-items/spec.md`, `design.md` của change này. Các quyết định D1–D10 trong `design.md` đã chốt; không tự đổi. Nếu mã thực tế trái với design, dừng và báo, không tự chọn hướng khác.
- Chỉ làm trong phạm vi task được giao. Sau mỗi task đã kiểm chứng mới đổi `- [ ]` thành `- [x]`; test chưa chạy thì không tick.
- **Không commit, push, merge, đổi nhánh, chạy seed/migration hoặc ghi DB thật.** Không in `.env*` hay kết quả `docker compose config`.
- Working tree đang có thay đổi chưa commit của người khác: `roadmap-service` đang ở nhánh `improve-node-chat-answer-quality` (có các file sanitize và B2a), `memap-frontend` ở nhánh `main` (có file sanitize, `.env`, `src/stitch/`). Giữ nguyên, không `git add .`, không `git checkout/stash/reset`.
- File frontend dùng CRLF ở working copy (`core.autocrlf=true`); giữ nguyên kiểu xuống dòng khi sửa.
- Lệnh: trong `roadmap-service` dùng `./mvnw.cmd`; trong `memap-frontend` dùng `npm.cmd`; repo tổng dùng `openspec.cmd`.
- **Lỗi nền đã biết, không sửa, không tính là lỗi mới:** `EmbeddingPendingStreamRecoveryTest`, `contextLoads`; frontend `AuthBootstrap.test.tsx` (4 ca), `npm.cmd run type-check` 105 lỗi nền. File thuộc change này phải có 0 lỗi type-check.
- Mọi test dùng mock hoặc kho giả trong bộ nhớ, không cần DB thật, trừ task 5.1.

## 1. Backend: dữ liệu và quyền (roadmap-service)

- [x] 1.1 [B/B3] Tạo `src/main/java/com/techmap/learning/mylearning/MyLearningItem.java` (D1, `@Document("MyLearningItem")`), enum `MyLearningTargetType`, `MyLearningSourceStatus`, và hàm tạo `_id` theo D2. Thêm `ensure(...)` vào `roadmap/config/MongoIndexInitializer.java` theo mục Migration Plan. Kiểm chứng: test đơn vị `MyLearningItemIdTest` chứng minh cùng khóa ra cùng id, khác allocation/resource/người dùng ra id khác, và `./mvnw.cmd -DskipTests compile test-compile` đạt.
- [x] 1.2 [B/B3] Tạo `MyLearningAccess` (D5) trả về thông tin roadmap Published đã kiểm quyền (tên, publishEventId, node, classId). Kiểm chứng: `MyLearningAccessTest` với mock cho chủ, người được cấp quyền, PUBLIC, allocation hợp lệ, allocation sai bị từ chối, GROUP không quyền bị `CANNOT_ACCESS_RESOURCE`, roadmap đã xóa, chưa có Published; `./mvnw.cmd -Dtest=MyLearningAccessTest test` PASS.

## 2. Backend: API (roadmap-service)

- [x] 2.1 [B/B3] Tạo `MyLearningService` phần ghi: `saveState` (node và resource theo D3, `findAndModify` upsert theo D2, xóa khi rỗng theo D4) và `deleteItem` (lọc `_id` + `user_id`). Không có dependency tới `NodeProgressTracking` hay service tiến độ. Kiểm chứng: `MyLearningServiceTest` phủ các scenario của "Lưu dấu cá nhân trên node", "Bookmark tài nguyên của node", "Tách dữ liệu theo lần giao" (hai allocation ra hai id), xóa item người khác trả `RESOURCE_NOT_FOUND`, `update` chỉ chứa trường được gửi; test PASS.
- [x] 2.2 [B/B3] Thêm phần đọc: `list` (filter, `q` theo D7, phân trang, chặn size ≤ 50 và `q` ≤ 100), `nodeState`, `legacyNotes` (thêm `findAllByUserIdAndIsDeletedFalse` vào `RoadmapNoteRepository`), tính `sourceStatus` theo D8. Kiểm chứng: test phủ mọi giá trị `sourceStatus`, một roadmap lỗi không làm hỏng cả trang, truy vấn luôn có `user_id`, `q=".*"` được `Pattern.quote`, response không có `userId` và nội dung bài học; test PASS.
- [x] 2.3 [B/B3] Tạo `MyLearningController` và DTO theo D6 (`@Valid`, `note` tối đa 50000) và các `@ExceptionHandler` cục bộ theo D11. Kiểm chứng: `MyLearningControllerTest` bằng `MockMvcBuilders.standaloneSetup` theo mẫu `KnowledgeCheckPublicationTest`: user lấy từ JWT, không nhận từ body; tham số truyền đúng; body sai 400; `AppException` (`CANNOT_ACCESS_RESOURCE`, `RESOURCE_NOT_FOUND`) ra đúng mã HTTP và `code` thay vì 500; test PASS. Không chứng minh 401 ở mức này (chuyển sang 5.1).
- [x] 2.4 [B/B3] Chứng minh cần ôn không đổi kết quả: test xác nhận `MyLearningService` không có dependency hay lời gọi tới dữ liệu tiến độ (kiểm tra constructor và `mongoTemplate` chỉ thao tác `MyLearningItem`). Sau đó chạy `./mvnw.cmd -Dtest="com/techmap/learning/**/*Test" test`. Kiểm chứng: PASS, ghi số test.

## 3. Frontend: service và panel node (memap-frontend)

- [x] 3.1 [B/B3] Tạo `src/types/dto/my-learning.ts` và `src/service/my-learning.service.ts` theo D10. Kiểm chứng: `my-learning.service.test.ts` kiểm URL, tham số, bỏ tham số rỗng; `npm.cmd test -- --run src/service/my-learning.service.test.ts` PASS.
- [x] 3.2 [B/B3] Tạo `src/features/learning/my-learning/NodeSavedActions.tsx`: nút bookmark, nút Needs review, ô ghi chú có nút lưu, danh sách tài nguyên với bookmark; tải bằng `/node-state`. Lỗi dùng `getErrorMessage` từ `features/learning/utils/error-handler.ts`, giữ nội dung đang nhập, không báo đã lưu; có nhãn cho bàn phím và trình đọc màn hình. Kiểm chứng: `NodeSavedActions.test.tsx` phủ tải, bật dấu, lưu ghi chú, lỗi lưu giữ nội dung, truyền `allocationId`; test PASS.
- [x] 3.3 [B/B3] Gắn `NodeSavedActions` vào `src/features/roadmap/components/right-panel/content/ContentView.tsx` theo D10, không đổi logic khác. Kiểm chứng: `ContentView.test.tsx` thêm ca hiển thị ở chế độ học và không hiển thị khi `readOnly`/`historyReadOnly`; test cũ vẫn PASS.

## 4. Frontend: màn My Learning (memap-frontend)

- [x] 4.1 [B/B3] Tạo `src/pages/MyLearningPage.tsx`: ô tìm kiếm (debounce), tab All/Bookmarks/Needs review/Notes, danh sách có phân trang, nhãn trạng thái nguồn, nút Open chỉ khi `AVAILABLE` hoặc `CHANGED`, sửa ghi chú, bỏ dấu, xóa; mục "Roadmap notes" riêng từ `/legacy-notes`. Không có bộ lọc tiến độ. Kiểm chứng: `MyLearningPage.test.tsx` phủ loading, empty, error, lọc, tìm, các trạng thái nguồn (không có nút Open khi `NODE_REMOVED`/`ACCESS_LOST`), lỗi không báo thành công; test PASS.
- [x] 4.2 [B/B3] Thêm route `/my-learning` vào `src/routes/AppRoute.tsx` với `ProtectedRoute requiredRoles={[USER_ROLES.STUDENT]} forbiddenRoles={[USER_ROLES.TEACHER]}` (đổi 08/11/2026, xem FE-Role; ban đầu cho cả STUDENT và TEACHER) và mục "My Learning" vào `src/components/Header/Navbar.tsx`. Chỉ thêm dòng cần thiết. Kiểm chứng: `npm.cmd run build` PASS và test trang chạy qua route nếu có mẫu sẵn.
- [x] 4.3 [B/B3] Kiểm tra toàn frontend: `npm.cmd run type-check`, `npm.cmd run lint`, `npm.cmd test -- --run`, `npm.cmd run build`. Kiểm chứng: 0 lỗi ở file thuộc change; ghi PASS/FAIL/NOT RUN từng lệnh, tách lỗi nền.

## 5. Tài liệu, tích hợp và bàn giao

- [x] 5.1 [B/B3] **Chỉ khi người dùng cho phép dùng stack local:** rebuild `roadmap-service`, chạy frontend, thử qua gateway `/roadmap/learning/api/v1/my-learning` với tài khoản test local: lưu/tải lại, hai allocation, tài khoản khác không đọc được, không token 401, cần ôn trên node DONE không đổi tiến độ. **API/repository/Mongo PASS (xem LOCAL-STACK-RESULTS.json). Browser E2E 08/11/2026 với tài khoản demo `minh.nguyen`, roadmap Public `[DEMO LOCAL] Cộng đồng…`, PASS: lưu bookmark node, cần ôn, ghi chú riêng và bookmark tài nguyên; tải lại vẫn còn; /my-learning liệt kê 2 mục, lọc All/Bookmarks/Needs review/Notes và tìm kiếm đúng; liên kết Open dẫn về roadmap. Ca DONE PASS: bản ghi tiến độ chỉnh thành DONE trong Mongo local (UI khóa nút Done: "Completion is calculated from learning requirements"), bật/tắt cần ôn hai lần, trackingStatus giữ DONE và updated_date giữ nguyên, UI vẫn hiện Done. Quyền PASS qua gateway: an.le thấy 0 mục, xóa mục của minh.nguyen trả 404 và mục còn nguyên, không token trả 401. Giới hạn: hai allocation chỉ kiểm bằng API/Mongo (lớp thử đã xóa), chưa kiểm trong browser; console 401 cũ là phiên hết hạn, không thuộc trang. Bản ghi thử đã tạo (2 MyLearningItem, 8 NodeProgressTracking của minh.nguyen) đã xóa sau khi kiểm.** Ghi kết quả từng gọi và bản ghi thử đã tạo. Nếu chưa được phép: để trống, ghi NOT RUN, không tick.
- [x] 5.2 [B/B3] Thêm mục My Learning vào `docs/codex/CONTRACTS.md` (API, quyền, `sourceStatus`, định danh resource theo URL, trạng thái "đã triển khai, chưa có review A/C") và cập nhật bảng đối chiếu trong `docs/implementation-plan/member-b/PHASE-03-MY-LEARNING.md` theo kết quả thật. Chỉ tick B-P3-xx khi yêu cầu của mục đó đã đủ bằng chứng; ghi rõ B-P3-13 (lọc tiến độ) và B-P3-09 (highlight) chưa làm. Kiểm chứng: đối chiếu từng trường với DTO thực tế; link tồn tại.
- [x] 5.3 [B/B3] Báo cáo bàn giao: repo/file đã sửa, lệnh và PASS/FAIL/NOT RUN, phát hiện ngoài phạm vi, hai câu hỏi mở trong `design.md`. Không ghi giả review A/C. Kiểm chứng: báo cáo theo mẫu trong `CLAUDE.md`/`AGENTS.md`, `openspec.cmd validate add-my-learning-personal-items --strict --no-interactive` PASS.

## Workflow follow-up

- Gửi A và C review theo các câu hỏi mở.
- Làm change riêng cho highlight sau khi D06 chốt, cho lọc tiến độ khi C3 có mặt trên `main`, cho video gate khi A5/C3 sẵn sàng.
- Archive khi có yêu cầu của người dùng.

## Bàn giao điểm dừng 07/11/2026

1.1 PASS compile/test-compile và MyLearningItemIdTest3test. Task1.2 chưa triển khai: D5 nói entry permissions bất kỳ được đọc, nhưng CheckRoadmapAccessAspect hiện chỉ VIEW/EDIT hoặc ownerId thật; non-owner có entryOWNER sẽ khác kết quả. Chờ người dùng chốt D5, không tự đổi policy. Highlight D06OPEN nằm ngoài change;5.1stack NOT RUN, chưa tạo dữ liệuMyLearning. Xem HANDOFF-IN-PROGRESS.md.

D5 đã được người dùng chốt 07/11/2026: theo aspect, non-owner chỉ VIEW/EDIT hoặc PUBLIC, entry OWNER không cấp quyền. Task1.2 MyLearningAccessTest10test PASS; điểm dừng D5 trước đó đã được giải quyết.

Backend2.4: hồi quy learning305test,0failure/error,3skipped PASS;39testMyLearning. Đột biến bỏ user_id guard làm1testprivate FAIL (không ném lỗi), đã khôi phục rồi hồi quy PASS.

4.3 trêncâyhiện tại: type-check FAILnền104(0MyLearning), lint PASS0lỗi/14warning, test262PASS/4AuthBootstrapFAILnền(tổng266), buildPASS. Khôngsửa lỗinền.\n
## Kết quả stack5.1 (một phần, chưa tick)

Boot thật xác nhận repositoryMyLearning đăng ký, indexsnake_case đúng. Gateway2account/401/private ID/bodyspoof/2allocation/resourcebookmark xóa thật PASS; snapshotprogress trước/sau khôngđổi. KhôngcóDONEhợp lệ nên khôngépDONE quađườnglegacy; browserE2E NOTRUN/manualsau. Inventory9recordgồm5MyLearningItem(1resourceđãxóa thật),2Classroom,2allocation trong LOCAL-STACK-RESULTS.json; tiền tố trongnote/tênlớp ml-test-, IDitemvẫnSHA256đúngD2. Khôngđụngb4-test.

Bàn giao cuối: [HANDOFF.md](HANDOFF.md),14/15 task cóbằngchứng;5.1giữmởchoDONEhợplệ/browsermanual. Fulllearning306test/3skippedPASS;40MyLearningPASS. ValidatePASS;D3/D8chờreviewA/C,D06highlightOPENngoàichange.

## RV1 — ghi chú rủi ro tương lai, yêu cầu sửa đã hủy

Người dùng xác nhận hành vi hiện tại là mọi item dùng Published hiện hành: allocation mới có roadmapVersionId=null, không có code gán lại và lớp luôn đọc Current. RV1 không phải lỗi hiện tại, không phải task mở và không chặn change.

Nếu sau này có tính năng ghim phiên bản theo lớp, phải xem lại MyLearningAccess và xác nhận ánh xạ version sang publishEventId với A (nguồn/version) và C (allocation). Đây là rủi ro tương lai, không phải lỗi hoặc blocker hiện tại; không thay CT-01/03/04/05 trong lượt này.

5.1 vẫn chưa tick: ca DONE và browser E2E còn NOT RUN. Không sửa Java, rebuild hoặc dữ liệu trong lượt cập nhật artifacts này.

## Review UI — Saved toolbar popover

- [x] UI-Saved [B/B3] Di chuyển NodeSavedActions vào toolbar/portal popover, giữ guard/API/state/draft theo key, trạng thái eager, keyboard/Escape/outside click và link My Learning. Code/unit và Chrome thật1440/768/375, biên panel, toolbar desktop, Comments/Quizzes outside-close, Escape/focus/draft và lưu-reload-xóa đã PASS; evidence-ui/checks.json và inventory.json. Không bỏ tick cũ.

- [x] UI-Polish [B/B3] Trang My Learning và popover theo Stitch, trạng thái nguồn/empty/error/skeleton/note/flags, dialog xóa và pager số; không đổi API/DTO/route/dependency. Test33PASS; lint0errors/14warnings nền; type-check104lỗi nền/0file sửa; buildPASS. Chrome1440/768/375 với teacher-test local đã lưu/reload/filter/search/edit/cancel/delete; bản ghi thử đã xóa bằng UI. Xem HANDOFF/evidence-ui.

5.1 vẫn chưa tick do ca DONE còn thiếu; các dòng browser NOT RUN trước đây là mốc lịch sử, lượt UI này chỉ smoke các luồng đã ghi, không nghiệm thu highlight/video/progress.

- [x] FE-Role [B] Ẩn Navbar/chặn route My Learning cho TEACHER kể cả dual-role, giữ STUDENT; ProtectedRoute tùy chọn forbiddenRoles không đổi route khác. Bổ sung: ẩn nút Saved trên toolbar node cho TEACHER (ContentView.test 7/7 PASS).25test/lint/build PASS; browserNOT RUN, backend không đổi.
