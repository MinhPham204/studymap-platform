# Spec Delta

## Purpose

Cho giáo viên xem điểm và những câu hỏi học sinh hay trả lời sai của một quiz theo từng lần giao hoặc tự học, với quyền đúng và mẫu số rõ, để không trộn lớp và không coi bài chưa làm là điểm 0.

## ADDED Requirements

### Requirement: Thống kê theo một phạm vi
Mỗi lần gọi MUST tính trên đúng một phạm vi: một lần giao (allocation) khi có `allocationId`, hoặc các lượt làm không có lần giao (tự học) khi không có. Hệ thống MUST NOT gộp lượt làm của lần giao khác hoặc của tự học vào phạm vi đang xem.

#### Scenario: Hai lớp cùng một quiz
- **WHEN** cùng một quiz có lượt làm ở lần giao A, lần giao B và tự học, và giáo viên xem lần giao A
- **THEN** số liệu chỉ tính các lượt thuộc lần giao A

#### Scenario: Không chỉ định lần giao
- **WHEN** chủ quiz xem không kèm `allocationId`
- **THEN** số liệu chỉ tính các lượt không có lần giao

### Requirement: Điểm học sinh theo lượt nộp mới nhất
Điểm của mỗi học sinh trong phạm vi MUST là điểm của lượt đã nộp mới nhất của họ. Điểm trung bình MUST tính trên các học sinh có ít nhất một lượt đã nộp, và phản hồi MUST nêu số học sinh đó. Học sinh chưa nộp lượt nào MUST NOT được tính như điểm 0. Lượt đang làm dở MUST NOT tham gia.

#### Scenario: Học sinh làm hai lượt
- **WHEN** một học sinh nộp lượt 1 được 40 điểm rồi nộp lượt 2 được 80 điểm
- **THEN** điểm của học sinh đó là 80 và chỉ được tính một lần trong trung bình

#### Scenario: Học sinh chưa nộp
- **WHEN** một học sinh mới bắt đầu làm nhưng chưa nộp
- **THEN** học sinh đó không có điểm, không tính vào trung bình và không bị coi là 0

#### Scenario: Chưa có lượt nộp nào
- **WHEN** phạm vi chưa có lượt đã nộp
- **THEN** hệ thống trả danh sách rỗng, trung bình rỗng và số học sinh bằng 0, không báo lỗi

### Requirement: Tỷ lệ trả lời sai theo câu hỏi trên mọi lượt đã nộp
Với mỗi câu hỏi, hệ thống MUST trả số lượt đã nộp có câu hỏi đó (mẫu số), số lượt trả lời sai và tỷ lệ sai. Câu bỏ trống MUST tính là sai. Tỷ lệ MUST rỗng khi mẫu số bằng 0. Câu hỏi có nội dung hoặc đáp án khác nhau giữa các lượt MUST được tách thành các dòng riêng, không trộn.

#### Scenario: Câu bỏ trống
- **WHEN** hai lượt đã nộp cùng có một câu, một lượt trả lời đúng và một lượt bỏ trống
- **THEN** câu đó có mẫu số 2, số sai 1 và tỷ lệ sai 50%

#### Scenario: Câu đã đổi nội dung giữa hai lượt
- **WHEN** hai lượt cùng định danh câu hỏi nhưng khác nội dung câu hỏi hoặc đáp án đúng
- **THEN** hệ thống trả hai dòng riêng, mỗi dòng có mẫu số của riêng nó

#### Scenario: Sắp xếp
- **WHEN** có nhiều câu hỏi
- **THEN** các câu được sắp theo tỷ lệ sai giảm dần, câu có mẫu số lớn hơn trước khi bằng tỷ lệ

### Requirement: Quyền xem thống kê
Chủ quiz MUST xem được phạm vi tự học. Giáo viên quản lý lớp MUST xem được lần giao của lớp mình kể cả khi không phải chủ quiz. Học sinh, giáo viên không quản lý lớp đó và người không đăng nhập MUST bị từ chối. Lần giao không thuộc roadmap của quiz MUST bị từ chối. Quyền MUST được kiểm tra phía server cho mọi định danh gửi lên.

#### Scenario: Giáo viên quản lý lớp, không phải chủ quiz
- **WHEN** giáo viên quản lý lớp của lần giao A (không phải người tạo quiz) xem lần giao A
- **THEN** hệ thống trả số liệu của lần giao A

#### Scenario: Giáo viên lớp khác
- **WHEN** giáo viên không quản lý lớp của lần giao A gọi với `allocationId` của A
- **THEN** hệ thống từ chối và không trả số liệu

#### Scenario: Học sinh gọi API
- **WHEN** một học sinh gọi API thống kê
- **THEN** hệ thống từ chối với lỗi quyền

#### Scenario: Người không phải chủ xem tự học
- **WHEN** giáo viên không phải chủ quiz gọi không kèm `allocationId`
- **THEN** hệ thống từ chối

#### Scenario: Lần giao thuộc roadmap khác
- **WHEN** giáo viên gọi với `allocationId` của lớp mình nhưng thuộc roadmap khác với quiz
- **THEN** hệ thống từ chối

### Requirement: Không có đạt hoặc không đạt
Phản hồi MUST NOT chứa kết luận đạt/không đạt hay tỷ lệ đạt, vì ngưỡng đạt chưa được duyệt.

#### Scenario: Phản hồi thống kê
- **WHEN** hệ thống trả thống kê của một phạm vi
- **THEN** phản hồi có điểm và tỷ lệ sai nhưng không có trường đạt/không đạt

### Requirement: Danh sách phạm vi khả dụng
Phản hồi MUST kèm các phạm vi người gọi được phép xem: chủ quiz thấy tự học (nếu có lượt) và các lần giao có lượt của lớp mà họ quản lý; giáo viên không phải chủ chỉ thấy lần giao của lớp mình. Mỗi phạm vi nêu số lượt đã nộp.

#### Scenario: Chủ quiz mở thống kê
- **WHEN** chủ quiz mở thống kê của quiz dùng ở hai lớp
- **THEN** phản hồi liệt kê hai lần giao kèm số lượt đã nộp của mỗi lần
