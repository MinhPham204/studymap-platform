# Spec Delta

## Purpose

Giúp người học tìm lại bài Community theo từ khóa trong tiêu đề và nội dung, không phân biệt dấu tiếng Việt, mà không lộ bài chưa công khai.

## ADDED Requirements

### Requirement: Tìm theo từ khóa không dấu
Danh sách bài MUST nhận một từ khóa tìm kiếm tùy chọn dài 2–100 ký tự. Hệ thống MUST chuẩn hóa từ khóa và nội dung (chữ thường, bỏ dấu, `đ` thành `d`) và trả các bài mà mọi từ trong từ khóa đều xuất hiện trong tiêu đề hoặc chữ của nội dung bài đang hiển thị. Tối đa 5 từ đầu tiên được dùng.

#### Scenario: Gõ không dấu
- **WHEN** người dùng tìm "lap trinh" và có bài tiêu đề "Học lập trình Java"
- **THEN** bài đó có trong kết quả

#### Scenario: Khớp trong nội dung
- **WHEN** người dùng tìm "đệ quy" và một bài có cụm "de quy" chỉ trong nội dung
- **THEN** bài đó có trong kết quả

#### Scenario: Mọi từ phải có
- **WHEN** người dùng tìm "java spring" và một bài chỉ có "java"
- **THEN** bài đó không có trong kết quả

#### Scenario: Thẻ HTML không bị tìm
- **WHEN** người dùng tìm "strong" và bài chỉ chứa thẻ `<strong>` chứ không có chữ "strong"
- **THEN** bài đó không có trong kết quả

#### Scenario: Ký tự đặc biệt
- **WHEN** người dùng tìm "c++ (array"
- **THEN** hệ thống tìm theo chữ, không lỗi và không diễn giải ký tự đặc biệt thành biểu thức

#### Scenario: Từ khóa không hợp lệ
- **WHEN** từ khóa dài 1 ký tự hoặc quá 100 ký tự
- **THEN** hệ thống trả lỗi dữ liệu không hợp lệ (400)

### Requirement: Phạm vi kết quả
Kết quả tìm kiếm MUST chỉ gồm bài công khai: đã duyệt, chưa xóa, chưa bị ẩn, với nội dung đang hiển thị. Tìm kiếm MUST kết hợp được với lọc topic, loại bài, sắp xếp và phân trang hiện có. Khách MUST tìm được như người đã đăng nhập.

#### Scenario: Bài chờ duyệt không xuất hiện
- **WHEN** bài khớp từ khóa đang chờ duyệt, bị từ chối, bị ẩn hoặc đã xóa
- **THEN** bài đó không có trong kết quả, kể cả với tác giả

#### Scenario: Bản sửa chờ duyệt
- **WHEN** tác giả sửa bài đã duyệt thêm chữ "kubernetes" và bản sửa chưa được duyệt
- **THEN** tìm "kubernetes" không trả bài đó; sau khi admin duyệt bản sửa thì có

#### Scenario: Kết hợp bộ lọc
- **WHEN** người dùng tìm "java" với topic "Java Backend" và loại Questions
- **THEN** kết quả chỉ gồm câu hỏi trong topic đó có chữ "java", phân trang theo tổng số bài khớp

### Requirement: Chỉ mục cho bài cũ
Bài có từ trước khi có tìm kiếm MUST không xuất hiện trong kết quả tìm kiếm cho tới khi được đánh chỉ mục, nhưng vẫn hiện bình thường trong feed. Tài khoản ADMIN MUST đánh chỉ mục được các bài còn thiếu; thao tác MUST lặp lại được an toàn, chỉ cập nhật bài còn thiếu, trả số bài đã cập nhật và được ghi audit. Người không phải ADMIN MUST bị từ chối.

#### Scenario: Đánh chỉ mục
- **WHEN** admin chạy đánh chỉ mục khi còn 26 bài chưa có chỉ mục
- **THEN** kết quả báo 26 bài đã cập nhật, và các bài này tìm được

#### Scenario: Chạy lại
- **WHEN** admin chạy lại ngay sau đó
- **THEN** kết quả báo 0 bài và không có bài nào bị đổi

#### Scenario: Không phải admin
- **WHEN** giáo viên gọi API đánh chỉ mục
- **THEN** hệ thống trả 403

### Requirement: Ô tìm kiếm trên giao diện
Tab Discussions MUST có ô tìm kiếm; kết quả MUST cập nhật sau khi người dùng ngừng gõ, quay về trang 1, giữ từ khóa trong URL để tải lại và chia sẻ được. Không có kết quả MUST hiện "No posts match your search" kèm nút xóa từ khóa. Lỗi tải MUST hiện lỗi và nút thử lại, không hiện như danh sách rỗng.

#### Scenario: Tải lại trang
- **WHEN** người dùng mở `/community?tab=discussions&q=java`
- **THEN** ô tìm kiếm có "java" và danh sách là kết quả tìm kiếm

#### Scenario: Xóa từ khóa
- **WHEN** người dùng xóa từ khóa
- **THEN** danh sách trở về feed đầy đủ ở trang 1
