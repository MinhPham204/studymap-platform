# Tasks

## 1. Profile API và audit

- [x] 1.1 [Phase 0 follow-up; owner chưa chỉ định] Thêm thao tác admin-only Activate cho tài khoản `REMOVED`, đồng bộ Keycloak/Profile, audit success/failure, compensation và idempotence; kiểm tra bằng focused service/controller tests cho success, banned/unknown/unauthorized/repeat/Keycloak failure/Profile persistence failure.
- [x] 1.2 [Phase 0 follow-up; owner chưa chỉ định] Cập nhật OpenAPI và hướng dẫn lifecycle Profile về Activate, trạng thái được phép và audit; chạy `openspec validate admin-account-reactivation --strict` và review nội dung docs.

## 2. Admin UI

- [x] 2.1 [Phase 0 follow-up; owner chưa chỉ định] Thêm API client Activate và action status-aware trong User Management table/detail, confirmation dialog, tooltip/icon, pending guard/error messaging và cập nhật dữ liệu hiện tại giữ filter/search/page; xác minh bằng ESLint, type-check và build frontend phù hợp.

## 3. Tích hợp và bàn giao

- [x] 3.1 [Phase 0 follow-up; owner chưa chỉ định] Kiểm tra diff/API contract và chạy focused backend tests, frontend lint/type-check/build phù hợp; tạo `IMPLEMENTATION_REPORT.md` ghi lệnh PASS/FAIL/NOT RUN, giới hạn và xác nhận không dùng DB thật.
