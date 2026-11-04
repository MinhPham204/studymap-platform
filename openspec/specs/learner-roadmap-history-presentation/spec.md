# learner-roadmap-history-presentation Specification

## Purpose

Người học nhìn đúng ý nghĩa của lịch sử Focus, tiến độ hiện tại và kết quả học cũ mà không bị hứa hẹn một bộ chọn graph version không tồn tại trong luồng Published mới.

## Requirements

### Requirement: Phân biệt lịch sử Focus và tiến độ hiện tại

Màn học MUST gọi lịch sử phiên tập trung là Focus Session History, nêu rõ giới hạn lưu trên thiết bị nếu nguồn vẫn là localStorage, và MUST không gọi tiến độ roadmap đang thay đổi là snapshot bất biến. Study Overview MAY hiển thị tiến độ hiện tại và phiên Focus gần nhất với nhãn riêng.

#### Scenario: Người học xem Focus history
- **WHEN** người học mở Focus Session History
- **THEN** họ thấy các phiên Focus của chính tài khoản trên roadmap đó, thời lượng và tiến độ ghi tại cuối phiên; giao diện cho biết đây là dữ liệu local nếu chưa có nguồn đồng bộ

#### Scenario: Hai học sinh dùng cùng trình duyệt
- **WHEN** học sinh B đăng nhập sau học sinh A trên cùng thiết bị
- **THEN** Focus Session History của B không hiển thị dữ liệu local của A

#### Scenario: Xem Study Overview
- **WHEN** tiến độ node thay đổi sau một phiên Focus
- **THEN** Current progress phản ánh trạng thái mới, còn số liệu của phiên Focus đã lưu không bị diễn giải là tiến độ hiện tại

### Requirement: Không hứa hẹn full graph Version History

Luồng Published mới MUST không hiển thị hoặc hướng dẫn người học chọn/khôi phục full graph version cũ. Kết quả quiz/submission đã tồn tại MAY giữ version identity nếu record thật sự có; giao diện MUST không tự gán version ID cho record legacy thiếu giá trị.

#### Scenario: Publish roadmap mới
- **WHEN** giáo viên Publish checkpoint mới
- **THEN** người học xem Published hiện hành và không thấy full graph history picker

#### Scenario: Xem kết quả cũ
- **WHEN** người học mở attempt/submission cũ có version identity
- **THEN** kết quả vẫn gắn đúng ngữ cảnh phiên bản đó mà không yêu cầu khôi phục graph

#### Scenario: Legacy không có version identity
- **WHEN** một record cũ không có roadmapVersionId
- **THEN** giao diện ghi chưa xác định hoặc bỏ nhãn phiên bản, không suy đoán
