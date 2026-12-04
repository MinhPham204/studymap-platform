# Tasks

## 1. Backend batch progress query — roadmap-service [C/C6]

- [x] 1.1 [C/C6] Thêm teacher-only batch query cho tổng quan class/allocation, Student View, Node View và trang matrix theo API/DTO conventions hiện có; reuse audience, Published plan, requirement/completion, resolver và dashboard denominator, giữ aggregate không phụ thuộc page/filter; xác minh bằng focused service/controller tests cho ownership, allocation/class mismatch, group/enrollment audience, zero denominator, missing evidence, eligible/decorative nodes và số tổng nhất quán.
- [x] 1.2 [C/C6] Bổ sung bộ lọc learner search/status/overdue và pagination cùng các truy vấn evidence theo lô; xác minh focused tests rằng partial video/evidence là IN_PROGRESS, group audience được tôn trọng, future allocations theo dashboard policy, lọc/phân trang không đổi aggregate toàn cục, và không có N+1 query theo học sinh.
- [ ] 1.3 [C/C6] Thêm teacher-only read endpoint cho Student Learning Detail trong đúng class/allocation/student context, trả effective plan, active placements, requirement/deadline, quiz/assignment/resource evidence; xác minh tests cho pending grading, nhiều attempt/round, resubmission/rejection, hidden/removed activity, cross-allocation/version isolation, unauthorized access và không ghi dữ liệu.
- [ ] 1.4 [C/C6] Tính deadline status riêng với learning status qua effective schedule resolver và timestamp tin cậy; xác minh tests cho NO_DEADLINE/NOT_DUE/OVERDUE/ON_TIME/LATE/UNKNOWN, optional không chặn completion, completion 0% có partial evidence, missing/unreliable timestamp không dùng updatedAt, và D14 lịch sử chưa phân giải trả UNKNOWN.

## 2. Teacher Learning Progress UI — memap-frontend [C/C6]

- [ ] 2.1 [C/C6] Thêm tab owner-only Learning Progress, allocation selector, tổng quan, Student View, Node View, tìm kiếm/trạng thái/overdue và phân trang; giữ nguyên các thay đổi local có trước; xác minh bằng focused frontend tests cho role visibility, loading/error/empty/unavailable/0%/not-started, bộ lọc, paging và đổi allocation.
- [ ] 2.2 [C/C6] Thêm Student × Node Matrix với Published node order, trạng thái ba mức, marker deadline riêng, sticky identity, cuộn ngang và drilldown từ cell/node/student; xác minh bằng focused component tests cho audience-eligible cells, keyboard navigation, page switching, filter persistence và mở đúng allocation/student/node.
- [ ] 2.3 [C/C6] Thêm teacher-safe Student Learning Detail read-only, tái sử dụng presentation phù hợp, hiển thị evidence/resource states và Announcement handoff whole-class/group có giáo viên xem lại/gửi thủ công; xác minh bằng focused tests cho loại evidence, unavailable state, không có mutation controls, không auto-send và không có student-target recipient.

## 3. Tích hợp và verification [C/C6, reviewer B]

- [x] 3.1 [C/C6] Chạy focused backend tests và frontend tests, type-check, lint/build phù hợp theo `roadmap-service/AGENTS.md`, `memap-frontend/AGENTS.md` và `docs/codex/VERIFICATION.md` nếu file tồn tại; ghi rõ baseline failures, lệnh, PASS/FAIL/NOT RUN và không đánh dấu kiểm tra chưa chạy là đạt.
- [x] 3.2 [C/C6] Xác minh batch query trên fixture/môi trường test cô lập với quy mô đại diện, kiểm tra query count và độ trễ; thực hiện runtime/E2E chỉ khi dùng được môi trường không ghi vào DB persistent, nếu không ghi NOT RUN cùng lý do.
- [x] 3.3 [C/C6] Review git status/diff riêng ở root, `roadmap-service`, `memap-frontend`; xác minh chỉ có files trong phạm vi mới ngoài các thay đổi local đã tồn tại; cập nhật checkbox chỉ sau khi implementation và lệnh xác minh tương ứng thực sự đạt.
