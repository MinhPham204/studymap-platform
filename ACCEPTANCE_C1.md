# C1 — Quản lý lớp và tham gia lớp

Ngày triển khai: 22/10/2026. Nguồn yêu cầu: `task_nguoi_c.md`, phần C1.
Change OpenSpec: `implement-c1-class-management`, schema `spec-driven`.

## Phạm vi và quyết định

D07 được chủ dự án đồng ý trong hội thoại: học sinh dùng **mã tham gia hoặc link mời**, xem trước rồi xác nhận tham gia. Giáo viên chủ lớp tạo/sửa lớp và gỡ học sinh; học sinh rời lớp và có thể tham gia lại bằng mã còn hợp lệ. Gỡ thành viên không phải cấm tham gia lại.

Đã triển khai mã nguồn API và UI C1. C2–C6 chưa được triển khai trong change này; vẫn cần các quyết định và dữ liệu tích hợp A/B tương ứng. Không đánh dấu hoàn thành các mục trong checklist gốc khi chưa đủ điều kiện nghiệm thu và review.

## Kết quả kiểm tra thực tế

| Kiểm tra | Kết quả |
| --- | --- |
| Build backend Java 21 trong Docker | PASS |
| `ClassControllerTest`: JWT, role, validation, lỗi HTTP, danh tính từ token | 9/9 PASS |
| `ClassServiceIntegrationTest`: lưu/tải MongoDB thật, quyền sở hữu, che mã mời, vào/ra lớp, hai lớp độc lập, cập nhật đồng thời | 8/8 PASS, không skip |
| `ClassApiIntegrationTest`: controller + Spring Security + service + MongoDB thật, hai giáo viên và hai học sinh | 1/1 PASS, không skip |
| `Classes.test.tsx`: tạo/sửa lớp, roster, gỡ/rời có xác nhận, quyền UI, code/link, lỗi và retry | 12/12 PASS |
| `npm run build` | PASS |
| `npm run type-check` | Exit 0 nhưng cấu hình gốc không kiểm tra project ứng dụng; không dùng làm bằng chứng type safety |
| `npx tsc -p tsconfig.app.json --noEmit` | FAIL: 82 lỗi tại các module ngoài C1 |
| `node scripts/check-class-types.cjs` | PASS: baseline 82 lỗi, hiện tại 82 lỗi, C1 không thêm lỗi |
| ESLint phần C1 và routes | PASS |
| `openspec validate implement-c1-class-management --strict` | PASS |
| Browser thật → Keycloak → gateway → API mới | CHƯA CHẠY |
| Review chéo bởi Người B | CHƯA CÓ |

Các test MongoDB tạo database ngẫu nhiên có tiền tố `c1_test_`, chỉ xóa database do chính test tạo sau khi chạy. Không sử dụng collection dữ liệu học tập hiện có. Test controller dùng JWT giả lập qua Spring Security Test; không thay thế kiểm tra đăng nhập Keycloak thật.

### Chạy lại test

Từ thư mục gốc, với Docker và container `memap-mongo` đang chạy:

```powershell
docker build --target builder -t studymap-c1-tests ./roadmap-service
docker run --rm --network container:memap-mongo -e C1_TEST_MONGO_URI=mongodb://localhost:27017 studymap-c1-tests mvn -B -ntp '-Dtest=ClassControllerTest,ClassServiceIntegrationTest,ClassApiIntegrationTest' test
```

Hoặc dùng Java 21/Maven và đặt `C1_TEST_MONGO_URI` tới MongoDB test. Không đặt biến này sẽ khiến hai lớp test tích hợp MongoDB bị skip.

Từ `memap-frontend`:

```powershell
npx vitest run src/pages/classes/Classes.test.tsx
npx eslint src/features/classes src/pages/classes src/routes/AppRoute.tsx
npm run build
npx tsc -p tsconfig.app.json --noEmit
node scripts/check-class-types.cjs
```

Script cuối so sánh diagnostics TypeScript hiện tại với phiên bản HEAD của ba file routes/navigation và loại các file C1 mới khỏi tập mã baseline. Nó không sửa file hoặc tắt kiểm tra TypeScript. Dùng trước khi commit C1; sau khi commit, HEAD đã bao gồm C1 nên phép so sánh baseline này không còn áp dụng. Kết quả thực tế: `currentErrors: 82`, `baselineErrors: 82`, `addedErrors: []`.

## Chạy/demo và nghiệm thu trình duyệt còn lại

Build lại backend local trước khi mở UI mới; các container đang chạy không tự nhận mã nguồn backend đã sửa:

```powershell
docker compose --profile managed-database -f docker-compose.yml -f docker-compose.auth.yml up -d --build --no-deps roadmap-service
```

Từ `memap-frontend`, chạy `npm run dev`. Dùng môi trường Keycloak/gateway hiện có. API đi qua `/roadmap/api/classes`; không cần route gateway mới. Tài liệu request/response: `roadmap-service/docs/CLASS_MANAGEMENT.md`.

Chuẩn bị hai tài khoản có role TEACHER (T1, T2) và hai tài khoản STUDENT (S1, S2), đăng nhập bằng các browser profile riêng:

1. T1 mở menu **Classes** → **Create class**, nhập tên và mô tả. Tải lại trang: thông tin còn nguyên, danh sách học sinh rỗng. Thử tên trống và toàn dấu cách: không lưu được.
2. T1 sửa tên/mô tả, tải lại và kiểm tra. Sao chép **Class code** và **Invitation link**.
3. S1 mở link. Nếu chưa đăng nhập, hoàn tất Keycloak và kiểm tra quay lại đúng link. Trang chỉ hiển thị tên/mô tả và trạng thái chưa tham gia. Trước khi bấm **Confirm and join**, lớp chưa xuất hiện trong danh sách của S1.
4. S1 xác nhận. Tải lại: lớp vẫn có trong **My classes**. T1 thấy S1 đúng một lần trong roster. Mở lại link/bấm lại: không nhân đôi thành viên. S1 không thấy mã mời hoặc nút sửa/gỡ người khác.
5. S2 nhập mã bằng màn **Join a class**, review rồi xác nhận. T1 thấy đủ S1/S2. Thử mã không hợp lệ: thông báo lỗi, không tham gia.
6. T2 thay classId của T1 trong URL/API GET và PUT, hoặc gọi DELETE gỡ S1: trả 403; tên lớp và roster không đổi. Học sinh chưa tham gia gọi GET chi tiết: 403. Không có token: 401. Student gọi tạo/sửa/gỡ người khác: 403.
7. S1 bấm **Leave class** → **Cancel**: không đổi. Làm lại → **Confirm**: quay về danh sách, lớp biến mất; GET chi tiết cũ trả 403. Tham gia lại bằng mã: xuất hiện đúng một lần.
8. T1 gỡ S2, xác nhận: S2 mất quyền đọc. Tạo lớp thứ hai, cho S1 tham gia cả hai; rời lớp thứ nhất không ảnh hưởng thành viên lớp thứ hai.
9. Kiểm tra ở viewport điện thoại: menu **Classes**, form, mã/link và roster dùng được; lỗi API có thông báo, thao tác gửi yêu cầu bị khóa trong lúc chờ.

Lưu screenshot, status/body API và phiên bản build khi chạy các bước này; Người B review trước khi đóng C1. Không đưa token, mật khẩu hoặc mã mời thật vào bằng chứng công khai.

## Lưu ý bàn giao

- OpenSpec hiện bị `.gitignore` của dự án bỏ qua; các artifact vẫn có trên máy tại `openspec/changes/implement-c1-class-management/`. Tài liệu này và code nằm trong các đường dẫn có thể track bình thường.
- Không thay đổi các lockfile frontend đã có chỉnh sửa trước phiên làm việc này.
- Backend C1 đã được build và chạy tại local. Frontend dev đã dừng khi dọn các log phát sinh sau C1 theo yêu cầu; chạy lại bằng `npm run dev` từ `memap-frontend`. Image `studymap-c1-tests` chỉ phục vụ kiểm thử. Đã nghiệm thu các luồng browser ghi trong cập nhật 22/10/2026.
- Mã lớp `classId` được cung cấp trong tất cả phản hồi lớp. `allocationId` và `versionId` thuộc C2, chưa tạo giả trong C1.
# Cập nhật nghiệm thu Chrome — 22/10/2026

Đã chạy thành công C1 bằng Chrome thật qua Keycloak/gateway của stack riêng: tạo/sửa/reload, xác nhận link sau đăng nhập, nhập mã, hai lớp độc lập, RBAC, gỡ/rời/cancel/tham gia lại và viewport 390px. Report và screenshot: `target/c-acceptance/evidence/`. Các ghi chú “chưa chạy browser” bên dưới là trạng thái trước lần cập nhật này. Review của B vẫn chưa có; chưa đóng checklist tổng thể. Xem [tổng hợp](ACCEPTANCE.md) và [cách chạy lại](scripts/c-acceptance/README.md).

