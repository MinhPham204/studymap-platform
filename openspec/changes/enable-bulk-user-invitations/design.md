# Design

## Mục tiêu và phạm vi

Giữ trang `/admin/invitations` và flow invitation hiện hữu. Wizard chạy client-side, workbook không rời trình duyệt. Server chỉ nhận danh sách email/role để kiểm tra theo lô; khi Admin xác nhận, client gửi từng invitation qua API đơn hiện có theo thứ tự. Mỗi request là một mutation độc lập và có thể trả kết quả riêng. Thêm metadata delivery tối thiểu cho invitation đã được gửi thư, không lưu workbook, raw token, hoặc batch history.

## Quyết định thiết kế

### Frontend

- Tạo một dialog lớn có bốn bước Upload, Review, Confirm, Results ngay trong trang Invitations; giữ form mời đơn và bảng hiện có.
- Dùng `xlsx` hiện có để đọc `.xlsx` trên browser. Tải template `.xlsx` bằng cùng thư viện, gồm cột Email/Role và validation dropdown STUDENT/TEACHER. Trước khi phát hành, xác minh chính xác package version đang cài và báo cáo audit bảo mật; nâng cấp chỉ khi bản hiện tại có advisory ảnh hưởng trực tiếp, giữ thay đổi nhỏ.
- Chuẩn hóa email bằng trim + lowercase trước khi gửi. Bỏ hàng hoàn toàn trống. Header Email là bắt buộc, Role tùy chọn. Không chấp nhận công thức làm dữ liệu email/role. Validate format/role ở client và server.
- Review hỗ trợ lọc, inline edit, remove row, default role (chỉ điền ô trống), Apply to all có xác nhận ghi đè, revalidate. Duplicate email cùng role giữ dòng đầu; khác role đánh conflict và chặn gửi đến khi sửa/xóa.
- Không lưu workbook hay nội dung import vào backend/local storage. Modal có focus management, keyboard use, responsive states; dùng Ant Design đang có và CSS transition nhỏ, không thêm animation dependency.
- Confirm khóa double-click, gọi validation server mới nhất, rồi xử lý eligible rows tuần tự bằng `invitationService.inviteMember`. Sau timeout/response mơ hồ, tra invitation theo email trước khi quyết định retry. Có progress từ số request hoàn thành thực tế, không giả lập trạng thái.
- Results giữ dữ liệu trong state dialog cho tới khi đóng; endpoint ADMIN-only `POST /profile/invitations/bulk/delivery-status` đọc delivery state theo tối đa 2,000 invitation IDs để cập nhật trạng thái async. Retry lỗi invitation bằng request create sau khi query lại server, retry delivery qua endpoint chuyên biệt. Export workbook dùng text cells, escape giá trị bắt đầu `=`, `+`, `-`, `@`, tab hoặc CR; failed export giữ Email/Role để import lại và parser bỏ qua các cột kết quả đã xuất.

### Backend và API

- Giữ `POST /profile/invitations` là nguồn nghiệp vụ tạo invitation, Keycloak account/role, invitation record và audit; không tạo bản sao logic trong batch service.
- Thêm `POST /profile/invitations/bulk/validate` admin-only, nhận danh sách nhỏ gồm row/email/role; response theo dòng `ELIGIBLE`, `SKIPPED`, `INVALID` hoặc `CONFLICT`, mã lỗi ổn định và không mutation. Giới hạn số phần tử và request bytes để chống lạm dụng; mức cụ thể là kỹ thuật, không phải cấu hình nghiệp vụ.
- Validation tra profile account theo email ignore-case, pending invitation và expiry. Accepted + active account là skipped. Pending còn hạn là skipped. Pending hết hạn và revoked đủ điều kiện mời lại; normalized email được dùng nhất quán.
- `createInvitation` vẫn kiểm tra eligibility ở thời điểm mutation. Dùng khóa giao dịch theo normalized email trên PostgreSQL để serialize hai request cùng email; lỗi duplicate trở thành outcome có thể báo theo dòng. Phải xác minh transaction manager và cơ chế lock hiện có trước code.
- Từng POST single là một transaction riêng, để một lỗi không rollback dòng khác. Nếu identity đã tạo nhưng role assignment hoặc persistence thất bại, xóa chỉ identity vừa tạo bởi call hiện tại nếu chắc chắn chưa được dùng; nếu không thì trả lỗi minh bạch và audit phần trạng thái không nhất quán. Không xóa user tồn tại trước đó.

### Email delivery và retry

- Thêm delivery state `QUEUED`, `SENT`, `FAILED`; dữ liệu cũ không có trạng thái được expose là `UNKNOWN`. Lưu attempt ID và error code an toàn; không lưu exception body chứa thông tin nhạy cảm. Lưu `sentAt` nếu cần để hỗ trợ list.
- Giữ `IEmailService.sendHtmlEmail` nguyên signature cho callers hiện tại. Tạo extension nhỏ cho invitation delivery: lưu QUEUED/attempt trước khi submit tác vụ async, gọi lại cơ chế gửi hiện tại, sau completion cập nhật SENT/FAILED chỉ nếu attempt ID vẫn là mới nhất. SMTP FAILED không rollback invitation. SENT nghĩa SMTP chấp nhận gửi, không chứng minh inbox nhận thư.
- Thêm endpoint admin-only `POST /profile/invitations/{id}/retry-email`. Với invitation pending còn hạn và email FAILED/UNKNOWN, tạo raw token mới, thay hash cũ rồi gửi link; token chỉ tồn tại trong bộ nhớ tác vụ và token cũ mất hiệu lực. Nếu pending đã hết hạn, endpoint retry email chuyển invitation sang expired/reissued với expiry mới và token mới. ACCEPTED/REVOKED bị từ chối. Retry không tạo lại Keycloak account hay invitation.
- Chống callback cũ ghi đè bằng attempt ID. API resend cũ giữ backward compatibility và dùng cùng state machine: pending còn hạn retry mail; pending hết hạn reissue token; EXPIRED reissue; ACCEPTED/REVOKED reject.
- Các lời mời cũ không thể biết trạng thái SMTP trước đây, vì vậy trả UNKNOWN. Không tự suy SENT từ PENDING.

### Audit, privacy, compatibility

- Mỗi mutation invitation hiện tại tiếp tục tạo audit event; thêm correlation ID dùng chung cho import tại frontend nếu hỗ trợ, lưu per invitation actor/time/id/outcome/error code. Endpoint validation không tạo invitation audit event nhưng không log danh sách email. Không ghi raw token, password, SMTP details, hoặc workbook.
- Không đổi global role, endpoint acceptance, API response đơn lẻ theo cách phá callers. Bổ sung delivery fields là additive. Tất cả route bulk/retry yêu cầu ADMIN; kiểm tra gateway active-user filter và profile security rules.

## Rủi ro và xác minh bắt buộc

- Phải xác định cơ chế schema update của profile DB trước khi thêm cột/index; không chạy migration lên database đang dùng thật. Schema trong `profile-db.sql` có thể là bản khởi tạo chứ chưa chắc là migration runtime.
- `@Async` exception hiện không trả về caller; delivery callback cần xử lý cả lỗi runtime từ SMTP và restart trong lúc gửi. Không có durable queue, nên trạng thái QUEUED tồn tại qua process crash có thể cần được hiển thị là chưa xác định/retryable.
- PostgreSQL advisory lock chỉ an toàn nếu giữ trong transaction đúng datasource và mọi lời mời đi qua cùng đường code. Xác minh concurrent test và các caller hiện có.
- `xlsx@0.18.5` cần kiểm tra advisory/version trước khi quyết định nâng; tránh update lockfile không liên quan.

## Không triển khai

Không có worker/queue/batch history, upload storage, Excel macro execution, role ADMIN trong file, full profile data, thay flow acceptance, thay invitation thành class membership, hay thay đổi các module ngoài admin frontend/profile-service trừ khi contract/auth bắt buộc.
