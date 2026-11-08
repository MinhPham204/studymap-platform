# Proposal

## Why

Admin hiện chỉ thấy trang đầu của danh sách người dùng và lời mời; bảng tự phân trang trên tập 10 bản ghi đó. Danh sách người dùng không trả trạng thái/ngày tham gia thật, còn thao tác vô hiệu hóa hiện có dùng ID nội bộ khác với `userId` trên UI. Admin cần một luồng tra cứu và xử lý tài khoản chính xác, có thể kiểm chứng và truy vết trước khi mở rộng dashboard.

## What Changes

- Danh sách giáo viên/học sinh dùng phân trang, tìm kiếm và lọc phía server; tổng số là tổng sau lọc. Hiển thị vai trò, trạng thái và ngày tham gia từ Profile thay cho giá trị frontend tự gán. Không dùng danh sách đã lọc ở client làm nguồn cho số đếm dashboard.
- Admin xem chi tiết tài khoản theo định danh ổn định, vô hiệu hóa sau xác nhận, xem trạng thái và lịch sử thao tác. Vô hiệu hóa chặn đăng nhập mới **và request tiếp theo từ phiên/token đang mở** theo quyết định của chủ dự án ngày 07/11/2026. Lỗi hoặc trạng thái chưa nhất quán phải hiển thị rõ, không báo thành công giả.
- Danh sách lời mời dùng phân trang server, tìm email và lọc trạng thái; gửi lại/thu hồi giữ đúng trạng thái và lý do lỗi trả về từ backend. Giữ luồng tạo lời mời hiện hữu.
- Giao diện admin dùng rule màu/typography của MeMap qua Ant Design theme và ưu tiên hover cho bảng, menu, nút; hành động quan trọng vẫn nhìn thấy và dùng được bằng bàn phím, có focus/disabled/loading/error rõ.
- Sau khi hoàn thành task, tạo file báo cáo triển khai trong thư mục change, ghi phạm vi, file/repo sửa, kiểm tra PASS/FAIL/NOT RUN, giới hạn và phần bàn giao. Giao diện cần hoàn thiện chỉn chu, đẹp mắt và hợp lý với toàn đồ án theo rule MeMap; không yêu cầu kiểm thử giao diện/browser walkthrough trong change này.
- **Ngoài phạm vi:** khôi phục tài khoản, đổi vai trò, tạo/sửa người dùng trực tiếp, xóa vĩnh viễn, thay đổi quy trình mời vào lớp theo D07, thay dashboard thống kê sản phẩm, xử lý Community hoặc payment. Khôi phục và đổi vai trò cần quyết định/change riêng.

## Capabilities

### New Capabilities

- `admin-user-directory`: Danh sách và chi tiết người dùng có quyền, lọc và tổng số đúng theo dữ liệu Profile.
- `admin-account-lifecycle`: Vô hiệu hóa tài khoản và truy vết thao tác, chặn sử dụng ngay sau khi hoàn tất.
- `admin-invitation-management`: Danh sách/lọc/phân trang và xử lý lỗi lời mời trong admin.

### Modified Capabilities

Không có capability admin tương ứng trong main specs hiện tại.

## Impact

- **Task/owner:** Phase 0/admin P0, ngoài F01–F08. Một người thực hiện change chịu trách nhiệm trọn backend, gateway/auth, UI, kiểm tra logic/API và báo cáo; tên owner chưa được chỉ định, không tự gán A/B/C. Theo yêu cầu chủ dự án ngày 07/11/2026, không yêu cầu B hoặc C review; thực hiện đầy đủ task và báo cáo là đủ cho change này.
- **Repo:** `profile-service`, `memap-admin-frontend`, `api-gateway` cho chặn request bằng token cũ, `hocuspocus-server` cho kết nối editor realtime đã mở; `docs` cho hợp đồng API/hướng dẫn và OpenSpec root. Đường notification SSE đang mở cũng cần đối chiếu khi thiết kế chặn phiên. Không thay đổi nghiệp vụ học/lớp.
- **Tái sử dụng:** Profile có `User` với `status`, `role`, `joinAt`; invitation API đã có lọc và phân trang; Keycloak được dùng để disable. **Cần sửa:** user lookup DTO/page metadata, ID của endpoint disable, bảo vệ list/detail, phân trang UI và trạng thái gán giả. **Cần bổ sung:** detail admin, nhật ký thao tác và cơ chế chặn token/phiên đang mở.
- **Phụ thuộc/quyết định:** D07 chỉ liên quan membership lớp, không đổi ở change này. Chủ dự án đã xác nhận chặn tự vô hiệu hóa và chặn vô hiệu hóa admin `ACTIVE` cuối cùng; không yêu cầu B/C review. Quy tắc khôi phục tài khoản và đổi vai trò vẫn OPEN và nằm ngoài phạm vi change này.
