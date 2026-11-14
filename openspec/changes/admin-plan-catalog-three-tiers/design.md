# Design

## Context

Xem proposal và spec. Frontend admin hiện chỉ render FREE note và một form PRO; service type chỉ khai báo FREE/PRO. Backend dùng catalog version trong MongoDB và đã snapshot order, đồng thời entitlement period lưu quota theo kỳ. Controller admin publish toàn snapshot.

## Goals / Non-Goals

**Goals:** dùng một editor dữ liệu động giới hạn ba enum tier; bắt buộc invariants FREE ở cả UI và backend; lịch sử và thống kê gồm đủ hai gói trả phí; public endpoint đồng bộ docs.

**Non-Goals:** không thêm Enterprise hoặc tạo plan; không đổi API payload, PayOS, ledger, chu kỳ subscription hay logic sử dụng tài nguyên.

## Decisions

- Giữ `POST /admin/catalog/versions` và `expectedSequence`; không thêm endpoint. Backend kiểm tra snapshot có đúng ba loại, không duplicate tier/code; FREE phải có amount 0, active=true, visible=true; PRO/PREMIUM cần giá và credit dương.
- Frontend lọc, sắp xếp ba tier theo thứ tự FREE, PRO, PREMIUM từ payload; fail rõ ràng nếu payload thiếu hoặc có tier ngoài hợp đồng để không vô tình publish catalog sai. Trường FREE amount/status/visibility khóa ở giao diện, benefits vẫn editable.
- Public list giữ bộ lọc active/visible và hỗ trợ PREMIUM; Enterprise vẫn không được công khai. Existing order snapshots và entitlement-period snapshots không bị sửa.
- Tái dùng style catalog hiện có, responsive cards, hover lift/shadow tinh tế, focus-visible và reduced-motion support.

## Risks / Trade-offs

- Catalog lịch sử cũ có thể không có PREMIUM hoặc FREE active/visible. Admin load cần chỉ ra lỗi và không cho publish đến khi baseline được sửa bằng quy trình admin; backend yêu cầu đúng contract từ publish trở đi.
- Các consumer legacy có thể hardcode tier PRO. Không đổi entitlement logic ngoài phạm vi; public plan DTO tiếp tục cùng shape.

## Migration Plan

Không có schema migration. Thay đổi đầu tiên phải publish snapshot qua admin sau khi xác nhận cấu hình PREMIUM hợp lệ. Rollback bằng publish một catalog version trước đó với dữ liệu tương đương; order/entitlement snapshot hiện có không đổi.
