# Báo cáo kiểm thử local — task 3.2

Ngày 02/12/2026, owner B (đồng ý thay jar và chạy 3.2). Chỉ đọc dữ liệu demo.

## Triển khai

- `roadmap-service`: build `./mvnw -o -DskipTests package`, thay `/app/roadmap-service.jar` trong container hiện có rồi khởi động lại; cấu hình giữ nguyên. Health `healthy`.
- Sao lưu jar đang chạy trước đó: `D:\MeMap\e2e-shared-list-backup\roadmap-service-before-grouping.jar`. Khôi phục bằng cách chép lại jar này và khởi động lại (cần dùng cùng frontend cũ).

## API qua gateway với `student-test` — PASS 10/10

Phiên lấy bằng `local-community-auth.cjs` (phiên admin Keycloak do người dùng đăng nhập); không in hoặc lưu token. Đối chiếu độc lập với Mongo: 6 roadmap, 12 lượt giao, 4 chia sẻ trực tiếp.

| Kiểm tra | Kết quả |
| --- | --- |
| Mỗi roadmap một mục, `totalElements` | 6 mục, 6 |
| Mỗi lượt giao là một nguồn `CLASS` | 12/12 khớp `roadmapId` và `allocationId` |
| Chia sẻ trực tiếp là nguồn `DIRECT`, không có ngữ cảnh lớp | 4/4 |
| Mục nhiều nguồn không có ngữ cảnh/tiến độ cấp mục | 4 mục đạt |
| Đếm được topic | 2, 8, 8, 8, 8, 8 |
| Phân trang cỡ 2 | 3 trang, mỗi roadmap một lần, đủ nguồn |
| Tìm theo tên Published giữ đủ nguồn; tìm không khớp trả rỗng | đạt |
| Mở từng nguồn lớp | 12/12 đúng `allocationId` |

Chưa kiểm trên dữ liệu thật: tiến độ khác nhau giữa các lớp (dữ liệu demo đều 0, không ghi thêm tiến độ) và lượt giao chưa bắt đầu (không có trong dữ liệu demo). Hai mục này chỉ có test tự động.

## Giao diện

PASS (khung trình duyệt, dev server `localhost:5173`, người dùng tự đăng nhập tài khoản học sinh).

| Kiểm tra | Kết quả |
| --- | --- |
| Mục "Shared With Me" | 6 thẻ, chân trang "6 roadmaps in total" (thẻ cộng đồng còn lại thuộc mục Public Roadmaps) |
| Thẻ nhiều nguồn | tiêu đề không phải nút; hiện 2 dòng và "+1/+2/+3 more"; tiến độ và hạn trên từng dòng |
| Thẻ một nguồn | cả thẻ mở được; nhãn "Shared directly" hoặc "Class · …" |
| "0 topics" | không còn |
| Bàn phím | Enter trên "+3 more" mở đủ 5 dòng, `aria-expanded=true`; dòng có viền focus; Enter trên dòng "Java Backend - K01" mở đúng `classId` và `allocationId` của lớp đó, API Published trả 200 |
| Màn hẹp 375px | không cuộn ngang, không phần tử tràn thẻ |

Ngoài phạm vi change: trang Dashboard của học sinh gọi `GET /roadmap/api/roadmap-category` nhận 403 (bộ lọc "All topics" không có danh mục). Lời gọi này có từ trước; change chỉ đổi key thẻ trong `Dashboard.tsx`.

## Tiến độ tách theo lớp — PASS (với bản ghi tạm)

Người dùng đồng ý (02/12/2026) ghi tạm một bản ghi `DONE` thẳng vào Mongo local rồi xóa, là ngoại lệ so với điều kiện chỉ đọc của task.

| Bước | Kết quả |
| --- | --- |
| Ghi 1 bản ghi `DONE` cho học sinh demo, lượt giao `Web căn bản - K01`, node đầu | 119 → 120 bản ghi |
| Thẻ "Web căn bản" | `Web căn bản - K01` 1/8; `Dự án Full-stack - K01` 0/8; `Shared directly` 0/8 |
| Xóa đúng bản ghi theo `_id` | còn 119, không có `DONE`; thẻ trở về 0/8 |

Phép thử chứng minh phần đọc và hiển thị tách theo lượt giao, **không** chứng minh học sinh tự tăng được tiến độ:

## Phát hiện ngoài phạm vi: không tạo được `DONE` qua ứng dụng

Không thực hiện được phép thử qua API (kiểm tra ngày 02/12/2026):

- `PATCH /api/roadmap-tracking-progress/{roadmapId}` từ chối `status=DONE` bằng `COMPLETION_EVIDENCE_REQUIRED` (1048, "Completion is calculated from learning requirements and cannot be set manually").
- Trong mã `roadmap-service` hiện tại không tìm thấy nơi nào tính và ghi `DONE` cho lượt học theo lớp; số tiến độ trên thẻ lớp chỉ đếm bản ghi `NodeProgressTracking` trạng thái `DONE`.
- Mongo local không có bản ghi `DONE` nào (class: 2 `IN_PROGRESS`; self: 108 `PENDING`, 5 `IN_PROGRESS`, 4 `SKIP`).

Hành vi này có từ trước change (nguồn đếm tiến độ không đổi). Việc tách tiến độ theo lượt giao mới được kiểm bằng test tự động.
