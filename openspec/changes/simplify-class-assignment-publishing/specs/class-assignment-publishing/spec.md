# Spec Delta

## Purpose

Giáo viên soạn, lưu nháp và giao assignment trong phạm vi lớp hoặc nhóm đã chọn. Học sinh nhận bài theo đúng lần giao và lịch áp dụng.

## ADDED Requirements

### Requirement: Soạn assignment riêng trong lớp
Chủ lớp MUST có thể tạo, lưu và mở lại bản nháp assignment cho một allocation hợp lệ. Form SHALL hiển thị lớp, roadmap, đối tượng nhận, tiêu đề, hướng dẫn, cách nộp và hạn nộp tùy chọn. Bản nháp MUST chỉ xuất hiện cho người có quyền soạn.

#### Scenario: Lưu rồi tải lại
- **WHEN** giáo viên lưu nháp rồi tải lại Class assignments
- **THEN** bản nháp còn nội dung và hạn đã nhập, giáo viên tiếp tục soạn được, học sinh không thấy bài trong danh sách hoặc khi truy cập trực tiếp

#### Scenario: Đích giao trái quyền
- **WHEN** học sinh, giáo viên ngoài lớp hoặc người dùng gửi allocation thuộc lớp khác tạo hoặc mở bản nháp
- **THEN** hệ thống từ chối và không tiết lộ hoặc thay đổi bản nháp

### Requirement: Đăng và giao assignment trong một thao tác
Sau khi chủ lớp bấm **Đăng và giao**, hệ thống MUST xác nhận xuất bản thủ công và tạo lần giao cho đúng allocation. Thành công chỉ được báo khi bài, lần giao và hạn tùy chọn đã được lưu. Gửi lại cùng lần xác nhận MUST không tạo bài hoặc lần giao trùng.

#### Scenario: Giao một nhóm trong lớp
- **WHEN** giáo viên đăng bài cho allocation của nhóm A
- **THEN** học sinh thuộc nhóm A truy cập được bài theo lịch tại Class assignments và Bài tập của tôi, học sinh ngoài nhóm và lớp khác dùng cùng roadmap không thấy bài

#### Scenario: Hạn riêng của bài
- **WHEN** giáo viên giao bài có hạn hợp lệ
- **THEN** người học thấy hạn của riêng vị trí đó, các hoạt động và allocation khác giữ lịch hiện có

#### Scenario: Hạn sai hoặc đích giao không còn hợp lệ
- **WHEN** hạn không hợp lệ theo hợp đồng lịch lớp hoặc allocation hay nguồn Published không còn hợp lệ
- **THEN** hệ thống từ chối, form giữ nội dung để sửa và học sinh không thấy lần giao dở dang

#### Scenario: Phản hồi bị mất sau khi giao
- **WHEN** cùng thao tác đăng và giao được gửi lại với cùng dữ liệu
- **THEN** hệ thống trả về lần giao đã tạo với cùng định danh và cùng hạn, không tạo bản ghi mới

### Requirement: Dùng lại assignment đã xuất bản
Chủ lớp MUST có thể chọn một assignment hợp lệ từ thư viện và giao vào allocation đang mở. Hệ thống MUST kiểm tra quyền sử dụng và xác nhận xuất bản theo nghiệp vụ hiện hành.

#### Scenario: Chọn nguồn chưa xuất bản
- **WHEN** giáo viên chọn một asset chỉ nằm trong thư viện và chưa được xuất bản theo quy tắc hiện hành
- **THEN** hệ thống báo lý do và không tạo lần giao

### Requirement: Trạng thái assignment theo ngữ cảnh lớp
Class assignments SHALL biểu thị rõ bản nháp, bài đã giao riêng và bài đến từ Published chung. Các hành động SHALL phù hợp với trạng thái và quyền người dùng. Hệ thống MUST giữ nội dung đã được giao và bằng chứng bài nộp theo hợp đồng bất biến.

#### Scenario: Bài Published có cờ asset false
- **WHEN** bản Published hiện hành của roadmap chứa assignment có cờ visibility gốc là false
- **THEN** danh sách giáo viên hiển thị Published và vẫn có hành động xem bài nộp theo quyền, không đưa ra thao tác Hidden → Visible

#### Scenario: Cùng nội dung được dùng ở hai lần giao
- **WHEN** cùng một bài đã xuất bản được giao ở hai allocation và học sinh thuộc cả hai
- **THEN** học sinh thấy hai mục với đúng lịch của từng lần giao, bài nộp và điểm của từng mục độc lập
