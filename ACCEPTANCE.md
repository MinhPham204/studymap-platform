# Nghiệm thu dự án StudyMap

Cập nhật 29/10/2026 sau khi sửa hướng triển khai theo yêu cầu người dùng.

## Trạng thái hiện hành

Code C2–C5 hiện nằm trong roadmap-service, memap-frontend và notification-serice chung. Đã bỏ bộ Docker/realm/seed/runner riêng và helper kích cảnh báo. Không dùng kết quả từ bộ đó để đóng nghiệm thu tích hợp.

| Phạm vi | Trạng thái cần bàn giao |
| --- | --- |
| C1 | Có API/UI và bằng chứng lịch sử; cần hồi quy trên cấu hình chung |
| C2 | Có code allocation/version/deadline/learning/notification; task 5.1 mở lại để kiểm chứng nguồn A2/B2 qua ứng dụng |
| C3 | Có code Activity/evidence/completion; task 4.1 mở lại để kiểm chứng tài nguyên A5 và nội dung B2 trong luồng chung |
| C4 | Có code dashboard/compare/CSV; task 3.1 mở lại để đối chiếu kết quả làm bài qua ứng dụng |
| C5 | Có scheduler/outbox/consumer/chuông; task 3.1 mở lại để kiểm chứng hệ thống hiện hữu, không dùng helper kích riêng |
| C6 | Nghiệm thu chung F01–F08 chưa hoàn tất; đối chiếu A/B và báo cáo theo từng repo |

Task triển khai còn lại: [task_nguoi_c.md](task_nguoi_c.md). Cách kiểm tra được gộp trong phần Chạy lại bên dưới.

## Bằng chứng cũ

Các báo cáo riêng và bản tài liệu local trùng lặp đã được xóa sau khi gộp phần hữu ích vào tài liệu chung. Artifact/report của bộ nghiệm thu riêng đã bị xóa theo yêu cầu. Không diễn giải số PASS cũ thành chứng nhận phiên bản hiện tại hoặc nghiệm thu tích hợp A/B/C.

Các lỗi assignment/type-check ghi trong báo cáo cũ phải được đối chiếu nếu chạy lại; không tự bỏ test hoặc báo baseline đã sạch. Review được coi đã qua trong phiên trước không thay thế kiểm chứng luồng chung.

| Phạm vi lịch sử | Bằng chứng được ghi nhận | Giới hạn |
| --- | --- | --- |
| Lớp/nhóm/thông báo | Hồi quy backend 34/34; API nhóm, quyền enrollment, retry và UI lớp/nhóm | Không thay nghiệm thu publication/learning A/B trên cấu hình chung |
| Guard hoàn thành thủ công | `LegacyCompletionGuardTest` 8/8; bulk DONE trả 410/code 1036, PATCH DONE trả 403/code 1037 | Giữ dữ liệu DONE cũ, không công nhận chúng là bằng chứng học |
| Allocation/version/deadline | API 11/11; browser stack cũ 8/8 | Nội dung fixture; task nghiệm thu chung 5.1 vẫn mở |
| Dữ kiện học/tiến độ | API 11/11, reader/heartbeat UI 5/5; browser stack cũ 5/5 | Video HTML5 thử; YouTube live và mọi định dạng upload/download chưa được chứng nhận |
| Dashboard/CSV | API 8/8, UI 4/4; browser stack cũ 3/3 | Cần đối chiếu nội dung/kết quả tạo qua ứng dụng chung |
| Cảnh báo | Backend 15/15, consumer 2/2; browser stack cũ 4/4 | Clock kiểm soát 08:00 không chứng nhận scheduler ngoài đời |

Các số trên là bản ghi từ báo cáo trước, không phải kết quả chạy lại trong lượt gộp tài liệu này. Ba test assignment được báo lỗi giống baseline: `submit_blocksDuplicateStudentSubmission`, `gradeSubmission_marksSubmissionAsGraded`, `getMySubmission_returnsSubmissionWhenStorageLookupFails`. Frontend type-check được báo 82 lỗi baseline; chưa xác minh lại ở lượt gộp này.

Lượt dọn trước đã chạy `npm.cmd test -- --run src/features/classes src/pages/classes src/components/Notification`: **PASS 57/57** và `openspec.cmd validate --all --strict`: **PASS 6/6**. Build/backend/E2E chung chưa chạy lại trong lượt gộp tài liệu. Nghiệm thu AI/My Learning/Community, migration/realtime cutover và nguồn tài nguyên chưa hỗ trợ vẫn **NOT RUN**.

## Hợp đồng và kịch bản nghiệm thu

Hợp đồng publication/allocation, learning theo scope, tiến độ, dashboard và cảnh báo nằm trong [API roadmap-service](studymap-docs/roadmap-service/API.md#giao-học-tiến-độ-dashboard-và-cảnh-báo-lớp). Tài liệu mô tả code working tree, không thay trạng thái kiểm chứng ở đây.

Luồng cần kiểm chứng qua ứng dụng chung: giáo viên tạo/xuất bản roadmap và duyệt nội dung; tạo hai lớp/nhóm, học sinh tham gia; giao học với lịch riêng; đọc tài liệu/xem video/làm và nộp bài; reload và kiểm tra lưu dữ liệu; đổi nhóm/rời-vào/gỡ quyền; đổi hạn/phiên bản một lớp; đối chiếu lớp còn lại, dashboard/CSV và thông báo. Kiểm tra teacher khác và học sinh ngoài lớp không đọc/sửa dữ liệu bằng thay ID. Không dùng seed trực tiếp DB thay các bước nghiệp vụ này.

## Chạy lại trên cấu trúc chung

Frontend, tại `studymap-web`:

```powershell
npm.cmd test -- --run --maxWorkers=2 --minWorkers=1 src/features/classes src/features/roadmap/AssignedRoadmapFlow.test.tsx src/pages/classes src/pages/flashcard src/components/Notification
npm.cmd run build
npm.cmd run type-check
```

Backend, tại `studymap-roadmap`, với JDK 21 và `C1_TEST_MONGO_URI` đã trỏ tới MongoDB kiểm thử được xác định; integration tests chỉ tạo/drop database có tiền tố và UUID, không ghi database ứng dụng:

```powershell
.\mvnw.cmd '-Dtest=ClassAllocationApiIntegrationTest,StudyProgressApiIntegrationTest,ClassDashboardApiIntegrationTest,LearningAlertApiIntegrationTest,FlashcardServiceTest' test
```

Test bị skip không tính PASS; thiếu môi trường thì ghi NOT RUN. Không thêm stack/realm/seed riêng hoặc dừng Redis nhóm đang dùng để thử lỗi. Notification tests chạy Maven wrapper trong `studymap-notification` với `LearningAlertConsumerTest,ClassAnnouncementConsumerTest`.

Luồng thủ công: tạo/xuất bản/duyệt nội dung qua app, giao hai lớp với lịch riêng; học sinh mở roadmap từ tab Roadmap để đọc/video/quiz/assignment, vào tab Flashcard để học bộ thẻ của từng lớp. Reload, đổi phiên bản/hạn/nhóm, rời lớp và đối chiếu kết quả/dashboard/CSV/thông báo. Kết quả chưa kiểm chứng qua tài khoản thật ghi NOT RUN.

## Các lượt xác minh và giới hạn

### Flashcard chuyển về tab hiện hữu và dọn file — 29/10/2026

API danh sách Flashcard hiện hữu bổ sung các bộ thẻ snapshot được giao, với className/scope, deadline và progress riêng. Start dùng scope allocation; màn FlashcardStudyPage cũ đọc/rate/complete qua API session chung, giữ heartbeat theo scope. Không còn giao diện học flashcard trong roadmap; roadmap vẫn nhận tiến độ từ kết quả phiên đó. Không thêm stack/realm/seed riêng.

- Backend Maven package: **PASS 32/32**, không skip (FlashcardServiceTest 2, ClassAllocationApiIntegrationTest 14, StudyPlanServiceTest 2, PublishedVersionServiceTest 3, StudyProgressApiIntegrationTest 11). Có ca hai lớp, nhóm/start date, common session APIs, chưa đánh giá đủ thẻ, hoàn thành độc lập và thu hồi quyền. Database test UUID được tạo/drop riêng trên Mongo hiện hữu, không ghi database ứng dụng.
- Frontend: **PASS 68/68** với `--maxWorkers=2 --minWorkers=1`, gồm 3 test tab/màn học flashcard và 1 test không nhúng flashcard trong node. Lượt song song đầu **67/68**, timeout 1 test nhóm không sửa trong lượt này; chạy lại toàn bộ suite có giới hạn worker đạt đủ, không bỏ/sửa test để làm xanh.
- Frontend build **PASS**; ESLint vùng sửa **PASS**, chỉ còn cảnh báo useMemo/topicGraph có sẵn. Type-check toàn app vẫn **FAIL 82 diagnostics**, không có diagnostics tại các file Flashcard và các file tích hợp vừa sửa. E2E tài khoản thật **NOT RUN**, task 5.1 vẫn mở.
- Đã xóa 12 file dư: 7 báo cáo ACCEPTANCE_C1–C6/C3_GUARD, hướng dẫn HUONG_DAN_TEST_C2_C5 và 4 bản CLASS_ALLOCATIONS/CLASS_DASHBOARD/CLASS_LEARNING_ALERTS/CLASS_STUDY_PROGRESS trong studymap-roadmap/docs. Nội dung cần thiết đã gộp ở đây và studymap-docs/roadmap-service/API.md; đã rà không còn tham chiếu tới file bị xóa. Các module và test còn được ứng dụng dùng được giữ nguyên.

Sửa luồng giao roadmap theo xác nhận 29/10/2026: tab Roadmap/Shared With Me hiển thị lần giao theo lớp, mở `/roadmap/{id}?classId=...&allocationId=...` bằng ViewRoadmapPage/RoadmapViewer/ContentView hiện hữu. Trang lớp bỏ reader/danh sách bài làm riêng, giữ quản lý và link mở roadmap. Backend lấy danh sách theo membership/nhóm; trang roadmap tải snapshot được giao và không fallback về Draft khi sai quyền/start date/scope. Nội dung học và tiến độ tiếp tục dùng allocation/version.

| Kiểm tra lượt sửa luồng roadmap | Kết quả |
| --- | --- |
| Maven package với PublishedVersionServiceTest, StudyPlanServiceTest, ClassAllocationApiIntegrationTest, StudyProgressApiIntegrationTest | PASS 28/28, không skip; API dùng database test UUID trên Mongo hiện hữu, không ghi DB ứng dụng |
| Vitest classes/pages/classes/notification và AssignedRoadmapFlow | PASS 64/64 |
| Chạy lại StudyPanel + AssignedRoadmapFlow sau chỉnh cập nhật tiến độ | PASS 11/11 |
| Frontend build bản cuối | PASS; cảnh báo chunk lớn/ảnh Keycloak đã có |
| ESLint vùng sửa | PASS, 0 lỗi; 1 cảnh báo useMemo/topicGraph có sẵn trong ViewRoadmapPage |
| TypeScript toàn app | FAIL 82 diagnostics; không có diagnostics ở các file Assigned* mới hoặc các file tích hợp lớp/trang roadmap vừa sửa; không chứng nhận type-check sạch |
| Runtime Compose chung và Vite | roadmap-service healthy; frontend/module trang roadmap HTTP 200; API assigned-roadmaps chưa đăng nhập HTTP 401 |
| E2E tài khoản thật qua tab Roadmap → học → báo cáo | NOT RUN; không đóng task nghiệm thu chung 5.1 |

Các công cụ ghi chú/glossary/comment của nguồn mutable chưa có hợp đồng snapshot scope; giữ ở luồng roadmap ngoài lớp, không tự cấp quyền Draft hoặc đổi dữ liệu cá nhân sang lớp. Không thêm realm/stack/seed riêng; không commit/push/archive.

Sửa lỗi xuất bản snapshot ngày 29/10/2026: quiz/flashcard tạo từ màn learning chung có thể chưa gắn node. API publication cho phép trường hợp này và giữ scope nguồn; node đã chỉ định vẫn phải hợp lệ. Kế hoạch lớp cho phép chủ lớp gắn nội dung chưa có node vào node thật, không sửa nguồn. `PublishedVersionServiceTest,StudyPlanServiceTest`: PASS 5/5 trong bước build image roadmap chung; Vitest `StudyPanel.test.tsx,ClassAllocations.test.tsx`: PASS 13/13; ESLint hai file StudyPanel PASS. Không gọi POST trên roadmap dữ liệu người dùng để tạo snapshot thay người dùng; kiểm chứng thao tác thực tế sau bản vá còn NOT RUN. Các task nghiệm thu tổng thể vẫn mở.

Chỉ ghi PASS khi kiểm tra thực sự chạy và đạt. FAIL ghi rõ lỗi mới/baseline khi có bằng chứng; chưa chạy hoặc thiếu môi trường ghi NOT RUN. Unit/component/API tests không thay E2E. Không seed/migrate DB dữ liệu thật, không tự commit/push/merge/deploy/archive.

## Đồng bộ code và xử lý conflict — 29/10/2026

Theo yêu cầu pull, sửa conflict và push nhánh `vutran`: ghép `develop` của repo tổng và `main` của các repo con. Giữ current Published và giao roadmap mới của upstream; dữ liệu version-bound cũ dùng `/legacy-allocations` và link có `legacyAllocation=true` để tránh trùng API hoặc can thiệp luồng Published mới. Các mô tả snapshot ở trên là kết quả kiểm tra luồng cũ, không chứng nhận current Published hoàn tất toàn bộ C2–C5. Reviewer nghiệp vụ chính: B, các phần hợp đồng A/B cùng review.

- Backend: lượt `mvn -B -ntp package` chạy 208 test, 202 PASS, 5 SKIP opt-in, 1 lỗi context do host Mongo trong Docker. Sau sửa host kiểm thử và tìm fixture đã archive, chạy lại `mvn -B -ntp -Dtest=RoadmapServiceApplicationTests,A1LiveAllocationVersionIntegrationTest,RoadmapLegacyDataMigrationRehearsalTest,AssignmentSubmissionRoundIndexMigrationTest,RoadmapActivityCreationTransactionTest package`: PASS 6/6, không skip; đóng gói/image PASS. Tổng 208 test đã PASS qua hai lượt. Mọi test Mongo dùng database UUID riêng; rehearsal không chạy trên DB ứng dụng.
- Frontend: `NODE_OPTIONS=--no-experimental-webstorage npm test -- --run --maxWorkers=1 --minWorkers=1`: PASS 123/123; tùy chọn này khắc phục localStorage của Node 26. Sau các sửa cuối, AssignedRoadmapFlow/ContentView.history PASS thêm 10/10. `npm run build`: PASS. `npm run lint` qua hook commit: PASS, 0 lỗi/14 cảnh báo.
- `tsc --noEmit -p tsconfig.app.json`: FAIL 90 diagnostics. 82 ở các file giống hệt `origin/main`; 8 diagnostics còn lại nằm trên các dòng đã có trong upstream ở Notification, QuestionEditor, ContentView, ClassDetailPage, Dashboard và quiz.service. Đã bỏ field assignment khai báo trùng và kiểm tra response Published rỗng; không chứng nhận type-check sạch.
- Không chạy lại build/test admin, profile, AI và notification trong lượt đồng bộ này. E2E trình duyệt sau merge: NOT RUN. Không khởi động bản backend mới lên DB ứng dụng. Cấu hình `.env`/Compose cục bộ ở profile và AI được sao lưu, khôi phục nguyên byte và giữ ngoài commit mới.
- Đã push các repo sở hữu thay đổi lên `vutran` trước khi cập nhật gitlink repo tổng. Không force-push; không archive thêm change hoặc chạy seed/migration dữ liệu thật. Các nghiệm thu nghiệp vụ chưa hoàn tất vẫn mở.
