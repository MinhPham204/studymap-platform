# Spec Delta

## Purpose

Giáo viên tạo roadmap độc lập từ Published hiện hành hoặc Draft checkpoint bền vững, bảo toàn nguồn và tách dữ liệu học tập của lớp cũ.

## ADDED Requirements

### Requirement: Nhân bản snapshot có nguồn rõ ràng

Giáo viên có quyền edit MUST chọn Published hiện hành hoặc checkpoint Draft đã được roadmap-service xác nhận; hệ thống MUST tạo roadmap ID, Draft, node/resource identity riêng và Published rỗng ban đầu. Giáo viên MUST Publish chủ động trước khi người học thấy nội dung bản sao. Bản sao MUST không chứa allocation, membership, progress, attempt, submission hay placement lớp nguồn.

#### Scenario: Nhân bản Published
- **WHEN** giáo viên chọn Published hiện hành và đặt tên hợp lệ
- **THEN** bản sao lấy đúng snapshot Published tại thời điểm xác nhận; sửa bản sao không đổi roadmap nguồn

#### Scenario: Nhân bản Draft
- **WHEN** giáo viên chọn Draft và checkpoint mới nhất chưa bền vững
- **THEN** hệ thống chờ hoặc từ chối rõ ràng, không âm thầm sao chép snapshot cũ

#### Scenario: Quyền và file
- **WHEN** người không có quyền edit hoặc tham chiếu file không thể cấp quyền hợp lệ cho roadmap đích
- **THEN** thao tác bị từ chối/rollback, không tạo bản sao thiếu tài liệu hoặc lộ file riêng

#### Scenario: Cùng file ở hai roadmap
- **WHEN** bản sao dùng lại file của roadmap nguồn
- **THEN** bytes/`fileId` được giữ chung, tham chiếu roadmap đích được đăng ký riêng và mỗi lần xem/tải kiểm tra quyền theo roadmap hợp lệ; gỡ một tham chiếu không làm mất quyền của roadmap còn dùng file hoặc evidence cũ

#### Scenario: Hai lớp cùng dùng nguồn
- **WHEN** roadmap nguồn đang giao cho hai lớp
- **THEN** bản sao không tự được giao cho lớp nào và kết quả cả hai lớp vẫn ở nguồn
