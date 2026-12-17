# Seed Classes local — 09/11/2026

Đã bổ sung teacher-test/student-test theo yêu cầu. Mỗi lớp chỉ một owner, nên teacher-test có2lớp riêng, không thay owner lan.pham/huy.tran. student-test tham gia cả6lớp, được đưa vào nhóm2 ở4lớp cũ; thành viên cũ giữ nguyên.

| Giáo viên | Lớp | Học sinh | Nhóm |
|---|---|---:|---:|
| lan.pham | [DEMO CLASSES 09-11] Web căn bản - K01 | 11 | 2 |
| lan.pham | [DEMO CLASSES 09-11] Java Backend - K01 | 7 | 2 |
| huy.tran | [DEMO CLASSES 09-11] SQL và PostgreSQL - K01 | 7 | 2 |
| huy.tran | [DEMO CLASSES 09-11] Dự án Full-stack - K01 | 11 | 2 |
| teacher-test | [DEMO CLASSES 09-11] AI và Machine Learning - K01 | 11 | 2 |
| teacher-test | [DEMO CLASSES 09-11] Ôn tập lập trình - K01 | 11 | 2 |

Tổng6lớp,12nhóm,11học sinh,58lượt tham gia. Không tạo/reset account, không lưu mật khẩu/token, không thay role để cho teacher join như học sinh. Không gán roadmap/điểm/tiến độ giả; dữ liệu cũ và b4-test giữ nguyên.

Files: scripts/seed-classes-demo.cjs; local-demo-backups/classes-demo-20261109.json (đủ ID/class/group/enrollment, snapshot Mongo). Chạy lại node scripts/seed-classes-demo.cjs với phiên Keycloak admin local đã cấp còn hiệu lực; seed dùng API teacher create/student join/group, tái dùng đúng inventory, không tạo trùng. Không xóa inventory trước khi chạy lại.

PASS node --check và seed API/hai lượt không trùng, API list đúng cho14tài khoản (teacher-test thấy2lớp demo,student-test thấy6lớp), Mongo6Classroom/12ClassGroup/58enrollment. Kiểm quyền ngoài lớp403/không token401 của lượt đầu vẫn lưu inventory. BrowserE2E NOT RUN, không đổi code app, không chạy build. Không commit/push/merge/rebuild. Không tự xóa dữ liệu demo.

## Nội dung bên trong lớp — 09/11/2026

| Owner | Lớp | Roadmap được giao | Assignment | Quiz |
|---|---|---:|---:|---:|
| lan.pham | [DEMO CLASSES 09-11] Web căn bản - K01 | 1 | 2 | 1 |
| lan.pham | [DEMO CLASSES 09-11] Java Backend - K01 | 1 | 2 | 1 |
| huy.tran | [DEMO CLASSES 09-11] SQL và PostgreSQL - K01 | 1 | 2 | 1 |
| huy.tran | [DEMO CLASSES 09-11] Dự án Full-stack - K01 | 2 | 4 | 2 |
| teacher-test | [DEMO CLASSES 09-11] AI và Machine Learning - K01 | 1 | 2 | 1 |
| teacher-test | [DEMO CLASSES 09-11] Ôn tập lập trình - K01 | 1 | 2 | 1 |

Roadmap là3nguồn Published mẫu hiện có Web/Java/SQL của teacher-test, được tái dùng qua7allocation; không tạo7roadmap mới và không giả Published/checkpoint. Full-stack có2nguồn Web+Java. Lớp AI dùng SQL làm nền tảng dữ liệu, không dùng roadmap Machine Learning and AI chưa Published.

Mỗi allocation có1assignment TEXT_SUBMISSION,1FILE_UPLOAD (không templatefile giả),1quiz3câu MULTIPLE_CHOICE có giải thích; hoạt động scope ROADMAP. Assignment/quiz visible, không đặt deadline giả; API học sinh xác nhận cả14assignment canSubmit=true. Không có submission/attempt/điểm/DONE giả, không gửi announcement.

Đã cấp5entry quyền EDIT theo API owner trên đúng3roadmap mẫu cho lan.pham/huy.tran để họ giao nội dung lớp: lan Web/Java, huy Web/Java/SQL. Đây là thay đổi metadata quyền có chủ đích, không đổi graph hay owner; API cấp quyền có thể tạo thông báo chia sẻ mặc định của hệ thống. beforePermissions và grants trong inventory ghi rõ giá trị trước/thay đổi để hoàn tác khi được yêu cầu. Không chạm roadmap riêng Machine Learning and AI, b4-test hoặc dữ liệu nguồn khác.

Files: scripts/seed-class-content-demo.cjs; local-demo-backups/class-content-demo-20261109.json (ID, backup quyền, records Mongo và checks). Script dùng gateway8090, tokens chỉ RAM. Chạy node scripts/seed-class-content-demo.cjs khi phiên admin Keycloak local hợp lệ; có inventory tránh tạo trùng.

PASS node --check; seed qua API và chạy lại không trùng; student-test đọc Published allocation/activity/student assignment workspace/available quiz đúng cả7allocation; Mongo thật7allocation,14Assignment,7Quiz,21Question,21ClassActivityPlacement. Kiểm tra7quiz hiện cho student-test và14assignment được phép nộp đềuPASS. NOT RUN browser Classes/quiz/làm bài/nộp file/grading; không suy API thành E2E. Không đổi code app/build/rebuild/commit. Một lần đọc kiểm tra gặp adminsession ngắn hạn hết hiệu lực, đã refresh và chạy kiểm chứngPASS, không phát sinh thêm record.
