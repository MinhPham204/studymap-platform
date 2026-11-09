# Spec Delta

## Purpose

Bảo đảm nội dung văn bản học sinh nộp không thể chứa mã hoặc thành phần chủ động gây hại cho giáo viên và học sinh khi được hiển thị, bất kể bài nộp được gửi qua giao diện hay gọi API trực tiếp, mà vẫn giữ nguyên định dạng văn bản hợp lệ.

## ADDED Requirements

### Requirement: Làm sạch nội dung văn bản bài nộp khi lưu
Khi học sinh nộp văn bản, hệ thống SHALL lưu bản đã được làm sạch theo danh sách thẻ và thuộc tính cho phép, và MUST NOT lưu hay trả về thẻ script, iframe, form, style, ảnh, thuộc tính xử lý sự kiện hoặc URL thực thi được.

#### Scenario: Mã chủ động bị loại
- **WHEN** học sinh nộp `<p>Bài làm</p><script>steal()</script><img src=x onerror=steal()>`
- **THEN** nội dung lưu và trả về chỉ còn `<p>Bài làm</p>`

#### Scenario: Gọi API trực tiếp
- **WHEN** học sinh gửi `textContent` chứa `onclick` hoặc `javascript:` bằng cách gọi API mà không qua trình soạn thảo
- **THEN** các thuộc tính và liên kết đó bị loại khỏi dữ liệu lưu, giống như khi qua giao diện

#### Scenario: Định dạng hợp lệ được giữ
- **WHEN** học sinh nộp đoạn văn có đậm, nghiêng, gạch chân, danh sách, tiêu đề, trích dẫn, bảng và căn lề
- **THEN** nội dung hiển thị sau khi lưu giống nội dung đã nhập

### Requirement: Giữ lại phần chữ khi loại thẻ
Khi loại một thẻ không được phép, hệ thống SHALL giữ lại văn bản học sinh đã viết bên trong thẻ đó, trừ thẻ script và style mà nội dung bên trong MUST bị loại hoàn toàn. Chữ còn lại sau khi loại thẻ MUST NOT chứa thẻ hay thuộc tính chủ động.

#### Scenario: Thẻ không được phép nhưng chứa chữ
- **WHEN** học sinh nộp `<font color="red">Kết quả</font>`
- **THEN** văn bản "Kết quả" vẫn có trong bài nộp

#### Scenario: Chữ nằm trong script
- **WHEN** học sinh nộp `<script>alert(1)</script>Xong`
- **THEN** bài nộp chỉ còn "Xong"

### Requirement: Giới hạn thuộc tính style và liên kết
Hệ thống SHALL chỉ giữ thuộc tính style khi nó là căn lề văn bản và SHALL chỉ giữ liên kết dùng giao thức http, https hoặc mailto; mọi liên kết ngoài hệ thống MUST được đánh dấu mở an toàn (không chuyển quyền, không gửi referrer).

#### Scenario: Lớp phủ toàn màn hình
- **WHEN** nội dung có `style="position:fixed;inset:0;z-index:99999"`
- **THEN** thuộc tính style đó bị loại

#### Scenario: Căn lề
- **WHEN** nội dung có `style="text-align: center"`
- **THEN** căn lề được giữ

#### Scenario: Liên kết ngoài
- **WHEN** nội dung có `<a href="https://example.org">`
- **THEN** liên kết được giữ và có thuộc tính mở an toàn; liên kết `javascript:` và `data:` bị loại bỏ phần href

### Requirement: Nội dung đã lưu từ trước cũng được trả về sạch
Khi trả bài nộp cho giáo viên hoặc học sinh, hệ thống SHALL áp dụng cùng quy tắc làm sạch lên nội dung văn bản, kể cả bản ghi lưu trước khi change này có hiệu lực, và MUST NOT thay đổi dữ liệu lưu chỉ vì một lần đọc.

#### Scenario: Bản ghi cũ chứa mã chủ động
- **WHEN** giáo viên mở bài nộp lưu trước đây có chứa `<img onerror=…>`
- **THEN** response không chứa thuộc tính `onerror`, và bản ghi trong cơ sở dữ liệu không bị sửa bởi lần đọc này

#### Scenario: Cả hai đường đọc
- **WHEN** giáo viên xem danh sách bài nộp hoặc học sinh xem bài của mình
- **THEN** cả hai response đều có nội dung đã làm sạch

### Requirement: Giới hạn độ dài nội dung nộp
Hệ thống SHALL từ chối bài nộp có `textContent` dài hơn giới hạn cấu hình bằng lỗi validation hiện có, trước khi lưu và trước khi làm sạch.

#### Scenario: Vượt giới hạn
- **WHEN** học sinh gửi `textContent` dài hơn giới hạn
- **THEN** yêu cầu bị từ chối với lỗi validation và không có bản ghi nào được tạo hoặc sửa

#### Scenario: Đúng giới hạn
- **WHEN** `textContent` có độ dài bằng giới hạn
- **THEN** bài nộp được chấp nhận

### Requirement: Bài nộp không rỗng sau khi làm sạch
Hệ thống SHALL từ chối bài nộp có `textContent` mà sau làm sạch không còn văn bản hiển thị, trừ khi bài nộp có file đính kèm hợp lệ.

#### Scenario: Chỉ có mã chủ động
- **WHEN** học sinh nộp `<script>x()</script>` và không đính kèm file
- **THEN** yêu cầu bị từ chối với lỗi validation

#### Scenario: Có file đính kèm
- **WHEN** học sinh nộp `<script>x()</script>` kèm một file hợp lệ
- **THEN** bài nộp được chấp nhận với nội dung văn bản rỗng và file được giữ

### Requirement: Quyền, trạng thái và lịch sử bài nộp không đổi
Việc làm sạch MUST NOT thay đổi quyền nộp/xem, trạng thái chấm, số lần làm lại, thời hạn hoặc liên kết bài nộp với phiên bản và lần giao; chỉ nội dung văn bản bị ảnh hưởng.

#### Scenario: Nộp lặp và làm lại
- **WHEN** học sinh nộp lần hai hoặc làm lại theo yêu cầu làm lại
- **THEN** các quy tắc nộp lặp, vòng làm lại, allocation và phiên bản hoạt động như trước và nội dung mới cũng được làm sạch

#### Scenario: Nộp ngoài thời hạn
- **WHEN** học sinh nộp khi cửa sổ nộp đã đóng
- **THEN** yêu cầu bị từ chối với lỗi hiện có, không phụ thuộc nội dung

### Requirement: Backfill dữ liệu cũ có kiểm soát
Hệ thống SHALL cung cấp thao tác riêng để làm sạch các bản ghi bài nộp đã lưu. Thao tác MUST mặc định chỉ báo cáo số bản ghi sẽ thay đổi mà không ghi, và MUST chỉ ghi khi người vận hành bật cờ ghi riêng; thao tác MUST NOT tự chạy khi dịch vụ khởi động nếu chưa được bật.

#### Scenario: Chạy thử
- **WHEN** backfill chạy ở chế độ mặc định trên dữ liệu có 3 bản ghi chứa mã chủ động
- **THEN** báo cáo nêu 3 bản ghi sẽ đổi và không bản ghi nào bị sửa

#### Scenario: Chạy ghi, chạy lại
- **WHEN** backfill chạy ở chế độ ghi hai lần liên tiếp
- **THEN** lần đầu sửa các bản ghi cần sửa, lần hai báo cáo 0 bản ghi cần đổi

#### Scenario: Không bật
- **WHEN** dịch vụ khởi động mà cấu hình backfill chưa bật
- **THEN** không có bản ghi nào bị đọc hay ghi bởi backfill
