# Tasks

## 1. Inventory và hợp đồng [C/C1–C6, owner C; reviewers A/B]

- [ ] 1.1 [C/C1–C6] Lập inventory REST/gRPC/event/database/cache consumers trong roadmap-service và service phụ thuộc, đối chiếu CodeGraph với call sites; lưu danh sách read/write/report/reminder/storage trong design và verify không bỏ sót caller đã tìm được.
- [ ] 1.2 [C/C1–C6] Ghi ma trận quyền owner/ACTIVE/LEFT/REMOVED/outsider cho class/allocation/group/announcement/learning; verify mỗi hàng có endpoint/service và expected allow/deny cụ thể.
- [ ] 1.3 [C/C1] Chốt API/DTO/error contract cho leave/remove/rejoin/restore và class archive/restore/delete; thêm contract tests bảo toàn global roles, result identity và class ID.

## 2. Persistent membership [C/C1–C6, owner C; reviewers A/B]

- [ ] 2.1 [C/C1] Thêm status/timestamps vào embedded `Classroom.Student`, với missing status = ACTIVE; verify legacy document mapping và giữ nguyên enrollmentId hiện có bằng unit/API tests.
- [ ] 2.2 [C/C1] Đổi leave/remove thành status transition idempotent giữ record; verify record/history còn tồn tại và access test từ chối class/allocation sau transition.
- [ ] 2.3 [C/C1] Implement LEFT rejoin, REMOVED restore và self-join denial theo class/enrollment/code; verify fresh enrollmentId, no duplicate membership, no group restore qua service tests.
- [ ] 2.4 [C/C1,C4] Cập nhật list/count/roster/metrics theo ACTIVE; verify teacher xem Former/historical result và student không truy cập peer results bằng API tests.
- [ ] 2.5 [C/C1] Bao phủ legacy, duplicate/concurrent join, enrollment đóng, leave/remove/rejoin/restore và permission matrix bằng focused backend test suite.

## 3. Access gates và learning records [C/C2–C6, owner C; reviewers A/B]

- [ ] 3.1 [C/C2] Cập nhật allocation/group/announcement audience gate theo ACTIVE mà giữ legacy record; verify Former không đọc/tác động allocation hay announcement bằng service/API tests.
- [ ] 3.2 [C/C3–C5,B] Cập nhật Quiz/Assignment/Flashcard/progress/resource/redo/reminder write gates và active metrics; chạy focused tests mỗi API family để chứng minh LEFT/REMOVED không ghi mới.
- [ ] 3.3 [C/C4,B] Bảo toàn teacher historical result access và student self-only access; verify teacher, subject student và peer student trong result API tests.
- [ ] 3.4 [C/C1–C6,A/B] Áp dụng gate trên REST/gRPC/event/cache paths từ inventory 1.1; integration tests isolated phải xác minh mọi path đã kê và legacy group/announcement.
- [ ] 3.5 [C/C6,A] Chỉ cập nhật Storage file access khi nhận đủ phần thiếu của quyết định Personal File Access; verify ownership contract và storage gRPC tests trước khi thay đổi.

## 4. Class lifecycle [C/C1–C6, owner C; reviewers A/B]

- [ ] 4.1 [C/C1] Thêm ACTIVE/ARCHIVED và archivedAt trên `Classroom`; verify legacy-null mapping, same-ID restore và child documents không đổi bằng backend tests.
- [ ] 4.2 [C/C1–C6] Block join/mutations/learning writes khi Archived và giữ teacher historical read cùng active-student personal read; verify API permission matrix trong từng service.
- [ ] 4.3 [C/C3,B] Implement Quiz archive exception giới hạn theo owner/attempt snapshot/startedAt/time limit/allocation/activity/ACTIVE membership; verify valid continuation và các denial cases bằng attempt flow tests.
- [ ] 4.4 [C/C4–C6] Dùng archivedAt làm historical overdue cutoff; verify deadline trước/sau mốc archive qua service tests.
- [ ] 4.5 [C/C1–C6] Implement name-confirmed fail-closed delete, recheck dependencies và race guard; verify dependency/unknown/concurrent-writer cases không cascade-delete.
- [ ] 4.6 [C/C1–C6,A/B] Chạy backend tests isolated cho lifecycle permission matrix, Quiz exception, deadline history, unknown dependency và concurrent writer; ghi command/result.

## 5. Frontend workspace [C/C1, owner C; reviewers A/B]

- [ ] 5.1 [C/C1] Dùng roster hiện hữu để thêm Active/Former, Student detail và Invite/Remove/Restore; verify search/pagination, ownership, keyboard và role bằng component tests.
- [ ] 5.2 [C/C1] Thêm Active-default/Archived/All filter, indicator và kết hợp search/role filters; verify legacy missing status cùng fixture status trong page tests.
- [ ] 5.3 [C/C1] Hoàn thiện Settings Danger Zone và Archived read-only notice; verify confirmation, disabled mutations, restore action và unsaved form preservation.
- [ ] 5.4 [C/C1] Cập nhật Enrollment/Invitation và leave/join UI theo LEFT/REMOVED/archive preview; verify confirmation, errors và unsaved Class Information bằng component tests.
- [ ] 5.5 [C/C1,B] Chạy frontend tests cho accessibility/keyboard/loading/error/archived/direct URL/no peer results và type-check; tách lỗi baseline ngoài Classes.

## 6. Reconcile và verify [C/C1–C6, owner C; reviewers A/B]

- [ ] 6.1 [C/C1–C6,A/B] Reconcile C2–C5 specs/tasks/acceptance dựa trên source/test và ghi trạng thái thực tế; verify không đánh dấu change hoàn thành khi task phụ thuộc còn mở.
- [ ] 6.2 [C/C1–C6,A/B] Chạy focused test/build từng repo trong isolated test environment; ghi PASS/FAIL/NOT RUN, không truy cập development database.
- [ ] 6.3 [C/C1–C6,A/B] Review diff từng submodule, API contract và authorization matrix; verify code/status trước-sau, risk và callers trong implementation report.
