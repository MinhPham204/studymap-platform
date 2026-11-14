# Tasks

Owner A / A3 / F01, Phase 2. Chủ dự án yêu cầu không có B/C review và không test giao diện cho change này. Phạm vi repo: `memap-frontend`, `roadmap-service`, `storage-service` nếu đổi hợp đồng quyền, `docs`, OpenSpec root. Phụ thuộc A1 và A3; giữ D08/D09/D16.

## 1. Chốt luồng dữ liệu và UI

- [x] 1.1 Đối chiếu `RoadMap.resources`, `node.resources`, editor và reader trên code hiện tại; xác minh không có nguồn ghi tài liệu thứ ba.
- [x] 1.2 Chốt luồng giáo viên chọn Topic/Resource node → thêm/sửa/gỡ/sắp thứ tự → Draft checkpoint → Publish; cập nhật nhãn/hướng dẫn UI bắt buộc theo typography và color rules hiện có.

## 2. Một nguồn tài liệu theo node

- [x] 2.1 Cho `ResourceProperties` hoặc component dùng chung hiện ở Topic và Resource node. Thêm file/URL và metadata vào `node.resources` qua Hocuspocus, không REST whole-Draft writer; kiểm tra reload checkpoint và Publish.
- [x] 2.2 Đổi Resources ở đầu ViewRoadmapPage thành danh mục chỉ đọc tổng hợp từ Published `nodes[].resources`, nhóm theo node, sắp đúng thứ tự và điều hướng tới node; kiểm tra Draft chưa Publish không đổi danh mục.
- [x] 2.3 Dừng luồng tạo mới `RoadMap.resources` trong UI/API, xử lý lỗi/permission rõ ràng và kiểm tra không còn nút thêm tài liệu cấp roadmap gây nhầm lẫn.
- [x] 2.4 Đảm bảo editor và danh mục Resources đồng nhất với giao diện toàn project: dùng component/token màu, Nunito/Noto Serif đúng rule, spacing và trạng thái có sẵn; ưu tiên hover rõ cho nút/link/hàng tương tác, kèm focus-visible, disabled, loading và error. Đối chiếu trực tiếp với hai file UI instructions; không yêu cầu chạy test giao diện.

## 3. Quyền file và chuẩn bị reset dev

- [x] 3.1 Lập checklist reset dữ liệu dev theo collection và service sở hữu, bao gồm RoadMap, Draft, checkpoint, Published, allocation/evidence và storage metadata liên quan; kiểm tra DB/stack đích trước mọi thao tác. Không chạy reset vào DB đang dùng chỉ từ task code.
- [x] 3.2 Đối chiếu `CanAccessRoadmapFile`, storage access/download/info và DELETE cho file còn ở Draft, Published hoặc evidence; cập nhật hợp đồng nếu cần và xác minh public/private/revocation.

## 4. Nghiệm thu và tài liệu

- [x] 4.1 Kiểm tra luồng dữ liệu và quyền qua API/service trên môi trường thử riêng: Draft chưa Publish, Published mới, anonymous public và outsider private. Ghi PASS/FAIL/NOT RUN thực tế; không yêu cầu test giao diện.
- [x] 4.2 Cập nhật hợp đồng API và hướng dẫn người dùng; nêu rõ danh mục đầu roadmap chỉ đọc Published và bước Publish chủ động.
- [x] 4.3 Sau khi hoàn thành task, bắt buộc tạo `docs/implementation-plan/UNIFY-ROADMAP-NODE-RESOURCES-REPORT.md` ghi code/API/UI đã đổi, file/repo tác động, lệnh kiểm tra cùng PASS/FAIL/NOT RUN, quyết định còn thiếu và việc bàn giao. Không đánh dấu task này hoàn thành trước khi file báo cáo tồn tại và khớp trạng thái thực tế.
- [x] 4.4 Validate OpenSpec và đối chiếu checkbox với bằng chứng; ghi rõ UI test NOT RUN theo yêu cầu và không đánh dấu reset DB thật là đạt nếu chưa chạy.

## Workflow follow-up

- Chỉ archive khi được yêu cầu. Reset dữ liệu dev là thao tác riêng sau khi xác định đúng DB/stack và dữ liệu phụ thuộc, không suy ra từ việc change đã được apply.
