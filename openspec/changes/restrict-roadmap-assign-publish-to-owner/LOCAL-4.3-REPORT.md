# Báo cáo kiểm thử local — task 4.3

Ngày 02/12/2026, owner B (đồng ý chạy 4.3, gồm thay container, dùng script đăng nhập demo và tạo dữ liệu thử).

## Triển khai

- `roadmap-service`: build `./mvnw -o -DskipTests package`, chỉ thay `/app/roadmap-service.jar` trong container hiện có rồi khởi động lại; cấu hình và biến môi trường giữ nguyên. Health `healthy`.
- Jar mới gồm cả code chưa commit của `serve-node-ai-from-draft-and-published` (jar cũ build ngày 28/11 chưa có).
- Sao lưu trước khi thay, tại `D:\MeMap\e2e-owner-rule-backup`: `roadmap-service-20261127.jar`, `roadmap_service-before-e2e.gz`. Khôi phục code bằng cách chép jar cũ vào container và khởi động lại.

## API qua gateway (`localhost:8090`) — PASS 22/22

Tài khoản: `teacher-test` (chủ roadmap), `lan.pham` (đồng biên soạn, chủ lớp), `student-test`. Phiên lấy bằng `local-community-auth.cjs`; không in hoặc lưu token. Phiên admin Keycloak do người dùng đăng nhập, script chỉ gia hạn bằng chính phiên đó.

| Kiểm tra | Kết quả |
| --- | --- |
| Đồng biên soạn giao vào lớp mình, Publish, xem conflicts, xem placement impacts, patch attachment Published, video gate Published | 403, code 1004 (cả 6) |
| Đồng biên soạn đọc Draft và Published | 200 |
| Đồng biên soạn gọi video gate Draft với activity không tồn tại | 400, code 1053 (qua được kiểm tra quyền) |
| Sau các lần bị từ chối | không có lượt giao mới; publish event không đổi |
| Chủ roadmap xem conflicts, impacts; giao vào lớp mình; Publish | 200 / 201 |
| Học sinh của lớp thấy node mới sau Publish | 200, 2 node |
| Chủ roadmap giao vào lớp giảng viên khác | 403, code 1009 |
| Lượt giao cũ `Java Backend - K01` (chủ lớp không phải chủ roadmap): chủ lớp liệt kê, học sinh mở và thấy trong "Shared with me" | đạt |
| Chủ lớp đó tạo lượt giao mới của cùng roadmap | 403, code 1004; số lượt giao không đổi |

Chưa chạy trên stack thật: sửa lịch và bài riêng của lượt giao cũ (chỉ có unit test), để không đổi dữ liệu demo.

## Giao diện

PASS (khung trình duyệt, dev server `localhost:5173`). Người dùng tự đăng nhập `teacher-plan-demo-01` (giáo viên), được cấp `EDIT` trên roadmap thử, không phải chủ.

- Trình soạn: không có nút Publish; có dòng "Only the roadmap owner can publish"; Draft mở được với 2 node, trạng thái "Draft saved"; console không có lỗi.
- Published Preview: người đồng biên soạn mở được, thấy 2 node.

NOT RUN trên trình duyệt: góc nhìn chủ roadmap (nút Publish còn dùng được) và việc ẩn cấu hình video dùng chung (roadmap thử không có quiz); hai mục này chỉ có test tự động. Không thử sửa Draft qua giao diện.

## Dọn dữ liệu thử (người dùng yêu cầu, 02/12/2026)

- Sao lưu trước khi xóa: `D:\MeMap\e2e-owner-rule-backup\roadmap_service-before-cleanup.gz`.
- Roadmap thử: xóa mềm qua `DELETE /api/roadmap/{id}` bằng `teacher-test` (200).
- Hai lớp thử và 1 lượt giao thử: xóa trực tiếp trong Mongo local theo đúng ID. Sau xóa còn 10 roadmap, 8 lớp, 12 lượt giao, bằng số trước khi kiểm thử.
- Còn lại: bản ghi roadmap đã xóa mềm cùng Draft/Published và sự kiện Publish của nó; 4 thông báo trong `notification-db` nhắc tới dữ liệu thử.

## Dữ liệu thử đã tạo (đã dọn như trên)

- Roadmap `[E2E owner-rule 02-12] Test roadmap` (`6b0f067287059a3093b6acdb`), chủ `teacher-test`, cấp `EDIT` cho `lan.pham` và `teacher-plan-demo-01`, đã Publish.
- Lớp `[E2E owner-rule 02-12] Owner class` (`teacher-test`, có `student-test`, 1 lượt giao) và `[E2E owner-rule 02-12] Editor class` (`lan.pham`, không có lượt giao).
