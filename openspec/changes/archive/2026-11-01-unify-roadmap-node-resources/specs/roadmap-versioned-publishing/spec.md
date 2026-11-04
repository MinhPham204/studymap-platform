# Spec Delta

## ADDED Requirements

### Requirement: Danh mục tài liệu đầu roadmap theo Published hiện hành
Danh mục tài liệu đầu roadmap MUST được tổng hợp từ `node.resources` của Published hiện hành, hiển thị node sở hữu và cho điều hướng tới node đó. Danh mục MUST áp cùng quyền xem roadmap/file với màn học; không đọc Draft hoặc `RoadMap.resources` cũ làm nguồn Published.

#### Scenario: Tài liệu ở nhiều node
- **WHEN** Published có tài liệu ở hai node
- **THEN** danh mục hiển thị hai nhóm tài liệu cùng tên node, đúng thứ tự node/tài liệu và liên kết tới mỗi node

#### Scenario: Roadmap public
- **WHEN** khách ẩn danh mở roadmap public đã Publish
- **THEN** khách thấy danh mục và mở/tải tài liệu Published theo quyền public

#### Scenario: Roadmap private
- **WHEN** người ngoài mở roadmap private hoặc yêu cầu file từ danh mục
- **THEN** hệ thống từ chối và không lộ metadata hay bytes

#### Scenario: Publish mới
- **WHEN** giáo viên Publish checkpoint Draft mới
- **THEN** danh mục đổi cùng Published hiện hành; các đường đọc Published của roadmap nhận cùng nội dung mới, còn evidence cũ giữ nguyên
