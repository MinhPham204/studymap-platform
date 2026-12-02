# Spec Delta

## MODIFIED Requirements

### Requirement: Điều hướng chi tiết lớp
Chi tiết lớp SHALL tổ chức các khu vực Lộ trình, Học sinh & nhóm, Thông báo và Cài đặt thành điều hướng rõ ràng. Khu vực đang chọn SHALL được nhận biết bằng chữ và trạng thái. **Class assignments** SHALL là điểm vào chính để quản lý assignment của lần giao.

#### Scenario: Mở allocation
- **WHEN** người dùng chọn một roadmap được giao trong lớp
- **THEN** họ thấy liên kết mở roadmap/assignment và có thể mở phần chi tiết allocation gồm nội dung riêng lớp, lịch sử thay đổi và yêu cầu làm lại theo quyền hiện có

#### Scenario: Chuyển khu vực
- **WHEN** người dùng chọn một khu vực khác trong chi tiết lớp
- **THEN** nội dung tương ứng được hiển thị, tiêu điểm và trạng thái chọn được công bố cho người dùng bàn phím và trình đọc màn hình

#### Scenario: Truy cập lớp trái quyền
- **WHEN** người dùng không có quyền xem lớp hoặc một tác vụ của chủ lớp
- **THEN** UI không hiển thị hành động quản lý trái vai trò và lỗi truy cập từ server được trình bày rõ, không tiết lộ dữ liệu lớp khác

#### Scenario: Điểm vào giao assignment tập trung
- **WHEN** chủ lớp mở thẻ roadmap, rồi Class assignments của allocation
- **THEN** thẻ giữ một liên kết Class assignments và màn đích cung cấp cả tạo mới lẫn giao từ thư viện, còn các nút và bộ chọn assignment trùng lặp không xuất hiện ở thẻ và khu vực tạo/gắn hoạt động riêng lớp

#### Scenario: Điều khiển theo nhiệm vụ và trạng thái
- **WHEN** giáo viên mở form soạn, danh sách bài hoặc chi tiết hoạt động lớp
- **THEN** form soạn assignment không yêu cầu node hay công tắc visibility gốc, hành động không khả dụng theo quyền hoặc trạng thái không xuất hiện, và người dùng vẫn tìm được luồng Quiz, Flashcard, lịch và kết quả đang dùng
