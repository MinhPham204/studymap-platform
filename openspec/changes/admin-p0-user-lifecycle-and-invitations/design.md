# Design

## Context

Xem `proposal.md` và ba spec delta. Profile `GET /users` hiện không có `@PreAuthorize`, lọc email/vai trò nhưng không lọc trạng thái và `UserEmailResponse` thiếu `status`, `role`, `joinAt`; response page thiếu `totalPages/pageSize` ở nhánh danh sách. `PATCH /users/remove/{id}` nhận DB id, disable Keycloak, rồi mới đặt `REMOVED`. Invitations đã có server pagination, email/status filters và page metadata; admin UI hiện chỉ gọi trang 0, size 10 và không đưa status filter.

Keycloak logout làm mất SSO session nhưng các access token đã phát hành còn có thể được chấp nhận tới khi hết hạn. Gateway hiện xác thực chữ ký JWT rồi forward. Hocuspocus kết nối trực tiếp và chỉ xác thực ở `onAuthenticate`, trong khi editor socket có thể tiếp tục gửi cập nhật sau khi mở. Vì yêu cầu là chặn ngay cả phiên/token đang dùng, chỉ disable Keycloak là chưa đủ.

## Goals / Non-Goals

**Goals:**
- Dùng một định danh `userId` nhất quán từ admin list/detail/deactivate.
- Chặn mọi request HTTP qua Gateway cho user không còn `ACTIVE` và ngăn/đóng kết nối Hocuspocus sau khi vô hiệu hóa hoàn tất.
- Bảo vệ admin tự thao tác và admin `ACTIVE` cuối cùng.
- Lưu audit bền vững, hiển thị danh sách/lọc server đúng tổng, và dùng giao diện admin nhất quán MeMap.

**Non-Goals:**
- Khôi phục tài khoản, đổi role, xóa hồ sơ, phân quyền admin chi tiết theo permission.
- UI/browser visual test; change chỉ yêu cầu kiểm chứng logic/API, lint/type-check/build và OpenSpec.

## Decisions

1. **Tách admin API khỏi user self-service.** Thêm admin endpoints trong `profile-service` cho list/detail/deactivate/audit, bảo vệ từng endpoint bằng `hasAuthority('ADMIN')`. Danh sách sử dụng `userId` làm định danh công khai, lọc theo role/status/email ở database, giới hạn `size`, sắp xếp ổn định theo `joinAt` rồi `userId`, trả đủ `currentPage/totalPages/pageSize/totalElements`. Không đổi hình dạng endpoint user hiện hữu đang được learner/teacher dùng.

2. **Vô hiệu hóa theo Keycloak userId với chặn tự thân/admin cuối cùng.** Kiểm tra target theo `userId`, role/status và actor. Từ chối actor trùng target hoặc nếu target là admin `ACTIVE` cuối cùng. Dùng khóa/transaction phù hợp trong Profile để chống hai request đồng thời cùng xóa hai admin cuối. Thực hiện disable identity, cập nhật Profile `REMOVED` và ghi audit với kết quả có thể đối soát; không báo thành công nếu một bước bắt buộc thất bại. Không expose Keycloak admin credentials cho frontend.

3. **Kiểm tra trạng thái tại đường xác thực.** Gateway dùng `sub` JWT để kiểm tra trạng thái với Profile trước khi forward request bảo vệ; `REMOVED`/`BANED` trả `403`. Chọn truy vấn authoritative không cache dài để token cũ bị chặn ngay; nếu Profile không sẵn sàng, fail closed cho các route bảo vệ. Các endpoint public/login/bootstrap được liệt kê tường minh và không được biến thành lối đi vào dữ liệu bảo vệ. Hocuspocus kiểm tra trạng thái ở auth và nhận sự kiện vô hiệu hóa qua Redis Pub/Sub để đóng socket hiện hành của user; sau khi nhận sự kiện, socket không được ghi tiếp. Rà SSE notification và chấm dứt stream của user khi nhận cùng sự kiện.

4. **Audit trong Profile DB.** Thêm bản ghi audit append-only gồm actor `sub`, target `userId`, thời điểm, trạng thái trước/sau, action và outcome/mã lỗi an toàn. Không lưu bearer token, credential, token invitation hoặc dữ liệu nhạy cảm ngoài cần thiết. Audit cho kết quả thất bại/không nhất quán để hỗ trợ đối soát; UI chỉ cho admin xem theo target.

5. **Dùng API invitation hiện hữu.** Giữ route và query `GET /invitations?page&size&status&email`; nối state server pagination/filter vào UI. Các thao tác create/resend/revoke tiếp tục dùng response và lỗi backend. Không đưa token mời vào list/audit. Sửa API mapper/service nếu email gửi lỗi hiện để lại bản ghi như đã gửi; kiểm tra persistence behavior trước khi chọn transaction/outbox.

6. **UI theo rule MeMap qua Ant Design.** Ánh xạ semantic màu, chữ, border, focus và hover vào `ConfigProvider`, dùng DM Sans cho UI theo rule đang có; không áp palette mới. Bảng, menu, card và action có hover nhẹ; action luôn nhìn thấy, focus-visible/keyboard tương đương, danger có confirm, trạng thái loading/empty/error/disabled rõ. Không yêu cầu browser/screenshot UI test.

7. **Không tự áp C.** Owner là người thực hiện full-stack change; không yêu cầu B/C review theo yêu cầu chủ dự án. Mỗi nhóm task vẫn có kiểm tra API/security/build phù hợp. Cuối change tạo `IMPLEMENTATION_REPORT.md` trong thư mục change.

## Risks / Trade-offs

- [Profile query mỗi request tăng độ trễ và làm Profile thành dependency trên đường Gateway] → giữ response nhỏ, timeout ngắn, fail closed; đo/kiểm tra latency cục bộ và không cache trạng thái active lâu.
- [Profile hoặc Redis lỗi giữa disable, audit và socket eviction] → không trả thành công sớm; ghi outcome, retry event idempotent và kiểm tra API + socket sau khi hoàn tất.
- [Hai admin bị disable đồng thời] → serialize kiểm tra admin cuối cùng và cập nhật bằng transaction/lock; kiểm thử cạnh tranh.
- [Thay đổi theme có thể xung đột Ant Design mặc định] → cấu hình token component tập trung, giữ nội dung và bố cục hiện tại, xác minh lint/build.

## Migration Plan

Không cần migrate dữ liệu nghiệp vụ hiện có. Tạo bảng audit và index bằng cơ chế schema hiện hữu của Profile, kiểm tra tạo lặp an toàn ở môi trường test. Triển khai Profile status endpoint trước Gateway và Hocuspocus consumer; sau đó bật status guard, rồi cập nhật admin UI. Nếu rollback UI, giữ endpoint/API. Nếu phải rollback auth guard, không được coi user đã disable là có thể truy cập; khôi phục chỉ bằng cách phục hồi guard hoặc xử lý trạng thái identity/Profile nhất quán. Không chạy migration/seed trên DB thật.
