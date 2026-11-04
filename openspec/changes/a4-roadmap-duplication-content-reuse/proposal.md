# Proposal: A4 roadmap duplication and reusable content

## Why

A4 cần cho giáo viên tái sử dụng roadmap và bài học mà không làm đổi lớp/kết quả cũ ngoài ý muốn. Code hiện đã có API/UI nhân bản, Content Library, asset usage, patch attachment/placement và publish diff; change này đối chiếu hợp đồng hiện có, khép các khoảng trống và thống nhất luồng xác nhận tác động.

## What Changes

- Hoàn thiện nhân bản từ Published hiện hành hoặc checkpoint Draft đã lưu thành roadmap độc lập, với Draft riêng và Published rỗng ban đầu; giáo viên Publish chủ động. Không sao chép allocation, membership, progress, attempt hoặc submission.
- Hoàn thiện thư viện Quiz/Assignment/Flashcard dùng lại: asset tạo trong roadmap/node xuất hiện ở thư viện; sửa asset đã dùng bằng bản sao ID mới; giáo viên xem danh sách nơi dùng và xác nhận từng nơi thay trong Draft, Published hiện hành hoặc placement một allocation.
- Cấp quyền tham chiếu file hợp lệ cho roadmap đích mà không sao chép bytes; thu hồi theo tham chiếu hiện hành. Hiển thị preview tác động trước khi thay/Publish; publish event/diff và notification chỉ nêu thay đổi có bằng chứng, không lộ đáp án hay dữ liệu lớp khác. Node bị xóa phải buộc giáo viên chuyển placement sang node hợp lệ hoặc gỡ placement, đồng thời giữ evidence cũ.
- Tài liệu và kiểm tra phù hợp cho API/UI/permission/idempotency. Không tạo full Published graph history/picker/restore.

## Capabilities

### New Capabilities

- `roadmap-duplication`: Bản sao roadmap độc lập từ Published hiện hành hoặc Draft checkpoint.
- `reusable-learning-assets`: Thư viện và thay asset theo nơi dùng đã chọn.
- `roadmap-change-impact`: Preview tác động, reconciliation placement và event/diff/thông báo.

### Modified Capabilities

Không đổi hợp đồng Draft/Published cốt lõi; nếu apply phát hiện yêu cầu mới so với main spec, bổ sung delta tương ứng trước code.

## Impact

A4 / F04–F05 / Phase 2; owner chính A. Hợp đồng B về asset/attempt/submission và C về allocation/placement là đầu vào tích hợp; theo yêu cầu chủ dự án, change này **không cần B hoặc C review**. Repo dự kiến: `roadmap-service`, `storage-service`, `memap-frontend`, `docs`, OpenSpec root; notification-service chỉ khi event contract thực tế thiếu. Phụ thuộc A1/A2, B2, C2, D16/D17 CONFIRMED. D01–D07/D14/D15 còn OPEN không được tự quyết trong change này. Giao diện bắt buộc theo typography/color rules và component hiện có, đẹp, rõ, nhất quán toàn đồ án, ưu tiên hover; không chạy UI test. Sau khi hoàn thành task bắt buộc có file báo cáo. Không seed/reset DB, không xóa legacy writer, không archive khi chưa được yêu cầu.
