# Báo cáo kiểm chứng

Phạm vi: Owner A/A4; `memap-frontend`, `roadmap-service`, `storage-service`. Không chạy trên production và không thay đổi dữ liệu thật.

## PASS

- Frontend: `npm test -- --run src/pages/QuizQuestionsPage.test.tsx src/features/learning/utils/quiz-edit-session.test.ts src/features/learning/components/QuestionEditor.test.tsx src/pages/ContentLibraryPage.test.tsx src/service/storage.service.test.ts` — 5 test files, 18 tests passed. Bao gồm mở Quiz từ Library, không gọi Save khi no-op, Save option `imageUrl`, Save as New cho Quiz đã dùng và điều hướng Quiz mới, Cancel dialog vẫn giữ working image, baseline chuẩn hóa, IDs tạm, đổi thứ tự đáp án và Storage `attemptId` route.
- Frontend: `npm run build` — PASS. Build có cảnh báo asset `/img/keycloak-logo-text.png` được giữ để phân giải lúc runtime và các chunk lớn hơn 500 kB; không phát sinh lỗi build.
- Roadmap-service: `./mvnw -q '-Dtest=QuestionServiceImplSaveQuizContentTest,RoadmapGrpcFileAccessTest,RoadmapAssetMutationGuardTest' test` — 3 test classes, 13 tests passed. Bao gồm save metadata/questions/option illustration, transaction annotation, usage guard và quyền attempt file hiện tại/lịch sử.
- Roadmap-service: isolated Mongo replica set rollback integration — PASS, 1 test. Khởi chạy Mongo 7 replica set trong container tạm riêng ở `127.0.0.1:27018`, chạy `QuestionServiceQuizContentTransactionTest`, sau đó xóa container. Test cố ý làm question repository ghi một phần rồi ném lỗi và xác nhận cả Quiz metadata lẫn Question/options/illustration đều quay về dữ liệu ban đầu. Không dùng Mongo StudyMap tại `27017`.
- Storage-service: `./mvnw -q '-Dtest=FileServiceImplRoadmapUploadTest,RoadmapStorageServicePlanLimitTest,FileControllerPermissionTest,RoadmapGrpcClientImplTest' test` — 4 test classes, 27 tests passed; `RoadmapStorageServicePlanLimitTest` chạy thêm với case tổng dung lượng upload không roadmap — thêm 1 test passed. Bao gồm reserve/commit/rollback upload không roadmap, hạn mức, attempt authorization, deny owner khác và chặn xóa file đang được dùng.
- Roadmap-service: `./mvnw -q -DskipTests compile` — PASS.
- Storage-service: `./mvnw -q -DskipTests clean compile` — PASS.

## FAIL / NOT RUN

- `npm run type-check:app` — FAIL do lỗi baseline ngoài phạm vi Quiz editor, gồm các module assignment, dashboard, generation DTO/store và test fixtures. Lệnh lọc file đã sửa không tìm thấy lỗi TypeScript tương ứng; toàn bộ type-check của app vẫn không xanh.
- E2E Content Library → editor → Save/Cancel/no-op/Save as New kết hợp upload ảnh option và quota — NOT RUN. Frontend/API stack cục bộ đang chạy nhưng roadmap/storage nối vào Mongo `memap-mongo` dùng chung, không phải test database cô lập; không có thông tin xác nhận stack/browser đó chỉ chứa fixture. Không ghi dữ liệu vào stack này để tránh tác động dữ liệu người dùng. Các luồng đã được kiểm chứng bằng unit/component tests và Mongo rollback integration độc lập, nhưng chưa thay thế được E2E liên dịch vụ.
- Kiểm tra trực quan tương tác hover/focus ở nhiều viewport trên app chạy thật — NOT RUN; đã rà soát UI theo `DESIGN.md`/semantic tokens và kiểm tra interaction qua component tests/build.
- Testcontainers auto-discovery trên Windows — NOT RUN: Testcontainers không nhận diện Docker endpoint Windows dù Docker CLI truy cập Docker Desktop được. Đã chạy cùng test qua một Mongo replica set tạm được quản lý bằng Docker CLI; kiểm chứng rollback đã PASS như ghi ở trên.

Mockito/JVM có cảnh báo dynamic agent khi chạy unit tests; các lệnh test vẫn trả exit code 0.
