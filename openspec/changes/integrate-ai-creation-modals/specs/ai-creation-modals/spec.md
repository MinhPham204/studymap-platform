## ADDED Requirements
### Requirement: AI nằm trong modal tạo hiện hữu
Hệ thống SHALL cho chọn Thủ công hoặc AI hỗ trợ trong Create quiz và Create set, không tạo dữ liệu legacy rỗng khi chọn AI.
#### Scenario: Chọn AI
- **WHEN** giáo viên chọn AI hỗ trợ
- **THEN** modal hiển thị nguồn/loại/độ khó và review B1, chưa gọi provider khi mở, không gọi manual create.
### Requirement: Tách quiz và flashcard đúng nguồn
Hệ thống SHALL cố định node khi tạo quiz từ node, chỉ cho MCQ/TF/SA khi tạo quiz mới; flashcard chỉ FLASHCARD, chọn nguồn đúng quyền. Draft chưa lưu phải chặn; Published đọc đúng version.
#### Scenario: Mở lại bản cũ
- **WHEN** mở lại AI modal cùng nguồn
- **THEN** các bản private còn được tìm thấy; mixed cũ giữ đủ item khi lưu, không ghi đè dữ liệu cũ.
### Requirement: Giảm entry và bảo vệ chỉnh sửa
Hệ thống SHALL bỏ menu Học liệu và link AI riêng trong node; giữ đường tương thích, cảnh báo dirty/busy khi đóng hoặc đổi mode, hỗ trợ keyboard modal.
#### Scenario: Đóng khi chưa lưu
- **WHEN** người dùng đóng hoặc đổi mode khi đang sửa
- **THEN** cần xác nhận, hủy xác nhận giữ chỉnh sửa; Escape và nút đóng cùng kiểm tra.

### Requirement: English workflow and discoverable drafts
The UI SHALL use English for AI controls and clearly separate generation settings, review, and saved drafts. It SHALL expose AI drafts from Quizzes and Flashcards, hide technical source hashes, and distinguish published lesson sources from unpublished question drafts.
#### Scenario: Open creation modal
- **WHEN** a teacher selects AI-assisted creation
- **THEN** generation settings and a primary Generate action are immediately available after source loading, without opening another nested form
#### Scenario: Finish review
- **WHEN** a teacher edits generated content
- **THEN** Save changes and Done are available, Done does not discard unsaved edits, and save failures retain the edits
#### Scenario: Find saved AI content
- **WHEN** a teacher opens AI drafts from Quizzes or Flashcards
- **THEN** saved drafts for the selected source can be reviewed without creating new content and the UI does not claim they are published assessments
