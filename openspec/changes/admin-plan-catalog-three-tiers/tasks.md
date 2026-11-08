# Tasks

## 1. Backend catalog contract

- [x] 1.1 [A] Giới hạn publish ở đúng FREE/PRO/PREMIUM, bắt buộc từng tier đúng một lần; ép FREE amount=0, active=true, visible=true và validates các paid plan. Bổ sung unit tests cho valid catalog, thiếu/duplicate/unsupported tier và FREE invariants; chạy `./mvnw.cmd -Dtest=PlanCatalogVersionStoreTest,AdminPlanCatalogControllerTest test` trong payment-service.
- [x] 1.2 [A] Đảm bảo public plan read trả FREE/PRO/PREMIUM khi active/visible và bỏ ENTERPRISE/hidden/inactive; cập nhật test public catalog và API document `docs/payment-service/ADMIN_CATALOG_CONTRACT.md`, xác minh test cùng nội dung contract.
- [x] 1.3 [A] Bổ sung regression tests chứng minh order snapshot và entitlement kỳ hiện tại không đổi sau khi catalog publish, còn kỳ mới dùng quyền lợi mới; chạy test liên quan trong payment-service.

## 2. Admin frontend

- [x] 2.1 [A] Mở rộng frontend type và validation để chấp nhận chính xác ba tier, kiểm tra mỗi tier đúng một lần, FREE bất biến giá/trạng thái/visibility; thêm kiểm thử logic nếu test harness hiện có hỗ trợ.
- [x] 2.2 [A] Thay form PRO riêng bằng cards render theo catalog, chỉnh benefit FREE và đầy đủ trường PRO/PREMIUM; bảo toàn load/edit/publish/conflict/history, thống kê hidden plans tính cả PRO/PREMIUM; xác minh lint/typecheck/build của admin frontend.
- [x] 2.3 [A] Cập nhật styling responsive, hover/focus/reduced-motion để đồng bộ màn hình admin; xác minh build và kiểm tra UI ở desktop và mobile.

## 3. Integration verification

- [x] 3.1 [A] Chạy payment tests liên quan và admin frontend lint/typecheck/build, kiểm tra diff/status submodules; ghi PASS/FAIL/NOT RUN và bàn giao contract đồng bộ.
