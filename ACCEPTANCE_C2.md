# C2 — Nhóm học và thông báo lớp/nhóm (triển khai độc lập)

Ngày: 22/10/2026. Change: `implement-c2-class-allocation`, schema `spec-driven`.

## Phạm vi đã làm

Task 1.1–1.2: API/UI tạo, đổi tên, chọn/thêm/bớt thành viên và xóa nhóm trong lớp C1. Lưu MongoDB; quyền JWT và chủ lớp được kiểm tra ở backend. Giáo viên chỉ quản lý nhóm của lớp mình; học sinh chỉ thấy nhóm đang tham gia. ID nhóm của lớp khác không thể dùng để sửa/xóa qua lớp hiện tại.

Học sinh rời lớp hoặc bị gỡ sẽ mất quyền đọc nhóm. Tham gia lại lớp không tự khôi phục nhóm cũ; giáo viên phải thêm lại. Một định danh lần tham gia lớp nội bộ ngăn khôi phục nhầm kể cả khi timestamp trùng nhau. Dữ liệu C1 cũ không có định danh này vẫn đọc được; không yêu cầu chuyển dữ liệu thủ công.

Đã triển khai thêm phần độc lập của task 4.1–4.2: API/UI đăng và đọc thông báo cả lớp/từng nhóm, giữ nội dung khi transport lỗi, retry do giáo viên chủ động và consumer chống trùng bằng định danh sự kiện. Nội dung chi tiết chỉ được trả qua API lớp; notification lưu nội dung chung và mở trang lớp để kiểm tra quyền lại. Chi tiết tại `roadmap-service/docs/CLASS_ANNOUNCEMENTS.md`.

Đã kiểm chứng thêm transport bằng Redis/MongoDB và HTTP SSE thật, bắt đầu từ payload Redis Stream của hợp đồng thông báo. UI chuông có test cho điều hướng lớp, chống trùng, SSE đến khi hộp thư đang tải và đổi tài khoản. Đã sửa lỗi phản hồi hộp thư cũ ghi đè thông báo mới hoặc hiển thị sau khi đổi tài khoản. Chưa kiểm chứng chuỗi đăng thông báo ở class API → publisher → browser/Keycloak/gateway xuyên suốt.

Chưa triển khai allocation, phiên bản, deadline, bài làm theo allocation/version, thông báo đổi phiên bản/deadline và đường dẫn allocation. Task 4.1–4.2 giữ mở vì chưa đủ toàn bộ hành vi; không đánh dấu hoàn thành nghiệm thu toàn bộ C2 hoặc mục “Chia nhóm & Deadline chi tiết” trong checklist gốc.

## Kết quả thực tế

| Kiểm tra | Kết quả |
| --- | --- |
| `ClassGroupApiIntegrationTest`, Spring MVC + Security + MongoDB thật, gồm dữ liệu C1 cũ và timestamp trùng giữa hai lần vào lớp | 10/10 PASS, không skip |
| Hồi quy C1: controller, service MongoDB và API tích hợp | 18/18 PASS, không skip |
| `ClassAnnouncementApiIntegrationTest`: quyền API, lưu/tải, đúng nhóm, rời/vào lại, idempotency, lỗi transport/retry và đổi ID; publisher mock, MongoDB thật | 6/6 PASS, không skip; tổng suite roadmap-service 34/34 PASS |
| `ClassAnnouncementConsumerTest`: biên dịch notification-service, gọi consumer thật với Redis/repository mock, kiểm tra nội dung chung và chống trùng khi retry khác record ID | 1/1 PASS |
| `ClassAnnouncementLiveTransportTest`: Redis Stream → consumer → MongoDB → Pub/Sub → HTTP SSE thật, đúng người nhận, chống trùng, hộp thư qua HTTP và quyền đọc | 2/2 PASS, không skip; cùng test consumer tổng 3/3 PASS |
| `ClassGroups.test.tsx`: tạo/sửa/xóa, xác nhận, quyền UI, lỗi/retry, roster thay đổi, request cũ và chống gửi lặp | 12/12 PASS |
| `Classes.test.tsx`, hồi quy các màn C1 sau khi ghép nhóm | 12/12 PASS |
| `ClassAnnouncements.test.tsx`: đăng theo nhóm, student chỉ đọc, retry delivery, giữ draft/request identity khi lỗi, tải lại, tên trống/hủy | 6/6 PASS |
| `Notification.test.tsx`: chuông/hộp thư và SSE mở đúng lớp, bỏ sự kiện người khác, chống trùng, giữ sự kiện đến trước phản hồi REST, loại phản hồi cũ khi đổi tài khoản | 5/5 PASS |
| Hồi quy UI mới nhất: notification bell + lớp/nhóm/thông báo + status guard C3 | 39/39 PASS |
| ESLint `src/features/classes src/pages/classes` | PASS |
| ESLint `Notification.tsx` và `Notification.test.tsx` sau sửa luồng tải | PASS |
| `npm run build` | PASS |
| `node scripts/check-class-types.cjs` | PASS: 82 lỗi baseline ngoài classes, 82 lỗi hiện tại, không thêm lỗi |
| `openspec validate implement-c2-class-allocation --strict` | PASS |
| Trình duyệt thật → Keycloak → gateway → API | CHƯA CHẠY |
| Review Người B | CHƯA CÓ |
| Redis thật → consumer → MongoDB → Pub/Sub → SSE qua HTTP client | PASS trong 2 test live transport |
| Trình duyệt thật/Keycloak/gateway, đăng thông báo từ UI và điều hướng/đọc nội dung tại trang lớp | CHƯA CHẠY |

Kiểm thử API dùng JWT giả lập, không thay thế nghiệm thu đăng nhập Keycloak thật. Kiểm thử nhóm/thông báo API sử dụng MongoDB riêng và publisher mock. Bài live transport bổ sung dùng `studymap-c2-live-mongo` (`mongo:6.0`) và `studymap-c2-live-redis` (`redis:6.0`), không publish port ra host. Consumer, repository MongoDB, Redis Stream/Pub/Sub, SSE controller và HTTP server/client đều thật. SecurityFilterChain và filter production được dùng với JwtDecoder chỉ dành cho test, chấp nhận hai danh tính test ngẫu nhiên; không gọi Keycloak hay gateway. Test chỉ ghi/xóa database `c2_live_transport_<UUID>` và stream `c2_live_stream_<UUID>` của chính lượt chạy, xác nhận tên database trước khi publish, không FLUSHDB.

## Chạy lại

Từ root, với Docker đang chạy:

```powershell
docker run --rm -d --name studymap-c2-group-mongo mongo:6.0
docker run --rm --network container:studymap-c2-group-mongo --mount 'type=bind,source=D:\project tot nghiep\StudyMap\roadmap-service\src,target=/app/src,readonly' -e C1_TEST_MONGO_URI=mongodb://localhost:27017 studymap-c1-tests mvn -B -ntp '-Dtest=ClassControllerTest,ClassServiceIntegrationTest,ClassApiIntegrationTest,ClassGroupApiIntegrationTest,ClassAnnouncementApiIntegrationTest' test
docker stop studymap-c2-group-mongo
docker run --rm --mount 'type=bind,source=D:\project tot nghiep\StudyMap\notification-serice\src,target=/app/src,readonly' --mount 'type=bind,source=D:\project tot nghiep\StudyMap\notification-serice\pom.xml,target=/app/pom.xml,readonly' studymap-c1-tests mvn -B -ntp clean '-Dtest=ClassAnnouncementConsumerTest' test
```

Lệnh thực tế tái sử dụng image Java 21/Maven `studymap-c1-tests` có sẵn, mount **source hiện tại** ở chế độ read-only; Maven biên dịch lại source/test trong container. Không chạy bytecode C1 cũ làm bằng chứng cho nhóm mới. Nếu chưa có image, build image theo `roadmap-service/docs/CLASS_GROUPS.md` rồi dùng tên image vừa build trong lệnh test. MongoDB test không publish port ra máy host.

Từ `memap-frontend`:

```powershell
npx.cmd vitest run src/pages/classes/Classes.test.tsx src/features/classes/ClassGroups.test.tsx src/features/classes/ClassAnnouncements.test.tsx src/components/Notification/Notification.test.tsx src/features/roadmap/components/right-panel/content/StatusDropdown.test.tsx
npx.cmd eslint src/features/classes src/pages/classes
npx.cmd eslint src/components/Notification/Notification.tsx src/components/Notification/Notification.test.tsx
npm.cmd run build
node scripts/check-class-types.cjs
```

Script TypeScript so sánh với baseline HEAD trước C1; toàn ứng dụng chưa đạt type-check sạch. Không chỉnh lockfile hoặc cấu hình để che diagnostics.

### Chạy lại transport thật

Từ root, dùng image Java 21/Maven đã có như phần trên:

```powershell
docker run --rm -d --name studymap-c2-live-mongo mongo:6.0
docker run --rm -d --name studymap-c2-live-redis --network container:studymap-c2-live-mongo redis:6.0
docker run --rm --network container:studymap-c2-live-mongo --mount 'type=bind,source=D:\project tot nghiep\StudyMap\notification-serice\src,target=/app/src,readonly' --mount 'type=bind,source=D:\project tot nghiep\StudyMap\notification-serice\pom.xml,target=/app/pom.xml,readonly' -e C2_LIVE_TRANSPORT_TEST=true -e C2_TEST_MONGO_URI=mongodb://localhost:27017 -e C2_TEST_REDIS_HOST=localhost -e C2_TEST_REDIS_PORT=6379 studymap-c1-tests mvn -B -ntp clean '-Dtest=ClassAnnouncementConsumerTest,ClassAnnouncementLiveTransportTest' test
docker stop studymap-c2-live-redis studymap-c2-live-mongo
```

Không có `C2_LIVE_TRANSPORT_TEST=true` thì suite live bị skip; không tính là bằng chứng PASS. Bài live đưa payload đúng hợp đồng vào Redis Stream, không gọi publisher/class API của roadmap-service. Kết quả không thay thế nghiệm thu UI/browser hoặc đầu vào A/B.

## Demo/nghiệm thu trình duyệt còn lại

Build/deploy lại roadmap-service local như hướng dẫn C1; chạy frontend bằng `npm.cmd run dev`. Chuẩn bị T1/T2 (TEACHER), S1/S2 (STUDENT), hai lớp A/B có S1 tham gia cả hai. API: `roadmap-service/docs/CLASS_GROUPS.md`.

1. T1 mở **Classes → lớp A → Study groups → Create group**. Nhập tên, chọn S1, lưu; tải lại và kiểm tra tên/thành viên còn nguyên. Tạo thêm nhóm rỗng.
2. **Edit** nhóm: đổi tên, bỏ S1, chọn S2. Lưu và tải lại. Học sinh S1 không thấy nhóm đó; S2 thấy nhóm, không có nút tạo/sửa/xóa.
3. T1 thử tên trống/toàn dấu cách: không lưu được. API thử thêm người ngoài lớp: 400; dữ liệu nhóm cũ giữ nguyên. Gửi ID nhóm lớp A qua đường dẫn lớp B: 404; nhóm A không đổi.
4. T2 hoặc học sinh ngoài lớp thay classId gọi GET nhóm: 403. T2 thử POST/PUT/DELETE vào lớp T1: 403. Student thử mutation: 403. Không token: 401.
5. T1 chọn **Delete** rồi **Cancel delete group**: nhóm còn nguyên. Xóa và xác nhận: nhóm biến mất sau reload, roster lớp không bị xóa.
6. Thêm S1 vào nhóm A, cho S1 rời lớp hoặc T1 gỡ S1. S1 mất quyền đọc nhóm A; nhóm/lớp B không đổi. Cho S1 tham gia lại lớp A: chưa trở lại nhóm cũ; T1 thêm lại thì mới thấy nhóm.
7. Kiểm tra viewport điện thoại, lỗi mạng và retry. Không thể gửi lặp khi đang lưu/xóa; lỗi lưu không làm mất nội dung đang sửa.

Lưu screenshot, kết quả API và phiên bản build khi chạy thật. Đã có bằng chứng browser cho các check trong report; review còn chờ, các check ngoài report chưa tính PASS.

## Demo thông báo còn cần nghiệm thu

Rebuild/deploy notification-service trước roadmap-service và frontend vì consumer cũ chưa nhận loại `CLASS_ANNOUNCEMENT`.

1. T1 mở lớp → **Class announcements → New announcement**, chọn **Whole class**, nhập tiêu đề/nội dung và đăng; tải lại. S1/S2 nhận thông báo chung; bấm chuông mở lớp và đọc nội dung thật qua API.
2. Đăng cho nhóm chỉ có S1. S2 không thấy nội dung trong danh sách và không nhận sự kiện. Học sinh không có nút đăng/retry; thử POST trực tiếp bị 403.
3. Gỡ S1 khỏi nhóm/lớp: refresh không trả nội dung nhóm cũ. Notification cũ chỉ có lời nhắc chung; mở đường dẫn không vượt quyền. Học sinh mới vào nhóm không đọc được thông báo gửi trước khi họ tham gia.
4. Làm gián đoạn transport trên môi trường test: nội dung vẫn lưu, giáo viên thấy **Saved… pending**, bật lại transport rồi **Retry notifications**. Kiểm tra chỉ các recipient hiện còn hợp lệ được gửi, không tạo thông báo lớp mới và không nhân đôi notification khi gửi lại cùng event.

Các luồng nhóm/thông báo trong report đã chạy bằng browser/Redis thật ngày 22/10/2026; version/deadline vẫn chưa nghiệm thu.
# Cập nhật nghiệm thu Chrome/Redis — 22/10/2026

Đã PASS luồng nhóm và thông báo hiện có bằng Chrome thật, Keycloak/gateway, Mongo/Redis thật: tạo/sửa/reload/xóa nhóm; UI đăng thông báo → Redis → SSE → chuông → nội dung đúng quyền; nhóm/toàn lớp; Redis gián đoạn vẫn lưu và owner retry không nhân đôi; rejoin không khôi phục quyền cũ. Report/screenshot: `target/c-acceptance/evidence/`. Các ghi chú “chưa chạy browser/Redis” bên dưới được thay thế cho đúng những luồng này. Version/deadline/shared-roadmap và review vẫn chưa nghiệm thu; OpenSpec vẫn 2/11. Xem [tổng hợp](ACCEPTANCE.md) và [runner](scripts/c-acceptance/README.md).

