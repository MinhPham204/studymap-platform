# Tổng hợp nghiệm thu — Người C

Cập nhật: 22/10/2026. Đây là bản tổng hợp phần C hiện có; chưa đủ điều kiện đóng toàn bộ C1–C6 hoặc nghiệm thu chung F01–F08. Review chéo và bằng chứng A/B chưa được coi là hoàn thành.

## Kết quả thực tế

Môi trường độc lập: Chrome headless, Keycloak 26.1.0 realm `c-acceptance`, gateway thật, PostgreSQL, MongoDB và Redis thật. Hai giáo viên/hai học sinh giả đăng nhập qua giao diện Keycloak. Ba artifact profile/roadmap/notification được đóng gói từ source hiện tại. Không dùng dữ liệu hoặc tài khoản môi trường phát triển.

| Phần | Bằng chứng đã đạt | Phần còn mở |
| --- | --- | --- |
| C1 lớp học | Chrome: tạo/sửa/reload, link mời qua đăng nhập và xác nhận, nhập mã, hai lớp độc lập, leave/cancel/rejoin, gỡ thành viên, RBAC gateway, viewport 390px | Review của B; không suy diễn thành nghiệm thu roadmap dùng chung |
| C2 nhóm | Chrome: tạo/chọn thành viên/sửa/reload/xóa có xác nhận, roster giữ nguyên, rejoin không phục hồi quyền nhóm cũ | Giao roadmap/version/deadline còn cần A2/B2 và hợp đồng tích hợp |
| C2 thông báo | UI → API lớp → Redis Stream → notification → gateway SSE → chuông → nội dung có kiểm quyền; thông báo nhóm/toàn lớp; Redis gián đoạn vẫn lưu và owner retry không nhân đôi | Chưa bao gồm thông báo đổi version/deadline và cảnh báo tự động C5 |
| C3 guard | Gateway dùng token Keycloak thật: bulk 410/code1036, DONE 403/code1037, validation400, anonymous401; không phát sinh tiến độ từ request bị chặn | C3 tính tiến độ theo yêu cầu học tập vẫn cần A5/B2 và các quyết định liên quan |
| C4 dashboard | Chưa nghiệm thu | C3, B4, D10/D11 và tích hợp A6 |
| C5 cảnh báo | Chưa triển khai cảnh báo tự động; có đề xuất D11/D12 | C3/C4, deadline thật, D11/D12 được chốt |
| C6 bàn giao | Có bản tổng hợp này, runner và hướng dẫn demo riêng của C | Bằng chứng A/B; đổi hạn/chuyển phiên bản; dashboard/export; review Community |

Report máy đọc và ảnh của lần chạy nằm tại [evidence](target/c-acceptance/evidence/browser-results.json). Xem từng check `PASS/FAIL` và `finishedAt`; chỉ những check có trong report mới là bằng chứng. Dữ liệu `target/` bị gitignore và cần đính kèm riêng khi bàn giao. Không đính kèm `accounts.json` hoặc realm chứa mật khẩu.

Hướng dẫn chạy lại và dừng môi trường: [scripts/c-acceptance/README.md](scripts/c-acceptance/README.md). Runner dừng Chrome/Vite khi kết thúc; Redis outage chỉ tác động stack nghiệm thu riêng.

## Kiểm tra tự động đã ghi nhận ở các bước trước

- Backend C1/C2/guard: 42 test PASS; frontend: 39 test PASS.
- Notification transport: 2 test Mongo/Redis/SSE thật và 1 test consumer PASS.
- Frontend build và lint phần thay đổi PASS. TypeScript toàn dự án còn 82 lỗi nền đã ghi nhận; không tuyên bố toàn dự án typecheck sạch.
- Build artifact phục vụ browser dùng `maven.test.skip=true`; không tính build này thành test bổ sung.

Chi tiết phạm vi: [C1](ACCEPTANCE_C1.md), [C2](ACCEPTANCE_C2.md), [C3 guard](ACCEPTANCE_C3_GUARD.md).

## Quyết định và đầu vào chưa có

[Đề xuất D11/D12](docs/DECISIONS_C_PENDING.md) đã được chuẩn bị, trạng thái **chưa chốt**. Không tự đặt ngưỡng ngày, lịch gửi, công thức điểm hay quy tắc hoàn thành thay A/B. D07/D08/D14 đã có hướng thống nhất trong tài liệu dự án; việc triển khai allocation vẫn cần API/version thực.

Các checkbox tổng thể trong `task_nguoi_c.md` giữ mở khi còn thiếu phạm vi, quyết định hoặc review. OpenSpec C2 vẫn 2/11; kiểm tra nhóm/thông báo hiện tại không đủ để đóng task có cả version/deadline. Không archive change trong đợt này.

Lần chạy `20261022091006833`: **13 PASS, 0 FAIL**, 7 screenshot. OpenSpec strict validation C1/C2/C3 guard PASS. C3 UI đã xác nhận outline dùng chỉ báo và Done disabled; reset/chuyển trạng thái khác chưa kiểm tra trong lần browser này.
