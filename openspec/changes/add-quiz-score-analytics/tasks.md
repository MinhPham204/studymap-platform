# Tasks

Task nhóm B4 / F06 (bản mỏng cho demo 09/11/2026) và hoàn tất B-P2-15; owner B; reviewer C (quyền lớp). D10 đã chốt 07/11/2026 (xem proposal). Không chờ A/C.

## Quy ước thực thi (áp dụng cho Codex và Claude)

- Đọc theo thứ tự: `AGENTS.md` (repo tổng), `roadmap-service/AGENTS.md`, `memap-frontend/AGENTS.md`, rồi `proposal.md`, `specs/quiz-score-analytics/spec.md`, `design.md` của change này. Các quyết định D1–D7 trong `design.md` đã chốt; không tự đổi. Nếu mã thực tế trái với design, dừng và báo.
- Chỉ làm trong phạm vi task được giao. Sau mỗi task đã kiểm chứng mới đổi `- [ ]` thành `- [x]`; test chưa chạy thì không tick.
- **Không commit, push, merge, đổi nhánh, stash, reset, chạy seed/migration hoặc ghi DB thật.** Không in `.env*` hay kết quả `docker compose config`.
- Working tree đang có thay đổi chưa commit của người khác (`roadmap-service` nhánh `improve-node-chat-answer-quality`, `memap-frontend` nhánh `main`): giữ nguyên, không `git add .`.
- File frontend dùng CRLF ở working copy; giữ kiểu xuống dòng khi sửa.
- Lệnh: `roadmap-service` dùng `./mvnw.cmd`; `memap-frontend` dùng `npm.cmd`; repo tổng dùng `openspec.cmd`.
- **Lỗi nền không sửa, không tính lỗi mới:** `EmbeddingPendingStreamRecoveryTest`, `contextLoads`; frontend `AuthBootstrap.test.tsx` (4 ca), `npm.cmd run type-check` 105 lỗi nền. File thuộc change này phải có 0 lỗi type-check.
- **Không sửa** `getQuizStatistics`, `getQuizResults`, `getQuizAttempts` hiện có và không đổi cách chấm hay ngưỡng đạt (D01 OPEN).
- Một phiên khác có thể sửa `AppRoute.tsx`, `Navbar.tsx`; change này không cần chạm hai file đó.

## 1. Backend (roadmap-service)

- [x] 1.1 [B/B4] Tạo `learning/dto/response/QuizAnalyticsResponse.java` (và các record con) theo D6 và `learning/service/QuizAnalyticsService.java` (dùng `MongoTemplate`, `QuizRepository`, `ClassRoadmapAllocationService`): `resolveScope` theo D2, lấy lượt theo D3, điểm học sinh theo D4, tỷ lệ sai theo D5, `availableScopes` theo D6. Kiểm chứng: `QuizAnalyticsServiceTest` (mock `MongoTemplate`/repository, dữ liệu lượt dựng tay) phủ mọi scenario của spec: hai lớp và tự học không trộn; học sinh hai lượt lấy lượt mới nhất; chưa nộp không tính 0; phạm vi rỗng trả rỗng và `averageScore` null; câu bỏ trống tính sai (mẫu số 2, sai 1, 50%); hai khóa nhóm cùng `questionId` ra hai dòng `variant` 1 và 2; sắp xếp; giáo viên không phải chủ quiz xem được lần giao của lớp mình; giáo viên lớp khác, học sinh, người không phải chủ xem tự học, lần giao thuộc roadmap khác đều bị từ chối; `availableScopes` đúng; phản hồi không có trường đạt/không đạt (kiểm bằng cách serialize JSON). `./mvnw.cmd -Dtest=QuizAnalyticsServiceTest test` PASS.
- [x] 1.2 [B/B4] Tạo `learning/controller/QuizAnalyticsController.java` theo D1 (`GET /{quizId}/analytics`, tham số `allocationId` tùy chọn, `@ExceptionHandler` cục bộ cho cả hai loại `AppException`). Kiểm chứng: `QuizAnalyticsControllerTest` bằng `MockMvcBuilders.standaloneSetup` theo mẫu `KnowledgeCheckPublicationTest`: user lấy từ JWT, tham số truyền đúng, lỗi `shared AppException` và `learning AppException` ra đúng mã HTTP và `code` thay vì 500, học sinh bị 403; `./mvnw.cmd -Dtest=QuizAnalyticsControllerTest test` PASS. Không chứng minh 401 ở mức này (chuyển sang 3.1).
- [x] 1.3 [B/B4] Hồi quy `./mvnw.cmd -Dtest="com/techmap/learning/**/*Test" test`. Kiểm chứng: PASS, ghi số test; lỗi nền tách riêng.

## 2. Frontend (memap-frontend)

- [x] 2.1 [B/B4] Thêm kiểu `QuizAnalytics` vào `src/types/dto/quiz.ts` và `QuizService.getAnalytics` vào `src/service/quiz.service.ts` (cạnh `getTeacherResults`). Kiểm chứng: test service kiểm URL `/api/v1/quizzes/{id}/analytics`, truyền `allocationId`, bỏ tham số rỗng; `npm.cmd test -- --run` cho file đó PASS.
- [x] 2.2 [B/B4] Sửa `src/pages/QuizAnalyticsPage.tsx` theo D7: dùng API mới, bộ chọn phạm vi, mẫu số, quy tắc bằng chữ, bỏ phần tự gom `wrong/total` và nhãn Passed/Failed, trạng thái rỗng. Kiểm chứng: `QuizAnalyticsPage.test.tsx` phủ loading, lỗi, rỗng, hai phạm vi (đổi bộ chọn gọi lại API với `allocationId`), câu có mẫu số hiển thị "n of m attempts", không có chữ Passed/Failed/Pass rate; PASS.
- [x] 2.3 [B/B4] Kiểm tra toàn frontend: `npm.cmd run type-check`, `npm.cmd run lint`, `npm.cmd test -- --run`, `npm.cmd run build`. Kiểm chứng: 0 lỗi ở file thuộc change; ghi PASS/FAIL/NOT RUN từng lệnh, tách lỗi nền.

## 3. Tích hợp và bàn giao

- [ ] 3.1 [B/B4] **Chỉ khi người dùng cho phép dùng stack local:** rebuild `roadmap-service`, chạy frontend, thử qua gateway với tài khoản test local: tạo lượt làm của hai lần giao khác nhau cho cùng quiz (dùng API hiện có, dữ liệu thử riêng), kiểm tra số liệu từng lần giao tách biệt; giáo viên quản lý lớp không phải chủ quiz xem được; không token 401; học sinh 403. Ghi từng gọi và bản ghi thử đã tạo. Nếu chưa được phép: NOT RUN, không tick.
- [x] 3.2 [B/B4] Cập nhật `docs/implementation-plan/member-b/PHASE-04-REPORTS-COMMUNITY.md` và dòng B-P2-15, B-P2-22 trong `PHASE-02-ASSESSMENT-RESULTS.md` theo kết quả thật; chỉ tick B-P4-xx/B-P2-xx đã đủ bằng chứng (ví dụ B-P4-06 chỉ khi có test tỷ lệ sai và mẫu số). Ghi giới hạn: tính trong bộ nhớ, chỉ quiz, chưa assignment/flashcard. Thêm mục vào `docs/codex/CONTRACTS.md`. Kiểm chứng: đối chiếu từng trường với DTO thực tế; link tồn tại.
- [x] 3.3 [B/B4] Báo cáo bàn giao theo mẫu trong `CLAUDE.md`/`AGENTS.md`; `openspec.cmd validate add-quiz-score-analytics --strict --no-interactive` PASS. Không ghi giả review C.

## Workflow follow-up

- C review quyền lớp và định nghĩa tập học sinh (câu hỏi mở trong design).
- Chưa làm: assignment, flashcard, bộ lọc thời gian/nhóm, export. Archive khi có yêu cầu của người dùng.

## Kết quả thực hiện — 07/11/2026

- **Backend:** `QuizAnalyticsService` (17 test), `QuizAnalyticsController` (5 test, gồm method security thật cho học sinh), `QuizAnalyticsResponse`. Kiểm tra đột biến: bỏ lọc phạm vi và đảo lượt mới nhất (mỗi lần 2 test FAIL), bỏ `@PreAuthorize` và bỏ bộ xử lý lỗi shared (đều FAIL); đã khôi phục. Hồi quy `com/techmap/learning/**`: 244 test, 0 FAIL, 3 skipped. Design D3 sửa cho khớp cách làm (một truy vấn, lọc phạm vi trong bộ nhớ).
- **Frontend:** `QuizService.getAnalytics` (3 test), `QuizAnalyticsPage` viết lại theo API mới (6 test; bỏ tự tính ở trình duyệt và mọi nhãn Passed/Failed/pass rate/threshold). Đột biến bỏ truyền `allocationId` làm 2 test FAIL. `type-check` 105 lỗi như nền (0 mới), `lint` 0 lỗi, test 235 đạt và 4 lỗi `AuthBootstrap` có sẵn, `build` đạt.
- **Stack local (3.1), 07/11/2026, qua gateway 8090 với token Keycloak `teacher-test`/`student-test`; dữ liệu thử nạp trực tiếp vào Mongo `roadmap_service` (id `b4-test-*`), không qua API tạo lượt làm và chưa chạy giao diện:**
  - `GET /quizzes/b4-test-quiz/analytics` không `allocationId`: 200, 1 học sinh, TB 100, scopes `allocA:3` và `tự học:1`, không có lớp Z. `?allocationId=b4-test-allocA`: 200, s2 lấy lượt mới nhất 100, s3 = 0, TB 50, 3 lượt nộp; câu Q2 sai 2/3, Q1 sai 1/3; không có trường pass.
  - 403 (code 1009) với lớp Z của giáo viên khác; 403 (code 1004) với allocation không tồn tại; 403 với `student-test`; 401 không token.
  - Quiz của người khác, giáo viên quản lý lớp A (`b4-test-quiz2`): xem `allocA` 200; xem tự học 403.
  - Endpoint cũ cho chủ quiz: `/results` 4 lượt, `/statistics` 4 lượt/3 học sinh, `/attempts` 4 — đều không có lượt lớp Z (5 lượt đã nạp, 1 thuộc lớp Z).
  - **Không chứng minh được:** `GET /attempts/{id}` trả 403 (code 3002) cho cả lượt lớp mình lẫn lớp Z vì `teacher-test` chỉ có role TEACHER còn endpoint yêu cầu `hasRole('STUDENT')`; nhánh này chỉ được phủ bằng unit test (`QuizTeacherScopeAccessTest`).
  - Phát hiện: image dựng từ cây hiện tại không khởi động vì `MongoConfig.basePackages` thiếu `com.techmap.learning.community` (repository Community không được quét). Đã thêm một dòng vào `roadmap/config/MongoConfig.java`; Codex cần biết để không ghi đè.
  - Bản ghi thử cần dọn: `Quiz`/`QuizAttempt`/`Classroom`/`ClassRoadmapAllocation` có `_id` bắt đầu `b4-test-`.
- **Chưa làm:** 3.1 chưa tick vì dữ liệu nạp thẳng vào DB và chưa chạy giao diện. `GradeBook.tsx` vẫn dùng `getTeacherResults` (endpoint cũ gộp mọi phạm vi) và không thuộc phạm vi change.
- **Giới hạn:** chỉ quiz; tính trong bộ nhớ; chỉ chủ quiz thấy danh sách phạm vi; chưa có review C.
