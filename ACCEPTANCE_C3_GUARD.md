# C3 — Chặn API tự khai hoàn thành

Ngày: 22/10/2026. Change: `disable-legacy-bulk-completion`, schema `spec-driven`.

## Phạm vi

Đã chặn `POST /api/roadmap-tracking-progress/done/{roadmapId}` tại controller và service: trả HTTP 410/code 1036, không đọc/ghi tiến độ. Chặn `PATCH /api/roadmap-tracking-progress/{roadmapId}` nhận `status: DONE`: trả 403/code 1037 trước khi truy cập repository, nên lặp yêu cầu theo từng node cũng không thể thay thế API hoàn thành toàn bộ. Thiếu đăng nhập trả 401; nodeId trống/status thiếu hoặc không hợp lệ trả 400.

UI outline đổi nút đánh dấu hoàn thành thành chỉ báo. Status dropdown vẫn hiển thị DONE đã lưu, nhưng không cho chọn DONE và có giải thích “Completion is calculated from learning requirements.”. PENDING/IN_PROGRESS/SKIP, đọc tiến độ và reset giữ luồng hiện có.

Đây là phần độc lập chống bỏ qua yêu cầu học của C3. Chưa có thuật toán công nhận hoàn thành, dữ liệu A5/B2/B3, phạm vi allocation/version hoặc chuẩn thời gian D11. Không tạo API thay thế cho phép client tự xác nhận. Dữ liệu DONE cũ được giữ nguyên, không coi là bằng chứng học đã được xác thực. Không đóng toàn bộ C3 hoặc checkbox đếm node học tập/chặn API trong checklist gốc vì phần đếm node và roadmap rỗng còn thiếu.

## Kết quả thực tế

| Kiểm tra | Kết quả |
| --- | --- |
| `LegacyCompletionGuardTest`: bulk với nhiều ID/role, yêu cầu không đăng nhập, lặp DONE từng node, gọi service trực tiếp, input lỗi, non-completion, đọc/reset | 8/8 PASS |
| Hồi quy `ClassControllerTest`, `ClassServiceIntegrationTest`, `ClassApiIntegrationTest`, `ClassGroupApiIntegrationTest`, `ClassAnnouncementApiIntegrationTest` | 34/34 PASS, không skip |
| Toàn bộ suite backend đã chọn, Java 21 | 42/42 PASS, không skip |
| `StatusDropdown.test.tsx` | 4/4 PASS |
| Hồi quy UI nhóm/thông báo/lớp | 30/30 PASS |
| ESLint StatusDropdown và phần classes | PASS |
| ESLint `ViewRoadmapPage.tsx` | 0 lỗi; 1 cảnh báo dependency useMemo ngoài phần thay đổi |
| `npm run build` | PASS |
| `node scripts/check-class-types.cjs` | PASS: hiện tại 82 lỗi, baseline 82 lỗi, không thêm diagnostics; toàn ứng dụng chưa đạt type-check sạch |
| OpenSpec strict | PASS |
| Browser thật → Keycloak → gateway → API guard | CHƯA CHẠY |
| Review chéo | CHƯA CÓ |

Test guard dùng Spring MVC + Spring Security và service thật với repository/mapper mock để xác nhận yêu cầu bị chặn không truy cập database. Các suite hồi quy C1/C2 sử dụng MongoDB thật riêng `studymap-c3-guard-mongo`, database ngẫu nhiên do test tạo. Không dùng database ứng dụng. JWT trong test được giả lập; không thay thế nghiệm thu Keycloak/browser thật.

## Chạy lại

Từ root, với Docker và image Java 21/Maven `studymap-c1-tests` đã có:

```powershell
docker run --rm -d --name studymap-c3-guard-mongo mongo:6.0
docker run --rm --network container:studymap-c3-guard-mongo --mount 'type=bind,source=D:\project tot nghiep\StudyMap\roadmap-service\src,target=/app/src,readonly' -e C1_TEST_MONGO_URI=mongodb://localhost:27017 studymap-c1-tests mvn -B -ntp '-Dtest=LegacyCompletionGuardTest,ClassControllerTest,ClassServiceIntegrationTest,ClassApiIntegrationTest,ClassGroupApiIntegrationTest,ClassAnnouncementApiIntegrationTest' test
docker stop studymap-c3-guard-mongo
```

Source hiện tại được mount read-only; Maven biên dịch lại vào target bên trong container. Nếu chưa có image, build builder theo `roadmap-service/docs/CLASS_GROUPS.md`. Test guard riêng chạy bằng `mvn -B -ntp -Dtest=LegacyCompletionGuardTest test`; hồi quy MongoDB cần `C1_TEST_MONGO_URI` để không bị skip.

Từ `memap-frontend`:

```powershell
npx.cmd vitest run src/features/roadmap/components/right-panel/content/StatusDropdown.test.tsx src/pages/classes/Classes.test.tsx src/features/classes/ClassGroups.test.tsx src/features/classes/ClassAnnouncements.test.tsx
npx.cmd eslint src/features/roadmap/components/right-panel/content/StatusDropdown.tsx src/features/roadmap/components/right-panel/content/StatusDropdown.test.tsx src/features/classes src/pages/classes src/pages/ViewRoadmapPage.tsx
npm.cmd run build
node scripts/check-class-types.cjs
```

Hợp đồng API và hành vi UI: `roadmap-service/docs/LEGACY_COMPLETION_GUARD.md`.

## Nghiệm thu trình duyệt còn lại

1. Rebuild backend và frontend. Đăng nhập, mở roadmap có dữ liệu tiến độ cũ: vẫn thấy trạng thái hiện có và chỉ báo hoàn thành trong outline.
2. Mở dropdown trạng thái: DONE bị khóa, có giải thích; chuyển IN_PROGRESS/PENDING/SKIP vẫn dùng luồng cập nhật hiện có.
3. Gọi API bulk cũ qua gateway với token hợp lệ: 410/code 1036. Gọi PATCH DONE cho nhiều node: mỗi yêu cầu 403/code 1037. Đối chiếu dữ liệu trước/sau không đổi.
4. Bỏ token: 401. Gửi nodeId trống hoặc thiếu status: 400. Kiểm tra đọc/reset vẫn hoạt động theo luồng cũ.
5. Lưu bằng chứng status/body và phiên bản build; lấy review trước khi archive change.

Đã chạy browser cho outline/dropdown và gateway guard ngày 22/10/2026; xem phạm vi cập nhật bên dưới. Các quyết định và đầu vào A/B còn mở phải được giải quyết trước khi nghiệm thu tiến độ C3 xuyên suốt.
# Cập nhật gateway thật — 22/10/2026

Đã PASS bulk 410/code1036, PATCH DONE 403/code1037, validation400 và anonymous401 qua gateway với token lấy từ đăng nhập Chrome/Keycloak thật; yêu cầu bị chặn không tạo tiến độ. Report: `target/c-acceptance/evidence/browser-results.json`. Đây là bằng chứng bổ sung cho guard; chưa nghiệm thu toàn bộ công thức tiến độ C3. Xem [tổng hợp](ACCEPTANCE.md).



Đã PASS UI Chrome: outline dùng chỉ báo; dropdown Done disabled và có giải thích. Ảnh: `20261022091006833-c3-outline-indicator.png`, `20261022091006833-c3-disabled-done.png`. Chưa kiểm tra reset hoặc chuyển trạng thái khác trong lần browser này.
