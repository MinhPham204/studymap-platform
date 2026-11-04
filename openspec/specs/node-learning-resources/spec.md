# node-learning-resources Specification

## Purpose

Quản lý tài liệu học tập theo từng node, giữ đúng metadata, thứ tự và trạng thái xuất bản để người học truy cập nội dung giáo viên đã giao.

## Requirements

### Requirement: Tài nguyên có metadata theo node
Người có quyền sửa Draft MUST thêm, sửa, gỡ và sắp thứ tự tài nguyên PDF, DOCX, ảnh, video, link hoặc tài liệu tham khảo tại node với định danh ổn định, nguồn file hoặc URL, loại, mục đích và cờ bắt buộc/tham khảo.

#### Scenario: Giáo viên sắp tài liệu
- **WHEN** người có quyền sửa thêm hai tài nguyên vào node và đổi thứ tự
- **THEN** Draft lưu metadata và trả đúng thứ tự mới sau khi tải lại

#### Scenario: Dữ liệu cũ chỉ có title và url
- **WHEN** Draft hoặc Published chứa tài nguyên node cũ chỉ có `title/url`
- **THEN** hệ thống vẫn hiển thị và cho mở theo quyền mà không tự gán cờ bắt buộc hoặc ID lịch sử giả

### Requirement: Learner đọc tài nguyên Published hiện hành
Màn học MUST hiển thị tài nguyên của node thuộc Published hiện hành theo allocation được phép, kèm loại, mục đích, cờ bắt buộc/tham khảo và thứ tự; thay đổi Draft MUST không làm thay đổi danh sách người học thấy.

#### Scenario: Hai lớp cùng roadmap
- **WHEN** hai allocation cùng tham chiếu một roadmap đã Publish
- **THEN** học sinh có quyền ở mỗi allocation thấy tài nguyên Published hiện hành của cùng node

#### Scenario: Giáo viên gỡ file ở Draft
- **WHEN** giáo viên gỡ tài nguyên khỏi Draft nhưng chưa Publish
- **THEN** learner vẫn thấy tài nguyên trong Published hiện hành

### Requirement: Preview hoặc tải theo định dạng
Người có quyền đọc MUST được xem trước định dạng được hỗ trợ; với định dạng không hỗ trợ preview, màn học MUST thông báo rõ và cung cấp tải file khi quyền tải hợp lệ.

#### Scenario: PDF và ảnh
- **WHEN** người có quyền mở tài nguyên PDF hoặc ảnh có preview được hỗ trợ
- **THEN** màn học hiển thị preview qua đường truy cập đã kiểm tra quyền

#### Scenario: DOCX không preview được
- **WHEN** người có quyền mở DOCX mà ứng dụng không hỗ trợ preview
- **THEN** màn học báo không thể xem trước và cung cấp thao tác tải xuống

#### Scenario: Liên kết ngoài
- **WHEN** tài nguyên là URL ngoài
- **THEN** màn học mở liên kết với nhãn nguồn và không coi đó là file nội bộ để tải qua storage

### Requirement: Giao diện tài nguyên có thể sử dụng và nhất quán
Editor và màn học tài nguyên MUST dùng quy tắc màu, typography và component hiện hành của Memap; thao tác chính MUST dùng được bằng bàn phím, có nhãn truy cập và trạng thái rõ trên màn hẹp lẫn màn rộng.

#### Scenario: Điều hướng không dùng chuột
- **WHEN** người dùng dùng bàn phím để thêm, sắp xếp hoặc mở tài nguyên
- **THEN** focus hiển thị rõ, thao tác có nhãn và trạng thái thành công/lỗi được thông báo

#### Scenario: Màn hẹp hoặc danh sách rỗng
- **WHEN** màn học hiển thị trên màn hẹp hoặc node chưa có tài nguyên
- **THEN** nội dung không tràn mất thao tác và trạng thái rỗng được giải thích rõ
