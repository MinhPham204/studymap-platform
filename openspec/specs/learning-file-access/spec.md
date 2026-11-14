# learning-file-access Specification

## Purpose

Kiểm soát quyền truy cập file học tập theo nơi file đang được sử dụng, đồng thời bảo toàn file còn cần cho Published hoặc bằng chứng học cũ.

## Requirements

### Requirement: Nội dung và metadata file được cấp quyền theo tham chiếu
API xem, tải và đọc thông tin file MUST kiểm tra quyền trên `fileId` và ngữ cảnh tham chiếu hiện hành, không dựa chỉ vào việc biết ID hoặc đã đăng nhập. File chỉ thuộc Draft MUST chỉ cho người có quyền Draft truy cập.

#### Scenario: File riêng trong Draft
- **WHEN** người không có quyền sửa roadmap gọi API access, download hoặc info cho file chỉ thuộc Draft
- **THEN** API từ chối mà không trả nội dung hoặc metadata nhạy cảm

#### Scenario: Learner trong allocation
- **WHEN** learner còn là thành viên allocation tham chiếu roadmap có file trong Published hiện hành
- **THEN** learner mở, tải và đọc thông tin file đó theo quyền của allocation

#### Scenario: Người ngoài với roadmap riêng
- **WHEN** người không có quyền roadmap hay allocation yêu cầu file chỉ thuộc Published riêng
- **THEN** API từ chối cả access, download và info

### Requirement: File Published của roadmap public được đọc công khai
File đang được tham chiếu trong Published hiện hành của roadmap public MUST cho mọi người có thể xem roadmap public mở, tải và đọc thông tin cần thiết. Quyền công khai MUST không áp dụng cho file chỉ nằm trong Draft, dữ liệu lớp hoặc bài làm.

#### Scenario: Khách xem roadmap public
- **WHEN** khách yêu cầu file thuộc tài nguyên node trong Published hiện hành của roadmap public
- **THEN** API cho mở, tải và đọc thông tin file phục vụ hiển thị

#### Scenario: File chỉ có trong Draft của roadmap public
- **WHEN** khách yêu cầu file chỉ được thêm vào Draft của roadmap public
- **THEN** API từ chối

#### Scenario: Roadmap chuyển khỏi public
- **WHEN** roadmap không còn public
- **THEN** người ngoài không tiếp tục truy cập file chỉ nhờ quyền public trước đó

### Requirement: Gỡ tài nguyên không phá bằng chứng còn dùng
Gỡ tài nguyên khỏi Draft MUST chỉ gỡ tham chiếu; hệ thống MUST không xóa file vật lý khi file còn được Published hiện hành, snapshot bài làm cũ hoặc tham chiếu hợp lệ khác sử dụng.

#### Scenario: File còn ở Published
- **WHEN** giáo viên gỡ file khỏi Draft nhưng file vẫn thuộc Published hiện hành
- **THEN** file còn truy cập được theo quyền Published

#### Scenario: File còn trong bằng chứng cũ
- **WHEN** tài nguyên không còn trong Draft/Published nhưng file vẫn được snapshot bài làm cũ tham chiếu
- **THEN** file được giữ để người có quyền xem bằng chứng cũ truy cập

#### Scenario: Lỗi xóa storage
- **WHEN** thao tác dọn file thất bại ở storage hoặc metadata
- **THEN** hệ thống không báo dọn thành công và vẫn có thể đối chiếu/truy thử lại
