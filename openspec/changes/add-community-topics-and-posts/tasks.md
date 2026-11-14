# Tasks

Task nhóm B5 / F07 (bản mỏng cho demo 09/11/2026); owner B; reviewer A (nguồn public) và C (quyền). D13 đã chốt 07/11/2026 (xem proposal). Không chờ A/C.

## Quy ước thực thi (áp dụng cho Codex và Claude)

- Đọc theo thứ tự: `AGENTS.md` (repo tổng), `roadmap-service/AGENTS.md`, `memap-frontend/AGENTS.md`, rồi `proposal.md`, `specs/community-discussions/spec.md`, `design.md` của change này. Các quyết định D1–D11 trong `design.md` đã chốt; không tự đổi. Nếu mã thực tế trái với design, dừng và báo.
- Chỉ làm trong phạm vi task được giao. Sau mỗi task đã kiểm chứng mới đổi `- [ ]` thành `- [x]`; test chưa chạy thì không tick.
- **Không commit, push, merge, đổi nhánh, stash, reset, chạy seed/migration hoặc ghi DB thật.** Không in `.env*` hay kết quả `docker compose config`.
- Working tree đang có thay đổi chưa commit của người khác (`roadmap-service` nhánh `improve-node-chat-answer-quality`, `memap-frontend` nhánh `main`): giữ nguyên, không `git add .`.
- File frontend dùng CRLF ở working copy; giữ kiểu xuống dòng khi sửa.
- Lệnh: `roadmap-service` dùng `./mvnw.cmd`; `memap-frontend` dùng `npm.cmd`; repo tổng dùng `openspec.cmd`.
- **Lỗi nền không sửa, không tính lỗi mới:** `EmbeddingPendingStreamRecoveryTest`, `contextLoads`; frontend `AuthBootstrap.test.tsx` (4 ca), `npm.cmd run type-check` 105 lỗi nền. File thuộc change này phải có 0 lỗi type-check.
- Controller mới PHẢI có `@ExceptionHandler` cục bộ (design D7); handler dùng chung không bao phủ.
- Một phiên khác có thể đang sửa `AppRoute.tsx`, `Navbar.tsx`, `MongoIndexInitializer.java` (change `add-my-learning-personal-items`). Chỉ thêm đúng các dòng cần thiết, không format lại file.

## 1. Backend: dữ liệu (roadmap-service)

- [x] 1.1 [B/B5] Tạo `src/main/java/com/techmap/learning/community/` với `CommunityTopic`, `CommunityPost`, `CommunityReply`, enum `CommunityPostType`, và ba repository Spring Data (D1; mẫu `learning/entity/FlashcardSet.java`, `learning/repository/FlashcardSetRepository.java`). Thêm hai `ensure(...)` theo D9 vào `roadmap/config/MongoIndexInitializer.java`. Kiểm chứng: `./mvnw.cmd -DskipTests compile test-compile` đạt.

## 2. Backend: API (roadmap-service)

- [x] 2.1 [B/B5] Tạo `CommunityService` phần chủ đề và bài: tạo/liệt kê topic, tạo/liệt kê/đọc/sửa/xóa mềm bài, kiểm nguồn public và giải quyết nguồn theo D4, phân trang cắt `size` về 50, trim và từ chối trống, `mine`. Quyền theo D5. Kiểm chứng: `CommunityServiceTest` (mock repository) phủ các scenario "Đăng bài chia sẻ và câu hỏi độc lập với roadmap" (không roadmap vẫn được), nguồn riêng tư bị `ROADMAP_NOT_EXISTED`, nguồn chuyển riêng tư đọc ra `UNAVAILABLE` không có tên/mô tả, người khác sửa/xóa bị `FORBIDDEN` (kể cả giáo viên), tác giả xóa thì bài không đọc được, topic không tồn tại; `./mvnw.cmd -Dtest=CommunityServiceTest test` PASS.
- [x] 2.2 [B/B5] Thêm phần trả lời vào `CommunityService`: tạo/liệt kê/sửa/xóa mềm, `reply_count` bằng `$inc` (D3), trả lời bài đã xóa bị `RESOURCE_NOT_FOUND`, đọc trả lời của bài đã xóa bị `RESOURCE_NOT_FOUND`. Kiểm chứng: test phủ giáo viên và học sinh cùng trả lời, `reply_count` đúng sau tạo/xóa, người khác sửa/xóa trả lời bị `FORBIDDEN`; PASS.
- [x] 2.3 [B/B5] Tạo `CommunityController` và DTO theo D6 và D7 (`@Valid`, giới hạn độ dài, `@PreAuthorize` theo D5, `@ExceptionHandler` cục bộ). Phản hồi không có `userId` nào khác ngoài `authorId` và không có dữ liệu lớp/điểm/ghi chú. Kiểm chứng: `CommunityControllerTest` bằng `MockMvcBuilders.standaloneSetup` theo mẫu `KnowledgeCheckPublicationTest`: user lấy từ JWT, học sinh tạo topic bị 403, `AppException` ra đúng mã HTTP và `code`, body sai 400, `size=500` bị cắt về 50, phản hồi bài có nguồn chỉ có `roadmapId/status/name/description`; PASS. Chưa chứng minh 401 ở mức này (chuyển sang 4.1).
- [x] 2.4 [B/B5] Chạy hồi quy `./mvnw.cmd -Dtest="com/techmap/learning/**/*Test" test`. Kiểm chứng: PASS, ghi số test; lỗi nền tách riêng.

## 3. Frontend (memap-frontend)

- [x] 3.1 [B/B5] Tạo `src/types/dto/community.ts` và `src/service/community.service.ts` (D10; mẫu `src/service/flashcard.service.ts`). Kiểm chứng: `community.service.test.ts` kiểm URL, tham số, bỏ tham số rỗng; PASS.
- [x] 3.2 [B/B5] Tạo thành phần dùng chung `src/features/community/components/` (`PostComposer`, `PostCard`, `ReplyList`, `SourceChip`) chỉ render văn bản thuần (cấm `dangerouslySetInnerHTML`), có nhãn cho bàn phím và trình đọc màn hình, loading/empty/error. Kiểm chứng: test component phủ nội dung có thẻ HTML hiển thị nguyên văn, nguồn `UNAVAILABLE` không hiện tên, nút sửa/xóa chỉ khi `mine`, lỗi gửi giữ nội dung đang nhập và không báo thành công; PASS.
- [x] 3.3 [B/B5] Tạo `src/pages/community/CommunityTopicPage.tsx` (danh sách bài, lọc loại, phân trang, composer khi đăng nhập, chọn nguồn từ roadmap public bằng `RoadmapService.getPublicRoadmaps`) và `CommunityPostPage.tsx` (bài, trả lời, sửa/xóa theo `mine`). Kiểm chứng: test trang phủ học sinh đăng câu hỏi không roadmap, trả lời, sửa/xóa của tác giả, khách thấy chỉ đọc và lời nhắc đăng nhập; PASS.
- [x] 3.4 [B/B5] Sửa `src/pages/CommunityPage.tsx` thêm tab "Roadmaps | Discussions" (danh sách topic; nút "New topic" chỉ cho `USER_ROLES.TEACHER`), giữ nguyên phần duyệt roadmap. Thêm hai route công khai vào `src/routes/AppRoute.tsx` cạnh `/community`. Kiểm chứng: test hiện có của trang (nếu có) vẫn PASS và `npm.cmd run build` PASS.
- [x] 3.5 [B/B5] Kiểm tra toàn frontend: `npm.cmd run type-check`, `npm.cmd run lint`, `npm.cmd test -- --run`, `npm.cmd run build`. Kiểm chứng: 0 lỗi ở file thuộc change; ghi PASS/FAIL/NOT RUN từng lệnh, tách lỗi nền.

## 4. Tích hợp và bàn giao

- [x] 4.1 [B/B5] **Chỉ khi người dùng cho phép dùng stack local:** rebuild `roadmap-service`, chạy frontend, thử qua gateway với tài khoản test local: giáo viên tạo topic "Trở thành Backend Engineer"; học sinh đăng câu hỏi không roadmap; giáo viên trả lời; học sinh không tạo được topic (403); giáo viên không xóa được bài của học sinh (403); gắn roadmap private bị từ chối, gắn roadmap public hiện nguồn, chuyển roadmap về private thì nguồn báo không khả dụng; không token gọi POST bị 401. **UI do người dùng manual test sau; browser E2E NOT RUN, chưa nghiệm thu giao diện.** Ghi từng gọi và bản ghi thử đã tạo. Nếu chưa được phép: NOT RUN, không tick.
- [x] 4.2 [B/B5] Thêm mục Community vào `docs/codex/CONTRACTS.md` và cập nhật bảng đối chiếu trong `docs/implementation-plan/member-b/PHASE-04-REPORTS-COMMUNITY.md` theo kết quả thật; chỉ tick B-P4-xx đã đủ bằng chứng. Kiểm chứng: đối chiếu từng trường với DTO thực tế; link tồn tại.
- [x] 4.3 [B/B5] Báo cáo bàn giao theo mẫu trong `CLAUDE.md`/`AGENTS.md`; `openspec.cmd validate add-community-topics-and-posts --strict --no-interactive` PASS. Không ghi giả review A/C.

## 5. Khách đọc (tùy chọn, chỉ khi người dùng đồng ý riêng vì sửa cấu hình bảo mật)

- [x] 5.1 [B/B5] Theo D11: thêm allow-list **chỉ GET** cho Community ở `api-gateway/src/main/java/com/memap/apigateway/config/security/SecurityConfig.java` và `roadmap-service/src/main/java/com/techmap/roadmap/config/security/SecurityConfig.java`; đảm bảo các GET Community không phụ thuộc user bắt buộc (không gọi `getUserIdFromToken()` khi chưa xác thực). Kiểm chứng: test cấu hình bảo mật (mock MVC) cho GET Community cho phép ẩn danh, POST/PUT/DELETE Community và các đường dẫn khác vẫn 401, `mine` luôn false với khách; test cũ của hai service vẫn PASS. Báo A review vì đây là cấu hình bảo mật dùng chung. **Kết quả 08/11/2026 (người dùng đồng ý riêng): đã thêm đúng một dòng allow-list `HttpMethod.GET` cho Community ở `api-gateway` (`/roadmap/learning/api/v1/community/**`) và `roadmap-service` (`/learning/api/v1/community/**`, `/api/v1/community/**`); không sửa controller/service vì `reader()` đã xử lý `AnonymousAuthenticationToken`. Test mới: `CommunityGuestGatewaySecurityTest` (4) và `CommunityGuestSecurityTest` (5), PASS; kiểm đột biến bỏ allow-list và cho mọi method đều làm test FAIL ở cả hai service, đã khôi phục y hệt. `./mvnw test` api-gateway PASS (6 test). `./mvnw test` roadmap-service: 485 test, 0 failure, 2 error `EmbeddingPendingStreamRecoveryTest` và `RoadmapServiceApplicationTests` (không phân giải được host redis) — hỏng y hệt khi dùng `SecurityConfig` gốc ở HEAD, là lỗi nền. Stack local (rebuild hai service): khách GET feed/topics/post/replies 200, `mine=false`; POST topic/reply, PUT, DELETE 401; GET `my-learning`, `quizzes`, `profile/users/my-profile` 401; tài khoản đăng nhập vẫn hoạt động. Browser: khách mở `/community` và bài chi tiết thấy feed, ảnh, reply, không có hộp trả lời, Edit/Delete, nút New post; giao diện không cần sửa. Giới hạn: token hết hạn/sai gửi kèm GET vẫn bị 401 (hành vi resource server), frontend làm mới token như hiện tại. Cần A review vì sửa cấu hình bảo mật dùng chung.**

## Workflow follow-up

- Gửi A review kiểm nguồn public; C review việc không có dữ liệu lớp.
- Chưa làm: duyệt bài, vai trò quản lý, thông báo, vote. Archive khi có yêu cầu của người dùng.


## Bằng chứng task 4.1 — 07/11/2026

Đã kiểm các kịch bản qua gateway local; xem [LOCAL-4.1-REPORT.md](LOCAL-4.1-REPORT.md) và JSON local-community-4.1-results.json. Frontend HTTP 200; browser UI E2E NOT RUN. Giữ nguyên MongoConfig.java Claude đã sửa; không sửa nhóm 5, không xóa dữ liệu thử.

## Sửa lỗi review Community trong 4.1

- [x] R1: editPost/deletePost dùng updateFirst không ghi reply_count; test ArgumentCaptor PASS, đột biến save(p) phải FAIL và khôi phục.
- [x] R2: chỉ kiểm nguồn mới khác ID đang lưu; giữ nguồn private vẫn sửa tiêu đề được, đổi nguồn private mới bị từ chối.
- [x] R3: vắng/null giữ, rỗng gỡ, ID khác đổi; test service và frontend hai nhánh giữ/gỡ; design/spec và validate PASS.
- [x] R4: rebuild rồi qua gateway tạo 3 reply, xóa 1, xác nhận reply_count thật Mongo=2 và sửa tiêu đề vẫn=2.

Giới hạn hiệu năng chưa sửa: mỗi bài có nguồn trong danh sách tra roadmap một lần, tối đa 50 truy vấn roadmap/trang (không bao gồm truy vấn danh sách/chủ đề).

Bằng chứng review R1–R4: [REVIEW-FIXES-REPORT.md](REVIEW-FIXES-REPORT.md), local-community-review-results.json. Đột biến save(p): 2 failure đúng kỳ vọng rồi khôi phục; hồi quy learning266 test/3 skipped PASS. Mongo thật trước/sau sửa tiêu đề đều reply_count=2 và active replies=2.

## Hoàn tất Phần1 theo yêu cầu mới nhất

3.5 đã chạy đủ bốn lệnh,0lỗiCommunity; type-check FAIL nền104, test FAIL nền4/243(239PASS), lint/build PASS. Không báo toàn suite xanh. 4.2 hợp đồng DTO/tiến độ đã đối chiếu/link tồn tại;4.3 validate PASS. Xem [HANDOFF-PART1.md](HANDOFF-PART1.md). UI manual test bởi người dùng sau, chưa nghiệm thu;nhóm5 không làm,reviewA/C chưa có.
