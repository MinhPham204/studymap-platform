# Spec Delta

## Purpose

Giữ workspace Student hiện có theo class context: tiến độ cá nhân, roadmap, deadline, bài nộp và leaderboard khi giáo viên bật; không lẫn dữ liệu tự học hoặc dữ liệu học sinh khác.

## ADDED Requirements

### Requirement: Student class navigation and overview
Student SHALL giữ các khu vực Overview, Roadmaps, Deadlines, Submissions và Leaderboard khi lớp đã bật leaderboard. Student SHALL chỉ đọc dữ liệu cá nhân thuộc class allocations hiện tại.

#### Scenario: Student mở workspace
- **WHEN** student mở lớp mình đang tham gia
- **THEN** student thấy Overview, Roadmaps, Deadlines và Submissions; Leaderboard chỉ hiện khi setting của lớp bật

#### Scenario: Student truy cập teacher workspace
- **WHEN** student sửa URL để mở Students hoặc Settings
- **THEN** teacher-only data không được tải và backend từ chối mọi request trái quyền

### Requirement: Combined class tracking and soft deadlines
Student progress SHALL dùng class allocation và Published identity hiện tại; deadline status, completion status và grading status SHALL tách biệt. Deadline là soft deadline và SHALL không khóa học hoặc submit sau hạn.

#### Scenario: Student hoàn thành sau hạn
- **WHEN** student hoàn thành hoặc nộp sau effective deadline
- **THEN** hệ thống giữ evidence, thể hiện late riêng và không xóa kết quả hoặc khóa thao tác

#### Scenario: Student chưa có class evidence
- **WHEN** chưa có progress record trong allocation của lớp
- **THEN** UI thể hiện no-data, không dùng self-learning data hoặc giả định zero đã tính

### Requirement: Student submissions history
Student SHALL xem submission/attempt history theo class allocation và logical activity, giữ các Assignment rounds và Quiz attempts riêng.

#### Scenario: Student có nhiều submission rounds
- **WHEN** student nộp lại cùng Assignment
- **THEN** từng round giữ lịch sử và UI phân biệt status, late và grading state của từng lượt

### Requirement: Student leaderboard visibility and privacy
Student leaderboard SHALL dùng setting của lớp hiện có, mặc định tắt cho cả record cũ thiếu setting; API SHALL chỉ công bố rank và aggregate metrics trong cohort work scope tương đương.

#### Scenario: Leaderboard tắt hoặc chưa cấu hình
- **WHEN** setting thiếu hoặc false
- **THEN** leaderboard không hiển thị và endpoint không tiết lộ ranking

#### Scenario: Ranking data privacy
- **WHEN** student đọc leaderboard được bật
- **THEN** response không chứa email, answer, detailed score/feedback, evidence hoặc submission của học sinh khác

#### Scenario: Ranking components and ties
- **WHEN** dữ liệu đủ để xếp hạng student trong cohort tương đương
- **THEN** ba mode Progress, Performance và On-time theo D21 được tính độc lập, pending không bị coi là zero và ties dùng competition ranking
