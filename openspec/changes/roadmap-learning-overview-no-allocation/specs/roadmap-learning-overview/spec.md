# Spec Delta

## Purpose

Giúp giáo viên và học sinh xem trong **Learning Kit** một danh sách thống nhất các tài liệu và hoạt động học đã Publish trên toàn roadmap, được nhóm theo node và trình bày theo đúng quyền của từng vai trò.

## ADDED Requirements

### Requirement: Learning Kit tổng hợp Published theo node
Khi mở Learning Kit không có allocation, hệ thống MUST tổng hợp Resource và Quiz/Assignment/Flashcard từ Published hiện hành của roadmap và nhóm chúng theo node.

#### Scenario: Roadmap có nội dung ở nhiều node
- **WHEN** người có quyền mở Learning Kit của roadmap Published
- **THEN** Learning Kit hiển thị nội dung toàn roadmap và nhóm từng resource/activity dưới đúng node của Published hiện hành

#### Scenario: Chuyển Draft nhưng chưa Publish
- **WHEN** giáo viên thêm hoặc gỡ Resource/Quiz/Assignment/Flashcard trong Draft nhưng chưa Publish
- **THEN** Learning Kit tiếp tục hiển thị inventory Published cũ

#### Scenario: Tìm kiếm và lọc
- **WHEN** người dùng tìm theo tiêu đề, loại hoặc node, hoặc lọc theo loại nội dung
- **THEN** Learning Kit lọc các nhóm/item phù hợp mà không đổi thứ tự node hay thứ tự nội dung đã lưu

#### Scenario: Mở Learning Kit từ Published Preview
- **WHEN** giáo viên mở Learning Kit trên trang Published Preview
- **THEN** Learning Kit dùng đúng Published snapshot đang preview, chỉ đọc, và thao tác mở node quay lại node tương ứng trong preview

### Requirement: Danh sách Learning Kit không phụ thuộc vai trò
Giáo viên và học sinh có quyền trên cùng roadmap không allocation MUST thấy cùng danh sách nội dung Published; dữ liệu chi tiết không tải được MUST được báo rõ và không được giả thành nội dung không tồn tại.

#### Scenario: Cùng Published và không allocation
- **WHEN** giáo viên và học sinh mở Learning Kit của cùng roadmap Published không có `allocationId`
- **THEN** tổng số và danh sách Resource/Quiz/Assignment/Flashcard theo node khớp nhau

#### Scenario: API chi tiết thiếu dữ liệu
- **WHEN** Published attachment tồn tại nhưng API chi tiết theo vai trò không trả item đó
- **THEN** Learning Kit vẫn giữ đúng inventory/count từ Published và báo item chưa tải được thay vì âm thầm bỏ khỏi danh sách

#### Scenario: Không lộ nội dung ngoài quyền
- **WHEN** người dùng không có quyền xem roadmap hoặc file resource
- **THEN** Learning Kit và thao tác mở/tải áp dụng quyền hiện hành; không trả metadata/bytes trái quyền

### Requirement: Chức năng Learning Kit khác theo giáo viên và học sinh
Learning Kit MUST dùng cùng Published inventory nhưng chỉ hiển thị thông tin và hành động phù hợp vai trò; Learning Kit MUST NOT sửa trực tiếp Published hoặc quản lý submissions.

#### Scenario: Giáo viên xem roadmap
- **WHEN** giáo viên có quyền xem roadmap mở Learning Kit
- **THEN** giáo viên thấy Published inventory, không thấy tiến độ cá nhân của học sinh, Learning Kit không có nút Edit Draft hoặc thao tác quản lý/chấm submissions; giáo viên có quyền sửa dùng Action → Edit Draft của roadmap

#### Scenario: Học sinh xem roadmap
- **WHEN** học sinh có quyền xem roadmap mở Learning Kit
- **THEN** học sinh thấy trạng thái của chính mình và hành động hiện có để bắt đầu/tiếp tục Quiz, nộp/mở Assignment, mở Flashcard, hoặc mở/tải Resource

#### Scenario: Assignment management ở nơi khác
- **WHEN** giáo viên cần quản lý bài nộp hoặc submissions
- **THEN** Learning Kit không thay đổi hay xóa workspace/routes quản lý hiện hành; giáo viên dùng lối quản lý độc lập ngoài Learning Kit

### Requirement: Learning Kit ngoài allocation chỉ chứa nội dung dùng chung
Khi URL không có `allocationId`, Learning Kit MUST chỉ hiển thị Published dùng chung của roadmap và MUST NOT thêm class placement/override hoặc dữ liệu của allocation.

#### Scenario: URL roadmap không có allocation
- **WHEN** người dùng mở roadmap qua route không có `allocationId`
- **THEN** mọi nhóm và số lượng trong Learning Kit chỉ phản ánh attachments/node resources dùng chung trong Published hiện hành

### Requirement: Learning Kit không tạo quy tắc tiến độ mới
Learning Kit MUST hiển thị trạng thái học cá nhân đã có nhưng MUST NOT đặt ngưỡng Quiz, công thức phần trăm hoàn thành hoặc điều kiện mở node mới.

#### Scenario: Ngưỡng và công thức còn OPEN
- **WHEN** Learning Kit tổng hợp trạng thái activity của học sinh
- **THEN** Learning Kit chỉ trình bày trạng thái hiện có và không suy diễn điểm đạt, completion gate hoặc phần trăm tổng mới

### Requirement: Giao diện Learning Kit nhất quán và trau chuốt
Giao diện Learning Kit MUST tuân thủ rule/component hiện hành của project và đồng nhất với toàn ứng dụng; MUST có bố cục trau chuốt, dễ nhìn, responsive, điều hướng được bằng bàn phím và thể hiện rõ trạng thái focus/disabled/loading/empty/error. MUST ưu tiên hover phù hợp với từng thao tác. Không yêu cầu kiểm thử giao diện.

#### Scenario: Màn hẹp, nội dung rỗng và lỗi tải
- **WHEN** Learning Kit mở trên màn hình hẹp, roadmap không có nội dung hoặc một nhóm item gặp lỗi tải
- **THEN** nội dung không tràn, trạng thái rỗng/lỗi nói rõ vấn đề, các item tải được vẫn dùng được và focus/hover của thao tác còn rõ
