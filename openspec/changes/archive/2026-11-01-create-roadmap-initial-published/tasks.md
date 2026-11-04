# Tasks

## 1. Hợp đồng khởi tạo F05

- [x] 1.1 [A/A1] Cập nhật quyết định D09 tại `docs/implementation-plan/DECISIONS.md` và hợp đồng Published/Draft liên quan: ngoại lệ Published trống khi Create, Publish cập nhật vẫn thủ công; kiểm tra tài liệu và delta spec khớp nhau.

## 2. Tạo ba trạng thái trong roadmap-service

- [x] 2.1 [A/A1] Trong `roadmap-service`, thêm khởi tạo Published baseline và Draft từ `RoadMap` đã lưu, cùng ID, metadata/category, graph rỗng và `basePublishEventId`; kiểm tra unit/service test đọc lại cả ba và identity khớp.
- [x] 2.2 [A/A1] Bảo đảm `RoadmapService.create` ghi ba bản trong một Mongo transaction và trả lỗi khi một insert thất bại; kiểm tra integration test rollback trên replica set thử, không chạy trên DB thật.
- [x] 2.3 [A/A1] Chuyển `ROADMAP_SHARED` dispatch ra sau commit hoặc outbox phù hợp, xác nhận không gửi khi transaction rollback và failure dispatch không biến dữ liệu đã commit thành trạng thái tạo dở; kiểm tra test dispatch/rollback.
- [x] 2.4 [A/A1] Kiểm tra quyền Create và đọc Draft/Published, graph rỗng, category, reload, Published không đổi khi Draft autosave; chạy test liên quan từ `roadmap-service`.

## 3. Tích hợp frontend

- [x] 3.1 [A/A1] Trong `memap-frontend`, đối chiếu `CreateRoadmapForm`, editor, `RoadmapItem` và Publish preflight với Published baseline; điều chỉnh thông báo lỗi Create và điều hướng nếu cần, kiểm tra scenario Create → editor → rời → mở lại.
- [x] 3.2 [A/A1] Kiểm tra Publish từ Draft sau Create dùng checkpoint đã xác nhận và cập nhật Published; chạy type-check và test frontend liên quan trong `memap-frontend`.

## 4. Đối chiếu và bàn giao

- [x] 4.1 [A/A1] Trên môi trường thử Mongo replica set, chạy luồng API/UI Create → GET Published/Draft → sửa Draft → Publish → reload, đối chiếu rollback khi lỗi và không có thông báo sai; ghi PASS/FAIL/NOT RUN và dữ liệu giả dùng kiểm tra.
- [x] 4.2 [A/A1] Bàn giao diff `roadmap-service`/`memap-frontend`/docs cho reviewer C; B/C review hợp đồng consumer khi cần. Ghi rõ roadmap legacy thiếu Published thuộc D15 OPEN, không coi là đã chuyển đổi.
