# Spec Delta

## ADDED Requirements

### Requirement: Thư viện nhóm nội dung và tạo theo loại

Trang Content Library MUST trình bày Assignment, Quiz và Flashcard thành ba nhóm nhận biết được. Mỗi nhóm MUST cho giáo viên tìm asset thuộc loại đó và mở luồng tạo phù hợp với cấu trúc của loại asset. Asset tạo trực tiếp từ thư viện MUST được lưu để dùng lại và chưa được gắn tự động.

#### Scenario: Tạo Quiz từ nhóm Quiz
- **WHEN** giáo viên chọn tạo trong nhóm Quiz và hoàn tất thông tin Quiz hợp lệ
- **THEN** Quiz xuất hiện trong nhóm Quiz để tiếp tục biên soạn và chưa có attachment hoặc class placement mới

#### Scenario: Tạo Assignment hoặc Flashcard
- **WHEN** giáo viên chọn tạo trong nhóm Assignment hoặc Flashcard
- **THEN** giao diện mở biểu mẫu riêng của loại được chọn; asset tạo thành công xuất hiện đúng nhóm và chưa được gắn tự động

#### Scenario: Tìm kiếm trong nhóm
- **WHEN** giáo viên tìm theo tên trong một nhóm
- **THEN** kết quả chỉ gồm asset của loại đó mà giáo viên có quyền dùng và đã được liệt kê trong thư viện

### Requirement: Gắn từ asset đã chọn

Trang Content Library MUST bắt đầu thao tác gắn từ một asset cụ thể. Giáo viên MUST chọn node Draft hoặc node Published thuộc một allocation lớp mình quản lý, thấy rõ đích và phạm vi tác động, rồi xác nhận trước khi hệ thống tạo attachment hoặc placement.

#### Scenario: Gắn vào Draft
- **WHEN** giáo viên tìm và chọn asset, chọn node hợp lệ trong Draft của roadmap rồi xác nhận
- **THEN** Draft gắn đúng asset ID tại node đó; learner chỉ thấy thay đổi sau Publish

#### Scenario: Gắn riêng cho một lớp
- **WHEN** giáo viên chọn asset, allocation và node Published hợp lệ rồi xác nhận
- **THEN** chỉ allocation lớp được chọn nhận placement; Draft, Published chung và lớp khác không đổi

#### Scenario: Thiếu đích hoặc không còn quyền
- **WHEN** giáo viên chưa chọn node hợp lệ, hoặc quyền/đích thay đổi trước lúc xác nhận
- **THEN** hệ thống không tạo attachment hay placement và hiển thị lỗi có thể xử lý
