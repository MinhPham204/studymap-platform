# Spec Delta

## Purpose

Áp dụng entitlement upload hiện có cho mọi file vật lý do giáo viên tải lên, kể cả file dùng trong Content Library không gắn với roadmap, đồng thời không tính lại quota khi chỉ tạo thêm tham chiếu tới file đã có.

## ADDED Requirements

### Requirement: Mọi upload mới dùng quota UPLOAD của user
Storage SHALL kiểm tra và ghi nhận entitlement `UPLOAD` của owner theo kỳ cho mọi file object mới, bất kể request có `roadmapId` hay không. Upload SHALL NOT trừ Credit.

#### Scenario: Upload Illustration không có roadmapId
- **WHEN** giáo viên upload Illustration cho Quiz hoặc đáp án từ Content Library mà request không có `roadmapId`
- **THEN** Storage kiểm tra quota `UPLOAD` của user/kỳ hiện tại trước khi lưu object và ghi nhận dung lượng upload thành công vào cùng quota đó

#### Scenario: Upload vượt quota
- **WHEN** dung lượng upload mới vượt entitlement `UPLOAD` còn lại của user/kỳ hiện tại
- **THEN** Storage từ chối upload, không trả URL/file ID dùng được và không ghi nhận upload thành công

#### Scenario: Upload không trừ Credit
- **WHEN** user upload file mới trong phạm vi quota `UPLOAD`
- **THEN** hệ thống chỉ thay đổi usage upload theo chính sách hiện hành và không tạo debit Credit

### Requirement: Upload thất bại giải phóng phần quota đã giữ
Storage SHALL chỉ xác nhận upload thành công sau khi object và metadata đã được lưu; nếu một bước lưu thất bại, hệ thống SHALL dọn object tạo dở và giải phóng reservation/counter của request đó.

#### Scenario: Lỗi khi lưu object hoặc metadata
- **WHEN** Storage đã reserve quota nhưng lưu object hoặc metadata thất bại
- **THEN** upload trả lỗi, object tạo dở được dọn nếu có thể và reservation/local counter được rollback theo luồng upload hiện có

### Requirement: Dùng lại file không tạo upload mới
Quota `UPLOAD` SHALL được tiêu thụ theo file object mới, không theo số Quiz hoặc đáp án tham chiếu đến file đó. Cancel hoặc bỏ/thay reference trong Quiz SHALL NOT tự xóa file hoặc hoàn quota upload theo kỳ.

#### Scenario: Nhiều Quiz dùng chung Illustration
- **WHEN** nhiều Quiz hoặc đáp án lưu cùng một file reference đã upload
- **THEN** hệ thống chỉ tính quota tại lần upload object; lưu hoặc Save as New Quiz không upload lại và không tính quota thêm

#### Scenario: Cancel hoặc thay Illustration
- **WHEN** giáo viên Cancel phiên sửa Quiz, bỏ Illustration hoặc thay bằng file khác
- **THEN** file đã upload vẫn thuộc owner và không bị xóa tự động; quota upload đã tiêu cho lần upload object không được hoàn lại
