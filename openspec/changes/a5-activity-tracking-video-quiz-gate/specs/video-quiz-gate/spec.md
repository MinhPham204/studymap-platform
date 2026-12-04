# Spec Delta

## Purpose

Cho giáo viên gắn video đo được với Quiz cụ thể và bảo đảm từng video đã hoàn thành tuần tự ít nhất 80% trước khi backend cho tạo Quiz Attempt, trong lớp hoặc scope tự học.

## ADDED Requirements

### Requirement: Quiz tham chiếu video được chọn rõ
Người có quyền cấu hình Quiz MUST chọn tường minh các `resourceId` video cần xem; hệ thống MUST xác thực mỗi video thuộc nội dung Published và scope của Quiz, có snapshot xác định và nguồn có thể đo. Quiz không cấu hình gate MUST giữ hành vi bắt đầu hiện tại.

#### Scenario: Cấu hình hai video
- **WHEN** giáo viên chọn hai video hợp lệ cho một Quiz
- **THEN** cấu hình lưu cả hai định danh và hiển thị điều kiện cho học sinh trước khi bắt đầu

#### Scenario: Không cấu hình gate
- **WHEN** Quiz không có video yêu cầu
- **THEN** học sinh được bắt đầu theo các điều kiện Quiz hiện hữu mà không cần evidence video

#### Scenario: Nguồn không hỗ trợ hoặc sai scope
- **WHEN** giáo viên chọn video YouTube/iframe/URL ngoài không đo được, tài nguyên đã gỡ, hoặc `resourceId` của roadmap khác
- **THEN** backend từ chối cấu hình và trả lý do cụ thể

### Requirement: Từng video hoàn tất frontier 80 phần trăm
Với Quiz có gate, backend MUST yêu cầu `ResourceStudyState.completedAt` của từng video đã chọn trong đúng scope/revision. Backend MUST chỉ tự ghi `completedAt` khi `maxWatchedMillis * 5 >= durationMillis * 4` với duration server hợp lệ; video event intervals MUST NOT được dùng để tính progress hoặc gate. Phép so sánh MUST tránh overflow và không làm tròn tỷ lệ.

#### Scenario: Dưới, đúng và trên ngưỡng
- **WHEN** một video dài 9000 ms có frontier lần lượt 7199, 7200 và 7201 ms
- **THEN** chỉ hai trường hợp sau được backend đánh dấu Completed

#### Scenario: Nhiều video
- **WHEN** Quiz yêu cầu hai video và chỉ một video Completed
- **THEN** Quiz vẫn bị chặn, bất kể tổng thời lượng đã xem của cả hai video

#### Scenario: Optional và nội dung đã đổi
- **WHEN** một video không được chọn làm gate hoặc Published đã đổi nội dung của video được chọn
- **THEN** video optional không chặn Quiz, còn evidence revision cũ không tự đạt gate của revision mới

### Requirement: Mọi đường bắt đầu Quiz kiểm tra ở server
Mọi API có thể tạo Quiz Attempt MUST resolve gate từ Quiz và scope được phép rồi kiểm tra evidence trước khi ghi attempt. Quy tắc MUST áp dụng cho allocation và tự học, kể cả gọi API trực tiếp; UI chỉ phản ánh trạng thái backend.

#### Scenario: Gọi API trực tiếp khi thiếu video
- **WHEN** học sinh gọi bất kỳ endpoint start nào cho Quiz có gate nhưng chưa đủ một video
- **THEN** backend trả lỗi nghiệp vụ cùng danh sách video còn thiếu và không tạo attempt

#### Scenario: Đủ điều kiện
- **WHEN** mọi video yêu cầu đã Completed trong đúng scope và snapshot
- **THEN** backend cho bắt đầu Quiz theo các điều kiện Quiz hiện hữu

#### Scenario: Scope tự học
- **WHEN** học sinh bắt đầu Quiz tự học có gate sau khi chỉ xem video trong một allocation lớp
- **THEN** backend vẫn từ chối cho đến khi scope tự học riêng đạt điều kiện

#### Scenario: Thu hồi quyền hoặc đổi ID
- **WHEN** người gọi mất quyền vào allocation/Quiz hoặc thay ID Quiz, allocation hay video trong request
- **THEN** backend từ chối trước khi tạo attempt và không tiết lộ evidence của người khác
