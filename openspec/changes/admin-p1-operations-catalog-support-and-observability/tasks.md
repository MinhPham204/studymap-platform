# Tasks

Owner chính: người thực hiện change admin full-stack, chịu trách nhiệm API/UI/tích hợp/bàn giao. Theo quyết định chủ dự án, không cần B hoặc C review; hoàn thành task và báo cáo là đủ. Đối chiếu contract Payment/Roadmap/Storage với code và owner service khi cần tích hợp. Mọi giao diện bắt buộc đồng nhất với rule MeMap, hoàn thiện chỉn chu, đẹp mắt, dễ đọc; ưu tiên hover cùng focus/active/keyboard/responsive. Không chạy UI/browser/screenshot test; dùng code review, typecheck/lint/build và backend tests phù hợp. Chỉ đánh dấu checkbox sau khi hoàn thành và kiểm chứng đúng yêu cầu.

## 1. Hợp đồng và catalog Payment

- [x] 1.1 [Phase 0/admin P1] Đối chiếu `payos-payment-integration` với code `payment-service`: public catalog, create-order snapshot, order/payment statuses, indexes và rollback; ghi hợp đồng đã ổn định trong `docs` bằng ví dụ DTO và xác minh với test hiện có trên môi trường thử. Task catalog mutation phụ thuộc kết quả này.
- [x] 1.2 [Phase 0/admin P1] Trong `payment-service`, thêm catalog versioned/validation/optimistic concurrency và đường chuyển nguồn đọc từ cấu hình sang dữ liệu; phiên bản có hiệu lực ngay khi công bố. Xác minh publish hai lần đồng thời, giá/credit sai, restart và rollback phiên bản trên database thử; order cũ giữ snapshot.
- [x] 1.3 [Phase 0/admin P1] Thêm admin-only API tạo/công bố/ẩn catalog và API lịch sử before/after; public catalog/create-order cùng dùng phiên bản hiệu lực. Xác minh quyền, thay đổi hiển thị, PENDING order không đổi amount/quyền lợi, và tài liệu OpenAPI.
- [x] 1.4 [Phase 0/admin P1] Nối màn catalog trong `memap-admin-frontend` với form VND/thời hạn/quyền lợi/credit, confirm publish/ẩn và lịch sử; dùng token/component/typography/spacing MeMap, phân cấp thị giác đẹp và hợp lý, ưu tiên hover cùng focus/active/keyboard/loading/empty/error/disabled/responsive. Xác minh xử lý conflict, typecheck/lint/build và code review rule; không chạy UI test.

## 2. Giao dịch hỗ trợ

- [x] 2.1 [Phase 0/admin P1] Trong `payment-service`, thêm admin-only read APIs phân trang cho order/payment/subscription/credit ledger theo userId/orderCode/status, DTO allowlist và liên kết nguồn; xác minh total sau lọc, `REVIEW_REQUIRED`, privacy và trạng thái đối soát bằng backend tests.
- [x] 2.2 [Phase 0/admin P1] Thêm support case assignment/note/outcome không sửa order/payment/grant/balance, có actor và audit; xác minh hai admin nhận cùng case, quyền write, idempotency và ghi chú lỗi. Refund và financial override để change riêng.
- [x] 2.3 [Phase 0/admin P1] Tạo màn tra cứu giao dịch/case trong admin UI với phân trang server, trạng thái PENDING/REVIEW_REQUIRED, người xử lý và lỗi đối soát; áp dụng đầy đủ rule MeMap và hover/focus/active/keyboard/loading/empty/error/disabled/responsive. Xác minh quyền, typecheck/lint/build và code review giao diện; không chạy UI test.

## 3. Roadmap và Storage vận hành

- [x] 3.1 [Phase 0/admin P1] Trong `roadmap-service`, thêm admin-only metadata query phân trang theo owner/public-private/Draft-Published/updatedAt và resource counts phân biệt phiên bản; không trả node/file private. Xác minh filter/total, quyền từ chối, hai phiên bản và tài liệu API.
- [x] 3.2 [Phase 0/admin P1] Trong `storage-service` cùng hợp đồng tham chiếu từ `roadmap-service`, thêm usage/quota theo teacher/roadmap và cursor scan file lỗi/candidate mồ côi/UNKNOWN; không xóa file. Xác minh file dùng chung, Published/evidence cũ, nguồn tham chiếu lỗi và quyền info/access/download theo A3.
- [x] 3.3 [Phase 0/admin P1] Nối màn roadmap/storage admin với search/filter, metadata/detail được phép, quota và danh sách candidate; không có nút mở private content hoặc xóa file. Áp dụng rule MeMap, hierarchy rõ, hover/focus/active/keyboard/loading/empty/error/disabled/responsive; xác minh typecheck/lint/build và code review quyền/giao diện, không chạy UI test.

## 4. Dashboard và audit

- [x] 4.1 [Phase 0/admin P1] Mỗi service sở hữu cung cấp metrics admin count/asOf/status cho user/invitation, roadmap, storage, payment và job errors có nguồn bền vững; thiếu nguồn trả UNAVAILABLE. Xác minh so total với list API tương ứng, quyền và tình huống một nguồn lỗi bằng backend tests.
- [x] 4.2 [Phase 0/admin P1] Thêm dashboard admin nhiều khối tải độc lập, thời điểm cập nhật và drill-down giữ filter; thiết kế đẹp, dễ quét và đồng nhất MeMap với hover/focus/active/keyboard/loading/empty/error/disabled/responsive. Xác minh typecheck/lint/build, lỗi một khối không làm mất khối khác và code review rule; không chạy UI test.
- [x] 4.3 [Phase 0/admin P1] Định nghĩa event audit allowlist rồi mở rộng audit P0 trong `profile-service` thành read projection idempotent từ writer/outbox ở service sở hữu mutation; không đọc DB chéo. Xác minh duplicate, event lỗi/đến muộn, actor/before-after đã lược secret và phân trang/quyền đọc trên môi trường thử.
- [x] 4.4 [Phase 0/admin P1] Nối màn audit admin với filter actor/target/action/time/outcome và detail trước/sau an toàn; ghi audit cho catalog, case và các mutation danh mục/nội dung đã có trong phạm vi được chốt. Áp dụng rule MeMap, hover/focus/keyboard và các trạng thái cần thiết; xác minh source coverage, typecheck/lint/build, code review giao diện và không lộ token/raw payload; không chạy UI test.

## 5. Tích hợp và bàn giao

- [x] 5.1 [Phase 0/admin P1] Đối chiếu API/backend trên môi trường thử giữa catalog công bố → order snapshot → support lookup, roadmap/storage metadata → dashboard và mutation → audit; ghi PASS/FAIL/NOT RUN từng kiểm tra. Không chạy UI/browser test, giao dịch payOS live hoặc migration DB thật.
- [x] 5.2 [Phase 0/admin P1] Sau khi toàn bộ task được thực hiện, bắt buộc tạo `IMPLEMENTATION_REPORT.md` trong change: mục tiêu, repo/file, hợp đồng/API/schema, lệnh và kết quả PASS/FAIL/NOT RUN, quyết định/giới hạn bàn giao; chạy `openspec validate --strict`, đối chiếu report với toàn bộ checkbox và chỉ khi đó đánh dấu task hoàn tất.

## Workflow follow-up

- Chỉ apply khi chủ dự án yêu cầu riêng; không tự commit, push, deploy, chạy migration live hoặc archive.




