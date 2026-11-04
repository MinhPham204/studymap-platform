# Proposal

## Why

Trang Content Library hiện đặt một form tạo chung và khối Activity destination tách khỏi asset. Cách này che khác biệt giữa Quiz, Assignment, Flashcard và buộc giáo viên chọn đích trước khi biết mình sẽ gắn nội dung nào.

## What Changes

- Hiển thị thư viện thành ba nhóm rõ ràng: Assignment, Quiz và Flashcard; mỗi nhóm có danh sách và tìm kiếm asset của loại đó.
- Bỏ form `Create in your library`. Mỗi nhóm có hành động tạo riêng, dùng biểu mẫu và bước biên soạn phù hợp với loại asset; asset tạo từ thư viện được lưu để dùng lại nhưng chưa tự gắn.
- Bỏ khối `Activity destination`. Giáo viên tìm và chọn asset trước, sau đó mở thao tác gắn ngay trên asset, chọn một node Draft hoặc một node Published thuộc allocation lớp mình quản lý, xem lại phạm vi và xác nhận.
- Thiết kế lại giao diện theo design system, typography, màu sắc và quy tắc tương tác hiện có của toàn dự án; ưu tiên phân cấp rõ, bố cục cân đối, chi tiết hoàn thiện và hover có chủ đích.
- Giữ quy tắc quyền, identity asset, Publish, placement riêng lớp, copy-on-edit và lịch sử kết quả. Không tự gắn asset mới, không gắn ở scope `ROADMAP` cho thao tác mới.

## Capabilities

### New Capabilities

Không có.

### Modified Capabilities

- `reusable-learning-content`: bổ sung hành vi nhóm thư viện theo loại, tạo theo từng loại và gắn từ asset được chọn.

## Impact

Owner chính A / A4, F04–F05, Phase 2. Theo yêu cầu chủ dự án, change này không yêu cầu B hoặc C review. Repo dự kiến `memap-frontend`; chỉ sửa `roadmap-service` nếu các API tạo hiện có chưa đáp ứng biểu mẫu riêng mà vẫn giữ hợp đồng quyền/asset. Phụ thuộc change `node-quiz-placement-and-library-opt-in` về catalog opt-in và attachment node; cần đối chiếu `refresh-content-library-ui` vì cùng sửa trang. Không cần kiểm thử giao diện bằng browser/screenshot; vẫn chạy kiểm tra code/build và kiểm thử logic phù hợp. Sau khi hoàn tất phải có file báo cáo bàn giao. Không tự quyết ngưỡng điểm, deadline hoặc quy tắc completion còn OPEN.
