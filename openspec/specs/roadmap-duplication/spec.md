# roadmap-duplication Specification

## Purpose

Cho giáo viên nhân bản một roadmap thành roadmap độc lập và quản lý duy nhất Draft riêng cùng Published hiện hành, để sửa nội dung đang dạy mà không phải chuyển lớp giữa các versions.

## Requirements
### Requirement: Nhân bản roadmap từ trạng thái xác định
Người có quyền MUST được chọn Published hiện hành hoặc Draft đã lưu của roadmap nguồn, đặt tên và tạo roadmap mới có `roadmapId` và Draft riêng. Nguồn MUST không đổi.

#### Scenario: Nhân bản Published hiện hành
- **WHEN** giáo viên chọn Published hiện hành của A và đặt tên B
- **THEN** B có Draft khởi tạo từ Published của A, chưa có Published; A không đổi

#### Scenario: Nhân bản Draft đã lưu
- **WHEN** giáo viên chọn checkpoint Draft của A và đặt tên B
- **THEN** B có Draft riêng từ checkpoint đó và Draft của A vẫn giữ nguyên

#### Scenario: Nguồn trái quyền
- **WHEN** người gọi không được phép đọc nguồn
- **THEN** hệ thống từ chối, không tạo B và không tiết lộ nguồn

### Requirement: Bản sao tách biệt dữ liệu lớp và kết quả
Bản sao MUST có identity node/attachment riêng và MUST không sao chép allocation, placement riêng lớp, deadline, attempt, submission hoặc progress. Tham chiếu asset chỉ được giữ khi người sao chép có quyền dùng; revision legacy không được tự gán lại.

#### Scenario: Bản sao từ lớp đang học
- **WHEN** A đang được giao cho hai lớp và có kết quả học
- **THEN** B không có lớp hoặc kết quả; sửa B không đổi A

### Requirement: Một Draft độc lập và một Published hiện hành
Mỗi roadmap MUST có tối đa một Draft đang hoạt động và một Published hiện hành. Autosave Draft MUST không đổi Published. Hệ thống MUST không cung cấp lựa chọn hoặc khôi phục full Published versions cũ trong luồng mới.

#### Scenario: Soạn mà chưa Publish
- **WHEN** giáo viên sửa và lưu Draft của roadmap đang dạy
- **THEN** học sinh vẫn thấy Published hiện hành, còn giáo viên xem được Draft mới

#### Scenario: Xem hai trạng thái
- **WHEN** giáo viên mở chi tiết roadmap đã Publish
- **THEN** giao diện cho xem Draft và Published hiện hành, không hiển thị version picker

### Requirement: Publish thay Published hiện hành sau khi xác nhận
Publish MUST dùng checkpoint Draft bền vững, xác thực graph/attachments, hiển thị tóm tắt thay đổi và yêu cầu giáo viên xác nhận. Thành công MUST thay Published hiện hành nguyên tử; lỗi MUST giữ Published cũ.

#### Scenario: Publish nội dung mới
- **WHEN** giáo viên xác nhận Publish checkpoint hợp lệ
- **THEN** mọi allocation đang dùng roadmap thấy Published mới ở lần đọc tiếp theo mà không cần chuyển version

#### Scenario: Checkpoint hoặc attachment lỗi
- **WHEN** checkpoint chưa bền vững hoặc attachment trỏ node không hợp lệ
- **THEN** Publish thất bại, Published và allocations không đổi, không gửi thông báo thành công

### Requirement: Thông báo roadmap thay đổi
Sau Publish thành công, hệ thống MUST thông báo cho học sinh có quyền ở các allocations đang dùng roadmap, với tóm tắt thay đổi có thể xem lại. Thông báo MUST không tiết lộ đáp án hoặc dữ liệu lớp khác.

#### Scenario: Có node thêm và node sửa
- **WHEN** Published mới thêm node N và sửa tên node M
- **THEN** học sinh nhận thông báo nêu N và M cùng đường dẫn xem roadmap hiện hành

#### Scenario: Không xác định được diff chi tiết
- **WHEN** dữ liệu legacy không đủ identity để so sánh chính xác
- **THEN** thông báo nêu roadmap đã cập nhật, không khẳng định sai node/hoạt động cụ thể

#### Scenario: Một học sinh ở hai lớp
- **WHEN** học sinh thuộc hai allocations của cùng roadmap
- **THEN** thông báo và quyền truy cập giữ ngữ cảnh từng allocation, không trộn dữ liệu riêng lớp

