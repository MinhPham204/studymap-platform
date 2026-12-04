# Proposal

## Why

Admin hiện phải tạo từng invitation thủ công, gây chậm khi chuẩn bị danh sách lớp hoặc demo. Change này bổ sung wizard import Excel có preview, xác nhận, xử lý từng dòng độc lập và kết quả có thể retry/export, đồng thời giữ tương thích với luồng invitation đơn hiện tại.

## What Changes

- Thêm nút `Import Users` và wizard 4 bước Upload, Review, Confirm, Results trên trang Invitations hiện có; hỗ trợ tải template `.xlsx`, sửa/xóa dòng, chọn role mặc định và áp dụng role cho toàn bộ danh sách có xác nhận.
- Kiểm tra file và dữ liệu ở frontend trước preview; thêm backend validation chỉ đọc và xác thực lại khi confirm.
- Tạo invitation độc lập theo từng dòng, bỏ qua account/invitation đang tồn tại theo quy tắc đã chốt, giữ thành công một phần và hiển thị tiến độ/kết quả.
- Theo dõi riêng vòng đời invitation và trạng thái email delivery, cho phép retry có chọn lọc mà không tạo user/invitation trùng; giữ và mở rộng endpoint đơn hiện có tương thích ngược.
- Xuất kết quả và hàng lỗi thành Excel an toàn; dùng audit hiện có, không lưu workbook gốc hay tạo batch history.

## Capabilities

### New Capabilities

- `admin-bulk-invitations`: Quy tắc import, validate, confirm, xử lý từng dòng, trạng thái delivery, retry và export cho invitation hàng loạt.

### Modified Capabilities

- Không có capability tương ứng trong `openspec/specs/`; capability `admin-invitation-management` chỉ tồn tại dưới change đã hoàn tất `admin-p0-user-lifecycle-and-invitations`.

## Impact

- **Task/owner/reviewer:** Phase 0, Admin Dashboard; owner nghiệp vụ chưa được phân công trong tài liệu tìm thấy; Codex thực hiện theo task người dùng giao, reviewer chưa được chỉ định. Không tự gán A/B/C.
- **Repositories:** `memap-admin-frontend`, `profile-service`; chỉ tác động `api-gateway` nếu xác minh cần chỉnh định tuyến hoặc authorization. OpenSpec root tại repository tổng. Không thêm microservice/worker/broker.
- **Tái sử dụng:** `invitationService.inviteMember`, `InvitationController`, `IInvitationService`/`InvitationService`, `InvitationRepository`, `Invitation`/DTO và audit publisher; parser `xlsx` đã có. Cần mở rộng tương thích ngược cho kiểm tra theo batch và email delivery. Không nhân bản nghiệp vụ tạo invitation.
- **Dependencies/contracts:** giữ `POST /profile/invitations`; mọi API bulk admin-only. Dữ liệu trong file chỉ gồm email/role. Không upload workbook. Không lưu token thô. D12 yêu cầu kiểm tra phiên bản parser trước khi tái sử dụng.
- **Giới hạn:** xử lý tuần tự đồng bộ, không có queue, worker, batch history hoặc hệ thống idempotency tổng quát. Không thay đổi global roles hay flow acceptance hiện tại.
