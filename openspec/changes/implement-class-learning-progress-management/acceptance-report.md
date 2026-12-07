# Báo cáo nghiệm thu cuối — Class Learning Progress

**Ngày:** 2026-12-04  
**OpenSpec change:** `implement-class-learning-progress-management`  
**Kết luận:** **PARTIAL** — Mongo/API cô lập và đo batch query đã đạt; browser runtime/E2E và một số kiểm chứng chi tiết còn thiếu.

## A. Môi trường kiểm chứng cô lập

- Dùng hook integration test hiện có `C1_TEST_MONGO_URI` với image `mongo:7` (local MongoDB 7.0.48).
- Mỗi lượt dùng container `studymap-clp-acceptance-mongo-<unique suffix>`, port localhost được cấp động, URI riêng `clp_acceptance_test` và `--tmpfs /data/db`. `ClassApiIntegrationTest` ghi vào database `c1_test_api_<uuid>` do test tạo riêng.
- Đã xác minh URI trỏ đúng port thử nghiệm, khác port 27017 của development. Không mount volume, không dùng credential development và không kết nối MongoDB persistent.
- Container tạm được stop/remove trong `finally`; kiểm tra lại không còn container theo prefix trên.

## B. Kết quả integration và regression

| Lệnh | Kết quả |
| --- | --- |
| `.\mvnw.cmd -Dtest=ClassApiIntegrationTest,ClassServiceIntegrationTest,ClassRoadmapAllocationServiceTest test` (Mongo cô lập) | PASS — 38/38 |
| `.\mvnw.cmd -Dtest=ClassLearningProgressServiceTest test` | PASS — 7/7 |
| `npm.cmd test -- --run src/features/classes/StudentLearningPlan.test.tsx src/features/classes/ClassLearningProgress.test.tsx` | PASS — 10/10 |
| `npm.cmd run type-check` | PASS |
| `npm.cmd run lint` | PASS — 0 lỗi, 15 warning ở các file roadmap khác, ngoài phạm vi thay đổi lần này |
| `npm.cmd run build` | PASS — còn warning ảnh Keycloak chưa resolve và chunk lớn |
| `docker compose -f docker-compose.yml -f docker-compose.dev.yml build roadmap-service` | PASS |
| `openspec validate implement-class-learning-progress-management --strict` | PASS |
| `git diff --check` tại repo gốc và hai submodule bị tác động | PASS |

Tổng cộng 45 test backend được chọn đều PASS; trong đó 15 test API/service dùng Mongo thật cô lập. Một lượt trước phát hiện hai assertion sai trong fixture cross-view: sai URL `/api/classes/dashboard/progress` và sai trạng thái/index sau khi lọc node trang trí. Đã sửa fixture và chạy lại bộ ba suite backend gộp thành công.

Lượt thăm dò riêng `ClassGroupApiIntegrationTest` chưa sạch (10 test: 4 failure, 3 error) do fixture API group trả thiếu response property và roster/profile mock trả null. Thay đổi wiring tạm dùng để thăm dò đã được revert; không còn sửa source Class Group. Các kiểm tra group-audience của CLP trong `ClassApiIntegrationTest` vẫn PASS trên Mongo thật. Surefire report cũ ngày 2026-12-02 của `StorageGrpcClientImplTest` có 2 Mockito error vì generated gRPC stub là final; suite đó không thuộc lệnh focused ở trên và không được chạy lại trong task CLP này.

## C. Độ nhất quán giữa các màn hình

Fixture API xác định có 5 `TOPIC_NODE`, 1 node trang trí, 2 học viên thuộc group audience, học viên A hoàn thành 3 node và học viên B có hoạt động dở dang nhưng chưa hoàn thành node nào.

- Teacher class/allocation aggregate: 3 cặp hoàn thành trên tổng 10.
- Học viên A: 3/5 node (60%) ở Student View và Student Learning Detail.
- Node View/Matrix: chỉ có 5 learning node; học viên A có 3 completed cell; học viên B là 0% nhưng `IN_PROGRESS`.
- Learner allocation progress endpoint trả 5 progress node; node trang trí bị loại.
- Class Dashboard và learner dashboard thể hiện lần lượt 3/10 cặp của lớp và 3/5 của học viên A.
- Read-only assertion xác nhận GET không đổi số `NodeProgressTracking`. Unit test cũng xác nhận allocation progress service không gọi `save/upsert` cho tracking.

Đây là bằng chứng API/component test, không phải xác nhận browser E2E.

## D. Bảo mật, audience và isolation

PASS trên fixture API cô lập: teacher owner được phép; teacher ngoài lớp bị từ chối; student gọi teacher-only route bị từ chối; sai class/allocation bị từ chối; group audience gồm đúng thành viên và loại người ngoài group; dữ liệu được giới hạn theo allocation hiện hành. Evidence cũ sai version bị loại. Unit test bổ sung kiểm tra cách ly allocation và resource revision khi chọn Last Learning Activity.

Giới hạn: assertion read-only trên Mongo thật chỉ so sánh số `NodeProgressTracking`; lần này không snapshot riêng toàn bộ collection `ResourceStudyState`, `QuizAttempt`, `AssignmentSubmission` và `FlashcardStudySession`. Source GET hiện tại là read path, nhưng chưa có kiểm tra mutation riêng cho từng collection trong fixture acceptance này.

## E. Runtime/E2E

| Kịch bản | Kết quả | Lý do / bằng chứng |
| --- | --- | --- |
| A — Teacher Learning Progress trên browser | NOT RUN | Dev stack hiện dùng Mongo persistent; chưa có full runtime/auth fixture cô lập. API/component test đã chạy. |
| B — Student-to-teacher refresh sau evidence mới | NOT RUN | Cần test user và application runtime riêng an toàn; môi trường hiện tại không có. |
| C — Effective Learning Plan trên browser | NOT RUN | Published/class-only và progress API có focused test; không có browser runtime cô lập. |
| D — Personal/allocation scope trên browser | NOT RUN | Allocation/version isolation có API/unit evidence; không chạy browser runtime. |
| E — Gửi Announcement | NOT RUN | Có handoff vào luồng Announcement class/group hiện hành nhưng không có notification runtime/test recipient cô lập; không gửi thông báo nào. |
| F — Authorization trên browser | NOT RUN | Negative authorization đã PASS ở API integration, chưa xác minh qua browser E2E. |

## F. Batch performance

Đo trên MongoDB 7.0.48 tạm thời qua MockMvc API path. Command listener đếm lệnh Mongo `find` thật. Thời gian gồm xử lý response/serialization; đây là số đo fixture local, không phải SLA.

| Học viên × node | Cặp / cell trả về | Mongo `find` | Thời gian | Payload |
| --- | ---: | ---: | ---: | ---: |
| 30 × 20 | 600 | 6 | 178 ms | 61,263 bytes |
| 50 × 50 | 2,500 | 6 | 156 ms | 235,589 bytes |
| 100 × 100 | 10,000 | 6 | 342 ms | 910,659 bytes |

Số lệnh giữ nguyên ở cả ba quy mô. Không quan sát thấy vấn đề hiệu năng nên không bổ sung tối ưu hay thay đổi kiến trúc.

## G. Acceptance matrix đã sửa đúng CLP ID

| ID | Yêu cầu | Trạng thái | Bằng chứng thực tế | Giới hạn còn lại |
| --- | --- | --- | --- | --- |
| CLP-01 | Dedicated Learning Progress tab | PARTIAL | Component Class Detail và điều kiện owner navigation có trong source; production build PASS. | Chưa xác minh role visibility bằng browser E2E. |
| CLP-02 | Class và allocation progress | PASS | Mongo API fixture xác nhận 3/10 cặp lớp và allocation. | Không còn giới hạn với fixture đã kiểm tra. |
| CLP-03 | Student View và Node View | PASS | Component test và API fixture kiểm tra learner/node summaries. | Chưa chạy browser E2E. |
| CLP-04 | Student × Node Matrix | PARTIAL | Mongo fixture xác nhận 5 topic columns và trạng thái cell; component test kiểm tra matrix, sticky identity, drilldown. | Chưa có test keyboard navigation và persistence của filter/page. |
| CLP-05 | Student summary, gồm Last Learning Activity | PASS | Unit test kiểm tra nguồn timestamp/isolation; UI test kiểm tra `<time>`. | Chưa kiểm tra trên browser E2E. |
| CLP-06 | Full read-only Student Learning Plan | PARTIAL | Teacher allocation progress endpoint và read-only plan component được kiểm tra; aggregate/item DTO path hiện có. | Chưa tái kiểm tra đầy đủ pending grading, attempt/round/resubmission và unavailable evidence. |
| CLP-07 | Canonical node-based progress calculation | PASS | 5 topic + 1 decorative cho mẫu số 3/5; API class progress và visual summary ở class mode loại decoration nhưng giữ Published outline. | Không còn giới hạn ở allocation flow đã test. |
| CLP-08 | Tách Learning Status và Deadline Status | PARTIAL | Fixture kiểm tra 0% nhưng `IN_PROGRESS` và trạng thái overdue; code giữ hai trường độc lập. | Chưa chạy lại đủ trạng thái deadline; D14 vẫn OPEN, lịch sử chưa rõ phải là `UNKNOWN`. |
| CLP-09 | Effective Required/Optional | PARTIAL | Đường effective item/config hiện có được tái sử dụng. | Chưa kiểm tra đủ các tổ hợp override/optional trong fixture integration cuối. |
| CLP-10 | Published và Class-only learning items | PARTIAL | Allocation service dùng Published inventory và active class placements; có focused test đọc inventory hiện hành. | Chưa chạy đủ ma trận evidence/browser cho mọi nguồn item. |
| CLP-11 | Allocation isolation | PASS | Mongo fixture loại sai class/allocation và stale version; unit test cô lập allocation/resource revision. | Chưa tạo riêng tất cả loại evidence trong fixture Mongo. |
| CLP-12 | Search và filters | PASS | Component test kiểm tra search/status/overdue/pagination; service unit test xác nhận page-local cells không đổi whole-audience aggregate. | Chưa benchmark riêng khi có filter. |
| CLP-13 | Existing Announcement integration | PARTIAL | Teacher action mở luồng Announcements class/group; component test kiểm tra link handoff. | Chưa kiểm tra chọn recipient và gửi thủ công trong notification runtime an toàn; không gửi thông báo. |
| CLP-14 | Hoãn Published lifecycle | PASS | Lần nghiệm thu này không sửa Publish/version lifecycle; OpenSpec strict validation PASS. | Migration/cutover vẫn nằm ngoài phạm vi đã hoãn. |
| CLP-15 | Batch progress architecture | PASS | Mongo query count và ba quy mô đo ở mục F; không thấy query tăng theo số học viên. | Đây là fixture local, không phải SLA production. |

## H. Đối soát OpenSpec

Checkbox hoàn tất: **1.1, 1.2, 3.1, 3.2, 3.3**.  
Checkbox còn lại: **1.3, 1.4, 2.1, 2.2, 2.3** vì chưa đủ evidence chi tiết cho role visibility, learner evidence, deadline states, matrix interactions và Announcement handoff.

Strict validation: **PASS**. Change chưa được archive.

## I. Kết luận cuối

**PARTIAL.** Isolated Mongo integration, cross-view fixture, frontend focused checks, build và đo batch thực tế đều PASS. Nghiệm thu đầy đủ còn thiếu kiểm thử evidence chi tiết của Student Learning Detail, toàn bộ deadline-state matrix, keyboard/paging interaction của matrix, thao tác gửi Announcement thủ công và browser runtime/E2E an toàn.

Không commit, push, archive, ghi dữ liệu vào persistent database, xóa volume hoặc cleanup ngoài phạm vi.
