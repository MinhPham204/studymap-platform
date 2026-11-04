# roadmap-resource-ownership Specification

## Purpose

Mọi tài liệu học tập của roadmap có vị trí trong một node; giáo viên quản lý một nguồn tham chiếu rõ ràng và người học biết tài liệu thuộc bài nào.

## Requirements

### Requirement: Tài liệu học tập thuộc node
Hệ thống MUST lưu tài liệu học tập trong `node.resources` của Draft/Published. Giáo viên có quyền sửa MUST thêm, sửa, gỡ và sắp thứ tự tài liệu của Topic node hoặc Resource node. UI/API MUST NOT tạo tham chiếu tài liệu học tập mới chỉ ở `RoadMap.resources` cấp roadmap.

#### Scenario: Thêm tài liệu vào Topic
- **WHEN** giáo viên chọn Topic node, thêm file hoặc URL hợp lệ và lưu checkpoint
- **THEN** tài liệu có `resourceId`, metadata và thứ tự trong `node.resources` của Draft; tải lại editor vẫn thấy tại cùng node

#### Scenario: Chưa Publish
- **WHEN** giáo viên sửa hoặc gỡ tài liệu của node trong Draft nhưng chưa Publish
- **THEN** màn học và danh mục đầu roadmap vẫn đọc Published hiện hành

#### Scenario: Quyền sửa
- **WHEN** người không có quyền sửa roadmap thử thêm hoặc gỡ tài liệu node
- **THEN** thao tác bị từ chối và Draft không đổi

### Requirement: Không tạo tài liệu học tập cấp roadmap riêng
UI/API MUST không cho tạo tài liệu học tập mới ở `RoadMap.resources`; tài liệu hiển thị cho người học MUST có `nodeId` và `resourceId` trong Published hiện hành.

#### Scenario: Giáo viên mở Resources ở đầu roadmap
- **WHEN** giáo viên chọn danh mục Resources ở trang xem roadmap
- **THEN** hệ thống chỉ hiển thị tài liệu Published theo node và hướng giáo viên về editor của node để sửa
