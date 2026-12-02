# Kiểm F1–F5: consumer ngoài AI còn đọc dữ liệu cũ — 28/11/2026

Người kiểm: Claude theo yêu cầu của B. Chỉ khảo sát và test mock; không sửa code dự án, không gọi stack, DB hay provider. A và C chưa review. Mã: `roadmap-service` `66591d8` cùng thay đổi chưa commit trong working tree.

## Cách kiểm

Chép lại `pom.xml` và `src/` của `roadmap-service` sang thư mục tạm ngoài repo, thêm hai lớp thăm dò rồi chạy `./mvnw -o -q -B -Dtest='PublishedCollectionLeakProbeTest,OutsideAiConsumersProbeTest' test`.

| Lớp test (không commit vào service) | Số ca | Kết quả |
| --- | --- | --- |
| [PublishedCollectionLeakProbeTest](evidence/PublishedCollectionLeakProbeTest.java.txt) | 6 | PASS |
| [OutsideAiConsumersProbeTest](evidence/OutsideAiConsumersProbeTest.java.txt) | 6 | PASS |

Ca PASS nghĩa là **hành vi mô tả đã được tái hiện**, không phải hành vi đúng.

Giới hạn: `MongoTemplate` là mock, chỉ so khớp điều kiện bằng của query (không mô phỏng sort, index); converter Spring Data thật được dùng cho F5. Aspect quyền chạy thật; chuỗi `SecurityConfig` và gateway **không** chạy. Frontend chỉ đọc code. Nhãn **TEST** / **ĐỌC** / **SUY** (suy ra, chưa kiểm).

## Kết luận

| # | Nghi vấn | Kết luận |
| --- | --- | --- |
| F5 | Snapshot knowledge check bị trả cho người xem | **Xác nhận**, rộng hơn nghi vấn |
| F1 | Bình luận node mới bị từ chối | **Xác nhận** |
| F2 | Quiz trên node mới bị từ chối | **Xác nhận một phần** |
| F3 | Tiến độ node mới bị `NODE_NOT_EXISTED` | **Bác bỏ cho luồng giao diện**; có lỗi khác về hiển thị |
| F4 | Preview/tiến độ danh mục theo bản cũ | **Xác nhận** |

## F5 — hai model dùng chung collection `RoadmapPublishedVersion`

`RoadmapPublishedSource` (snapshot chỉ owner đọc, D09) và `RoadmapPublishedVersion` (version của A) cùng collection. Các reader của A chỉ lọc `roadmapId` (hoặc `_id` + `roadmapId`), không phân biệt loại document.

| Điều xác nhận | Điều kiện | Bằng chứng |
| --- | --- | --- |
| Snapshot đọc được thành `RoadmapPublishedVersion` (`versionNumber` = 0), đủ nội dung node | — | TEST |
| `GET /api/roadmap/{id}/published` trả snapshot cho người `VIEW` và người **chưa đăng nhập** (roadmap `PUBLIC`) | roadmap chưa có `RoadmapPublishedCurrent` | TEST (aspect); anonymous qua được vì cả service và gateway `permitAll` đường này: ĐỌC |
| `GET .../versions/latest` và `.../versions/{id}` trả snapshot cho người `VIEW`, **kể cả khi roadmap đã Publish thật** | có snapshot; `latest` cần không có version A nào đứng trước theo `versionNumber` | TEST; thứ tự sort: SUY. `PUBLIC` với người đăng nhập bất kỳ: ĐỌC |
| Người ngoài roadmap `GROUP` vẫn bị 403 | — | TEST |
| `RoadmapLegacyDataMigration.apply` sẽ nâng snapshot thành Published hiện hành | chạy migration tay (không có caller tự động) | TEST |
| Chiều ngược: reader snapshot của owner đọc cả version của A (`ownerId` null) | — | TEST (decode) |
| Cùng fallback ảnh hưởng `getPublicRoadmapById`, màn học theo lớp, My Learning, `ResourceStudyService`, seed Draft, nhân bản nguồn Published | chưa có `RoadmapPublishedCurrent` | ĐỌC/SUY |

**Mức lộ thực tế hiện nay (ĐỌC):** snapshot chép từ `RoadMap`, mà `GET /api/roadmap/{id}` vốn đã trả `RoadMap.nodes` (có `content`) cho người đăng nhập có quyền xem. Vì vậy với người đã đăng nhập, phần lớn nội dung này đang lộ sẵn qua đường khác; phần **mới** là người chưa đăng nhập đọc được roadmap `PUBLIC` chưa từng Publish, và nội dung chưa Publish được trình bày như Published. Điều kiện tạo snapshot: owner giáo viên bấm xuất bản nguồn trên màn Learning materials với node có trong `RoadMap` (roadmap tạo bằng AI, nhân bản hoặc dữ liệu cũ). Chưa kiểm DB thật có bao nhiêu roadmap rơi vào trường hợp này.

**Hệ quả quan trọng:** task 2.3 của change này (snapshot chụp từ **Draft**) sẽ biến lỗi trên thành **lộ Draft** cho người xem và khách. Phải sửa F5 **trước** task 2.3.

**Đề xuất xử lý** (một change nhỏ, B làm, A review, C xem quyền):

1. Ngay, không migration: mọi reader của A thêm điều kiện `versionNumber` tồn tại (`getCurrent`, `getCurrentSummaries`, `getLatest`, `getVersion`, kiểm tra tồn tại trong `getLegacyClassFlashcards`, `ResourceStudyService`, `RoadmapLegacyDataMigration`); reader snapshot thêm điều kiện `ownerId` tồn tại. Cần kiểm trên dữ liệu thử rằng version cũ của A đều có `versionNumber`.
2. Sau đó: chuyển snapshot sang collection riêng, kèm chuyển document hiện có (cần phép riêng vì ghi dữ liệu).
3. Test hồi quy lấy từ lớp thăm dò, đảo kỳ vọng; thêm kiểm trên Mongo thử vì mock không chứng minh query thật.

Phụ: entity A khai báo unique index `requestKey`; `auto-index-creation` không bật và `MongoIndexInitializer` không tạo (ĐỌC). Nếu môi trường nào đã tạo tay index này, snapshot thứ hai sẽ lỗi trùng khóa (SUY).

## F1 — bình luận node

- `createNodeComment` và `getNodeComments` trả `NODE_NOT_EXISTED` cho node không có trong `RoadMap`, kể cả với owner (TEST). UI `ContentView` → `NodeCommentSection` dùng hai API này (ĐỌC), nên node thêm trong editor không bình luận và không xem bình luận được (SUY trên UI).
- Quan sát thêm (ĐỌC, ngoài phạm vi F1): `getAccessibleRoadmap` không cho người xem chỉ nhờ `PUBLIC`.
- **Đề xuất:** kiểm node theo nguồn của người gọi (Published cho người xem; Draft hoặc Published cho owner/`EDIT`), dùng chung thành phần chọn nguồn của change này. Không cho người xem dò node chỉ có trong Draft.

## F2 — quiz gắn node

| Đường | Kết quả | Bằng chứng |
| --- | --- | --- |
| Tạo quiz node cho lớp (`ClassActivityPlacementPanel` → `.../activities/create`) | **Lỗi** `QUIZ_NODE_NOT_FOUND` dù node có trong Published: dịch vụ đã kiểm Published rồi `createQuiz` kiểm lại bằng `RoadMap` | TEST; UI: ĐỌC |
| `POST /quizzes`, `PUT /quizzes/{id}` (mọi sửa đổi trên quiz đang gắn node đó) | Lỗi tương tự | TEST; không thấy màn đang route nào gọi: ĐỌC |
| Learner đọc quiz kèm `roadmapId` | **Không ảnh hưởng** (dùng Published) | TEST |
| Learner đọc quiz không kèm `roadmapId`; `/quizzes/available` kèm `nodeId` | Lỗi / từ chối; UI hiện không gọi theo cách này | TEST cho đường đầu; còn lại ĐỌC |
| Tạo quiz node từ editor (`createAndAttachDraftActivity`) | **Không ảnh hưởng** (tạo quiz chưa gắn node, kiểm node trong Draft) | ĐỌC |
| Giáo viên liệt kê quiz theo `nodeId`; lưu nội dung quiz | Không kiểm node trong `RoadMap` | ĐỌC |

**Đề xuất:** đường lớp học dùng kết quả kiểm Published đã có; `createQuiz`/`updateQuiz` kiểm node trong Draft ∪ Published, và `updateQuiz` chỉ kiểm khi `roadmapId`/`nodeId` đổi. C review đường lớp học.

## F3 — tiến độ tự học

| Điều kiểm | Kết quả | Bằng chứng |
| --- | --- | --- |
| Lần xem đầu chỉ tạo tracking cho node trong `RoadMap` | Xác nhận | TEST |
| `PATCH /api/roadmap/node/status/{id}` từ chối node mới | Đúng, nhưng frontend **không gọi** đường này | TEST; ĐỌC |
| Đường UI dùng, `PATCH /api/roadmap-tracking-progress/{id}` | **Ghi được** node mới (tạo bản ghi, không kiểm node) | TEST |
| Hiển thị lại trạng thái đã lưu | `getRoadmapById` chỉ ghép trạng thái vào node của `RoadMap`; màn xem tự học lấy trạng thái từ node trả về, không gọi API tracking. Node thêm sau sẽ hiện lại `PENDING` sau khi tải lại | ĐỌC, chưa chạy |
| Owner/`EDIT` tự học | `loadRoadmapView` thay `nodes` bằng node Draft vốn không có `trackingStatus`, nên mọi trạng thái đã lưu có thể hiện `PENDING` | ĐỌC, chưa chạy |
| Tiến độ theo lớp | Gọi API tracking theo allocation, không thấy ảnh hưởng | ĐỌC |

**Đề xuất:** màn xem tự học ghép trạng thái từ `GET /api/roadmap-tracking-progress/{id}` theo `nodeId` cho mọi vai (như đường lớp học); bỏ phụ thuộc vào ghép trong `getRoadmapById`. Cân nhắc kiểm node tồn tại khi ghi (hiện nhận cả `nodeId` bất kỳ). Cần một test frontend để xác nhận hai dòng "ĐỌC" trước khi sửa.

## F4 — danh mục roadmap

- Owner (`my-roadmap`) và owner/`EDIT` (`accessible`): preview và tổng số node tiến độ lấy từ `RoadMap`; với roadmap tạo thủ công là preview rỗng, `total` = 0 dù Published có node (TEST). Người xem dùng Published, đúng (TEST). `RoadmapItem` hiển thị số node từ `preview` (ĐỌC).
- `updatedAt` và `sort=updated` dựa vào `updated_date`/`realtimeMillis` của `RoadMap`, editor không cập nhật hai field này (ĐỌC). Giới hạn (1) ghi trong CONTRACTS mục Roadmap catalog nói writer realtime ghi `realtimeMillis`; điều đó không còn đúng với `DRAFT_CHECKPOINT`.
- `nodes` trả trong danh sách cũng lấy từ `RoadMap` (ĐỌC).
- **Đề xuất:** "bản làm việc" đọc `RoadmapDraft` (tải theo lô theo trang), chưa có Draft thì theo quy tắc seed; `updatedAt` lấy `RoadmapDraft.updatedAt`. Sắp xếp theo thời điểm Draft cần quyết định riêng (A review) vì đang sort ở collection `RoadMap`.

## Thứ tự đề nghị

1. **F5** (quyền; chặn task 2.3).
2. **F2** đường lớp học và **F1** (người dùng bị chặn thao tác).
3. **F3**, **F4** (hiển thị sai).
