# Báo cáo bàn giao

## Phạm vi hoàn thành

- Đã bỏ menu `Create Quiz`/`View Quizzes` và luồng modal Quiz cấp roadmap trong `ViewRoadmapPage`; giáo viên dùng node và Content Library. Người học vẫn thấy Quiz gắn trong node qua `ContentView`.
- `NodeActivityEditor` đã chia ba tab Quiz/Assignment/Flashcard; mỗi tab lọc activity theo loại, tìm asset cùng loại, có thao tác tạo theo tab và mở asset ở trang preview chỉ đọc. Metadata `listed` được tải theo asset ID; trạng thái lỗi/đang tải không hiện nút thêm lặp.
- Cụm thao tác mỗi dòng được căn thành ba cột cố định; `Open`, `In library` và `Add to library` cùng cao và hàng ngang, tránh lệch khi nhãn trạng thái khác nhau.
- `ContentLibraryController` trả trạng thái `listed` cùng preview và nhận duration/maxAttempts khi tạo Quiz. Tạo Quiz tại thư viện dùng cùng `CreateQuizModal` với node. Đã bỏ Start/End khỏi form tạo và trang settings; ngày cũ được giữ trong state/payload khi lưu thuộc tính Quiz khác. Backend chỉ cập nhật ngày khi request có giá trị, qua mapper bỏ qua field null.
- Content Library tải tổng số ba loại độc lập với tab/từ khóa, hiển thị trạng thái tải/lỗi riêng và bỏ qua kết quả refresh cũ.

## Repo và file liên quan

- `memap-frontend`: `src/pages/ViewRoadmapPage.tsx`, `src/features/roadmap/components/right-panel/content/NodeActivityEditor.tsx`, `src/features/roadmap/components/quizz/CreateQuizModal.tsx`, `src/pages/QuizQuestionsPage.tsx`, `src/pages/ContentLibraryPage.tsx`, `src/pages/content-library/ContentLibraryGroup.tsx`, `src/service/content-library.service.ts`.
- `roadmap-service`: `ContentLibraryController`, `QuizService`, `QuizServiceImpl`, `ContentLibraryControllerTest`, `QuizServiceImplTest`.
- OpenSpec root: artifacts của change và file báo cáo này.

Các repo con đã có nhiều thay đổi trước task. Phần báo cáo chỉ liệt kê file được chạm cho change này, không quy các thay đổi khác trong worktree cho change.

## Xác minh

- `npm run type-check` — **PASS**.
- Sau khi chỉnh hàng nút: `npm run type-check` và `git diff --check` cho `NodeActivityEditor.tsx` — **PASS**.
- `npm run build` — **PASS**. Vite cảnh báo `/img/keycloak-logo-text.png` chưa được resolve lúc build và một số bundle vượt 500 kB; build hoàn tất.
- `mvn -q -DskipTests compile` — **PASS**.
- `mvn -q -DskipTests test-compile` — **PASS**.
- `mvn -q "-Dtest=ContentLibraryControllerTest,QuizServiceImplTest" test` — **PASS**, gồm kiểm tra metadata `listed`, quyền owner và giá trị duration/maxAttempts.
- `openspec validate refine-learning-activity-creation-and-library --strict` — **PASS**.
- `git diff --check` tại repo tổng và hai repo con — **PASS**; Git chỉ báo cảnh báo chuyển đổi LF/CRLF ở một số file đã dirty.
- Test giao diện bằng browser/screenshot — **NOT RUN** theo yêu cầu của chủ dự án.

## Giao diện và giới hạn

Tab, trạng thái và nút dùng token màu/viền/khoảng cách hiện có, có hover và focus-visible, cùng trạng thái disabled/loading. Không thực hiện visual QA trên browser theo yêu cầu. Build còn hai cảnh báo nêu trên; chưa xử lý vì không thuộc phạm vi change.

## Bàn giao

Không cần B/C review theo quyết định của chủ dự án. Không chạy migration, cập nhật dữ liệu thật, commit, push, deploy hoặc archive change.

## Bổ sung: chỉ tạo Quiz cùng câu hỏi đầu tiên (2026-11-04)

- Từ `NodeActivityEditor` và Content Library, nút Create chỉ mở route tạm `/quizzes/new/questions` với metadata/ngữ cảnh lưu trong navigation state; chưa gửi request tạo Quiz.
- Lần Save đầu yêu cầu ít nhất một câu hỏi hợp lệ. Toàn bộ câu trong batch phải hợp lệ; nếu không, hiển thị lỗi và giữ nguyên bản nháp trên trang. Node gửi metadata + batch tới create-and-attach Draft; thư viện gửi tới `quiz-with-questions`. Cả hai API lưu theo transaction và dùng request ID để retry không nhân đôi asset. API tạo Quiz trực tiếp trong Content Library từ chối request cũ không có câu hỏi.
- Sau thành công, route chuyển sang Quiz đã lưu; các lần lưu tiếp theo vẫn dùng API câu hỏi hiện có. Thoát bằng nút Back, browser Back, đóng tab hoặc đóng browser khi ở route tạm đều được cảnh báo; nếu xác nhận thoát trước Save đầu, không có request tạo nào được gửi. Browser warning dùng hộp thoại mặc định của trình duyệt.
- Luồng node giữ bước hỏi có thêm Quiz vào Content Library sau lần lưu đầu. Luồng Content Library quay lại tab Quiz và làm mới số lượng sau khi rời trang biên soạn.

### File bổ sung đã chạm

- `memap-frontend`: `src/pages/QuizQuestionsPage.tsx`, `src/pages/ContentLibraryPage.tsx`, `src/features/roadmap/components/right-panel/content/NodeActivityEditor.tsx`, `src/features/learning/components/QuizQuestionsHeader.tsx`, `src/service/content-library.service.ts`, `src/service/roadmap.service.ts`.
- `roadmap-service`: `CreateAndAttachRoadmapActivityRequest`, `RoadmapActivityCreationService`, `ContentLibraryController`, `RoadmapActivityCreationServiceTest`, `RoadmapActivityCreationTransactionTest`, `ContentLibraryControllerTest`.
- OpenSpec: `proposal.md`, `design.md`, `specs/reusable-learning-content/spec.md`, `tasks.md`, báo cáo này.

### Xác minh phần bổ sung

- `npm run type-check` — **PASS**.
- `npm run build` — **PASS**; còn cảnh báo asset `/img/keycloak-logo-text.png` chưa resolve lúc build và bundle lớn hơn 500 kB.
- `mvn -q -DskipTests test-compile` — **PASS**.
- `mvn -q "-Dtest=ContentLibraryControllerTest,RoadmapActivityCreationServiceTest,QuizServiceImplTest" test` — **PASS**, gồm batch câu hỏi đầu, từ chối batch rỗng/lỗi, không attach/complete reservation khi batch lỗi, create library, retry replay và chặn API tạo Quiz thư viện cũ.
- `openspec validate refine-learning-activity-creation-and-library --strict` — **PASS**.
- `git diff --check` — **PASS**; chỉ có cảnh báo chuyển LF/CRLF trên các file worktree đã dirty.
- Kiểm thử transaction bằng Mongo replica set (`RoadmapActivityCreationTransactionTest`) — **NOT RUN**: `ROADMAP_MIGRATION_REHEARSAL_URI` chưa được cấu hình; không kết nối database ngoài.
- Browser/screenshot/UI test — **NOT RUN** theo yêu cầu; luồng thoát được rà qua code, không visual QA.

### Giới hạn

Quiz tạm được giữ trong navigation state, nên reload trực tiếp route `/quizzes/new/questions` sẽ yêu cầu bắt đầu lại; không có asset nào được tạo trước Save đầu. Cảnh báo đóng trang phụ thuộc việc trình duyệt cho phép hiển thị `beforeunload` prompt. Test Mongo rollback thực tế còn chờ môi trường rehearsal được cấu hình.
