# Tasks

## 1. Published inventory và tích hợp API

- [x] 1.1 [A/Phase 2, F01+F03] Tạo model/selectors cho Learning Kit từ `RoadmapPublishedResponse.nodes[].resources` và `attachments[]`; chỉ lấy Published dùng chung khi không có `allocationId`, nhóm theo node, giữ thứ tự và tính số lượng từ manifest. Thêm unit tests cho nhiều node, Draft chưa Publish, asset lặp và legacy attachment không có node trong repo `memap-frontend`.
- [x] 1.2 [A/Phase 2, F01+F03] Đối chiếu inventory với API chi tiết teacher/student hiện hữu; nếu một role không đọc được chi tiết của attachment hợp lệ thì sửa contract/API trong service hiện hữu để trả dữ liệu được phép hoặc lỗi item rõ ràng, không bỏ item/count. Chạy kiểm tra logic/API phù hợp cho quyền roadmap/file, cùng ID inventory hai role, no-allocation và lỗi/denied trong repo bị tác động; không yêu cầu kiểm thử giao diện.

## 2. Learning Kit UI và luồng vai trò

- [x] 2.1 [A/Phase 2, F01+F03] Xây dựng panel Learning Kit responsive, nhóm nội dung theo node, có tổng quan, search/filter, open node và trạng thái loading/empty/error; tái sử dụng component/token hiện hành, tuân thủ rule giao diện, ưu tiên hover và hỗ trợ focus-visible/disabled/keyboard. Không có nút refresh/retry; đóng/mở panel tải lại. Không viết hoặc chạy UI tests; đối chiếu mã nguồn với rule giao diện và design.
- [x] 2.2 [A/Phase 2, F01+F03] Dùng chung Published inventory cho giáo viên/học sinh nhưng render action đúng vai trò: giáo viên chỉ xem Published, không có nút Edit Draft trong Learning Kit; học sinh thấy trạng thái cá nhân và hành động Quiz/Assignment/Flashcard/Resource; không thêm Manage submissions, progress percentage hoặc gate mới. Xác minh bằng kiểm tra logic/API hiện hành, không kiểm thử giao diện.
- [x] 2.3 [A/Phase 2, F01+F03] Thay nút Assignments và Action → Resources bằng Learning Kit trên roadmap không allocation; bổ sung cùng panel vào Published Preview bằng snapshot đang xem. Giữ Edit Draft, các Assignment workspaces/routes hiện có và điểm vào quản lý bên ngoài Learning Kit; không đổi hành vi route có `allocationId`. Xác minh phạm vi thay đổi bằng kiểm tra route/điều kiện trong mã, không kiểm thử giao diện.

## 3. Kiểm chứng logic và bàn giao

- [x] 3.1 [A/Phase 2, F01+F03] Chạy kiểm tra unit/service/API phù hợp: cùng Published/no-allocation cho giáo viên và học sinh có cùng totals/items theo node; trạng thái/action chỉ khác theo role; Resource còn tuân thủ quyền hiện hành; Publish mới cập nhật Learning Kit còn Draft chưa Publish thì không. Không chạy UI tests hoặc UI automation; ghi PASS/FAIL/NOT RUN.
- [x] 3.2 [A/Phase 2] Sau khi hoàn thành implementation, tạo báo cáo tại `docs/reports/roadmap-learning-overview-no-allocation-report.md`, nêu phạm vi, files/repos, logic vai trò, tuân thủ rule giao diện (đồng nhất project, hover và trạng thái tương tác), kiểm tra đã chạy và kết quả; ghi rõ không thực hiện kiểm thử giao diện theo yêu cầu.

## Workflow follow-up

- Không yêu cầu B/C review theo yêu cầu của chủ dự án.
- Không yêu cầu test giao diện; chỉ chạy các kiểm tra logic/API được liệt kê ở trên.
