# Proposal

## Why

Admin P0 đã có tra cứu tài khoản nhưng chưa có công cụ vận hành catalog, giao dịch, roadmap, lưu trữ và sự cố. Các số đếm dashboard hiện không phản ánh toàn nền tảng; người hỗ trợ phải đi qua màn giáo viên và thiếu lịch sử ai đã can thiệp.

## What Changes

- Quản trị catalog PRO/gói nạp bằng VND: giá, thời hạn, quyền lợi, credit, hiển thị và lịch sử phiên bản. Order cũ tiếp tục dùng snapshot đã lưu; chỉ bắt đầu triển khai khi hợp đồng catalog/payment từ `payos-payment-integration` được đối chiếu và ổn định.
- Tra cứu có phân trang order, payment, subscription và credit ledger theo người dùng; hiển thị PENDING, lỗi đối soát, `REVIEW_REQUIRED`, người nhận xử lý và kết quả xử lý có audit. Không có nút cấp credit hoặc đánh dấu PAID thủ công nếu chưa có chính sách riêng.
- Tra cứu roadmap toàn nền tảng theo chủ sở hữu, public/private, Draft/Published, tài nguyên và thời điểm cập nhật. Nội dung riêng tư chỉ hiện theo chính sách và API backend được chốt; frontend role `ADMIN` không tự mở quyền.
- Giám sát dung lượng/quota, file lỗi và tham chiếu mồ côi theo giáo viên/roadmap; kiểm tra file theo quyền thực tế. Không tự xóa file.
- Dashboard vận hành dùng chỉ số server-side về tài khoản, lời mời, roadmap, lưu trữ, giao dịch cần xử lý và lỗi tác vụ nền, có thời điểm dữ liệu và drill-down tới danh sách nguồn.
- Nhật ký thao tác admin chung: actor, đối tượng, hành động, trước/sau đã lược thông tin nhạy cảm, thời điểm, kết quả/correlation ID; bao phủ tài khoản, catalog, danh mục, xử lý giao dịch và can thiệp nội dung khi thao tác tương ứng tồn tại.
- Mọi màn admin trong change bắt buộc theo rule giao diện MeMap hiện có: màu, typography, spacing, component và cấu trúc tương tác đồng nhất với toàn đồ án. Thiết kế phải chỉn chu, đẹp mắt, phân cấp thị giác hợp lý; ưu tiên hover nhưng vẫn có focus/active, thao tác bàn phím, loading/empty/error/disabled và responsive. Không yêu cầu kiểm thử giao diện/browser.
- Sau khi hoàn thành toàn bộ task, bắt buộc tạo `IMPLEMENTATION_REPORT.md` trong change, ghi repo/file đã sửa, API/schema, lệnh kiểm tra và PASS/FAIL/NOT RUN, giới hạn và bàn giao; đối chiếu report với checklist trước khi đánh dấu hoàn tất. Không tự archive/commit/deploy.

Ngoài phạm vi: refund/pay-out, tự động xử lý `REVIEW_REQUIRED` bằng quyền admin, xóa file mồ côi tự động, đọc/sửa roadmap riêng tư không có chính sách, analytics sản phẩm dài hạn. Refund thủ công cần change và chính sách riêng.

## Capabilities

### New Capabilities

- `admin-payment-catalog`: phiên bản catalog, quyền thay đổi, hiển thị và bất biến snapshot order.
- `admin-payment-support`: tra cứu và xử lý case giao dịch có kiểm soát.
- `admin-roadmap-overview`: tra cứu metadata roadmap toàn nền tảng với ranh giới riêng tư.
- `admin-storage-oversight`: theo dõi quota, file/tham chiếu lỗi và kiểm tra có quyền.
- `admin-operations-dashboard`: chỉ số vận hành có nguồn và thời điểm dữ liệu.
- `admin-action-audit`: nhật ký thao tác quản trị dùng chung và khả năng tra cứu.

### Modified Capabilities

Không sửa requirement của main specs hiện tại; `learning-file-access` tiếp tục sở hữu quyền mở/tải file thực tế.

## Impact

- **Task/owner:** Phase 0/admin P1, ngoài F01–F08. Người thực hiện change chịu trách nhiệm admin full-stack và ghép toàn luồng. Theo quyết định chủ dự án ngày 07/11/2026, không yêu cầu B hoặc C review; thực hiện task và báo cáo là đủ. Hợp đồng/ranh giới dữ liệu Payment, Roadmap và Storage vẫn cần đối chiếu với code và owner service khi tích hợp, không biến thành cổng review B/C.
- **Repo:** `memap-admin-frontend`, `payment-service`, `profile-service`, `roadmap-service`, `storage-service`, `api-gateway`, `docs`, OpenSpec root; có thể cần `notification-serice` cho chỉ số lỗi tác vụ nếu nguồn dữ liệu được chọn. Không truy cập DB chéo.
- **Tái sử dụng:** payOS order/payment/credit ledger và snapshot, Profile P0 list/audit, A3 file-access contract. **Cần sửa:** catalog cấu hình sang nguồn quản trị/versioned, API admin scoped, thống kê. **Cần thêm:** support case/audit chung, roadmap/storage metadata query và dashboard read models.
- **Phụ thuộc:** `payos-payment-integration` 32/32 task nhưng chưa archive/deploy; trạng thái task không chứng minh hợp đồng đã ổn định ngoài môi trường test. Trước catalog edit phải kiểm tra API/DTO/index/snapshot thực tế và chốt quy trình chuyển từ cấu hình sang dữ liệu. A3 resource đã archive; quyền file tiếp tục do service sở hữu. P0 admin cần được tích hợp ổn định.
- **Đã chốt với chủ dự án ngày 07/11/2026:** P1 chỉ xem metadata của roadmap private/Draft; `REVIEW_REQUIRED` chỉ có case assignment/ghi chú/kết luận hỗ trợ, không sửa trạng thái tài chính; phiên bản catalog hiệu lực ngay khi công bố.
- **Quyết định còn cần đối chiếu khi apply:** cách tính quota/file mồ côi; nguồn/độ trễ chỉ số lỗi nền; retention/audience của audit. Không suy diễn quyền nội dung riêng tư hoặc thao tác tài chính từ role `ADMIN`.
