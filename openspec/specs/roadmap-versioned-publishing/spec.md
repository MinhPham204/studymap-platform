# roadmap-versioned-publishing Specification

## Purpose

Tách nội dung giáo viên đang chỉnh sửa khỏi nội dung người học đã nhận, đồng thời bảo đảm mỗi lần Publish phản ánh chính xác một checkpoint Draft đã được lưu bền vững.

## Requirements
### Requirement: Draft có một trạng thái mutable riêng
Hệ thống MUST duy trì một Draft hiện hành riêng cho mỗi roadmap và chỉ chấp nhận thay đổi Draft từ luồng cộng tác realtime được cấp quyền. Autosave MUST cập nhật Draft hiện hành, không tạo Published version mới.

#### Scenario: Autosave cập nhật Draft hiện hành
- **WHEN** editor gửi một snapshot autosave hợp lệ cho roadmap
- **THEN** hệ thống cập nhật Draft hiện hành của roadmap và không tạo Published version

#### Scenario: Yêu cầu REST ghi toàn bộ Draft bị từ chối
- **WHEN** client gửi yêu cầu REST thay thế toàn bộ Draft ngoài luồng cộng tác được cấp quyền
- **THEN** hệ thống từ chối yêu cầu và không thay đổi Draft

### Requirement: Autosave được coalesce và không tạo version theo từng lần lưu
Hệ thống MUST gộp các snapshot autosave liên tiếp thành cập nhật Draft hiện hành và MUST NOT tạo Published version cho mỗi lần autosave.

#### Scenario: Nhiều chỉnh sửa trong cửa sổ autosave
- **WHEN** nhiều snapshot được phát sinh trước khi đợt lưu kế tiếp được xử lý
- **THEN** hệ thống có thể lưu snapshot mới nhất như một cập nhật Draft và vẫn chỉ duy trì một Draft hiện hành

### Requirement: Checkpoint chỉ được xác nhận sau khi lưu bền vững
Hệ thống MUST cấp checkpoint identity/sequence cho snapshot và chỉ xác nhận checkpoint sau khi snapshot tương ứng đã được ghi bền vững vào kho Draft.

#### Scenario: Snapshot được ghi thành công
- **WHEN** hệ thống ghi snapshot checkpoint vào kho Draft thành công
- **THEN** hệ thống xác nhận đúng checkpoint identity/sequence đó là đã lưu

#### Scenario: Snapshot chưa được ghi thành công
- **WHEN** việc ghi snapshot thất bại hoặc còn pending
- **THEN** checkpoint chưa được xác nhận và sự kiện chưa được xử lý phải còn khả năng retry

### Requirement: Publish thay Published hiện hành từ đúng checkpoint đã xác nhận
Publish MUST được giáo viên khởi tạo rõ ràng và MUST thay Published hiện hành từ đúng checkpoint đã được xác nhận lưu bền vững. Nếu checkpoint không thể xác nhận trong thời hạn xử lý, hệ thống MUST từ chối Publish.

#### Scenario: Publish thành công từ checkpoint
- **WHEN** giáo viên yêu cầu Publish và hệ thống xác nhận checkpoint đích đã lưu bền vững
- **THEN** hệ thống thay Published hiện hành nguyên tử từ nội dung chính xác của checkpoint đó và ghi một publish event/diff gọn

#### Scenario: Checkpoint Publish timeout hoặc thất bại
- **WHEN** checkpoint đích không được xác nhận trước thời hạn hoặc có lỗi lưu
- **THEN** hệ thống từ chối Publish và không thay Published bằng snapshot cũ hơn

#### Scenario: Draft tiếp tục được sửa sau khi chốt checkpoint
- **WHEN** checkpoint đã được chụp để Publish và giáo viên tiếp tục chỉnh sửa Draft
- **THEN** nội dung Published dùng checkpoint đã chụp, còn các chỉnh sửa mới chỉ thuộc Draft và không bị mất

### Requirement: Publish retry không lặp tác động
Hệ thống MUST xử lý lặp lại một yêu cầu Publish có cùng `publishRequestId` theo cách idempotent.

#### Scenario: Retry sau khi Publish thành công
- **WHEN** client gửi lại một yêu cầu Publish đã hoàn tất với cùng `publishRequestId`
- **THEN** hệ thống trả lại kết quả publish event đã tạo và không lặp thay đổi hoặc thông báo

### Requirement: Published hiện hành được đọc theo roadmap
Hệ thống MUST duy trì một Published hiện hành cho roadmap và cung cấp nội dung hiện hành cho người có quyền đọc. Luồng mới MUST NOT lưu hoặc cung cấp full Published graph history để chọn/chuyển/khôi phục. Endpoint version-specific cũ chỉ được giữ tạm thời để đọc legacy.

#### Scenario: Đọc Published hiện hành
- **WHEN** người dùng có quyền đọc roadmap yêu cầu nội dung Published
- **THEN** hệ thống trả nội dung Published hiện hành của roadmap

#### Scenario: Đọc Published trái quyền
- **WHEN** người dùng không có quyền đọc roadmap yêu cầu Published
- **THEN** hệ thống từ chối và không tiết lộ nội dung

### Requirement: Allocation tham chiếu roadmap hiện hành
Mỗi allocation lớp MUST lưu `allocationId`, `classId` và `roadmapId`; allocation mới và hiện hữu MUST đọc Published hiện hành của roadmap. Luồng mới MUST NOT pin/switch `roadmapVersionId`. Legacy version-bound allocation tiếp tục đọc theo identity đã lưu, không bị gán lại.

#### Scenario: Giao roadmap mới cho lớp
- **WHEN** giáo viên giao roadmap đã có Published version cho một lớp
- **THEN** hệ thống tạo allocation mới tham chiếu `roadmapId` và learner đọc Published hiện hành

#### Scenario: Publish sau khi đã giao
- **WHEN** giáo viên Publish Published hiện hành mới sau khi roadmap đã được giao cho lớp
- **THEN** allocation hiện hữu đọc nội dung Published mới theo cùng `roadmapId`

### Requirement: Learning evidence giữ snapshot bất biến
Node progress, quiz attempt và assignment submission/result MUST được scope theo allocation/roadmap do server xác thực. Attempt/submission MUST giữ snapshot nội dung và kết quả cần để xem lại chính xác; Publish MUST NOT sửa evidence cũ. Client không được chọn allocation/roadmap trái quyền. Legacy `roadmapVersionId` được giữ nguyên nếu có.

#### Scenario: Ghi progress hoặc làm quiz trong allocation
- **WHEN** learner hiện là thành viên của lớp và tạo progress/attempt theo allocation
- **THEN** evidence được lưu dưới đúng `allocationId`/`roadmapId` và giữ snapshot nội dung/result đã resolve

#### Scenario: Cùng learner có hai allocation của cùng roadmap
- **WHEN** cùng learner học cùng roadmap trong hai class allocations
- **THEN** progress/attempt/result được truy vấn và đếm riêng theo allocation

#### Scenario: Publish mới không chuyển evidence
- **WHEN** Published hiện hành thay đổi sau khi learner đã có progress hoặc attempt
- **THEN** evidence cũ và snapshot của nó giữ nguyên; hệ thống không sửa result hoặc tự tạo evidence mới

#### Scenario: Allocation không còn quyền truy cập
- **WHEN** learner không còn là thành viên của lớp allocation
- **THEN** learner không thể tạo hay đọc evidence class-scoped qua allocation đó

### Requirement: API cung cấp roadmap/allocation identity
API Published MUST trả `roadmapId` và publish event identity; allocation API MUST trả `allocationId`/`roadmapId`; learning evidence response MUST trả allocation identity và snapshot/result cần thiết. `roadmapVersionId` chỉ được trả khi đọc record legacy thực sự có trường đó.

#### Scenario: Consumer đọc Published version
- **WHEN** consumer đọc Published version cụ thể hoặc mới nhất
- **THEN** response xác định `roadmapId` và publish event hiện hành, không tạo selectable version identity

#### Scenario: Consumer đọc allocation/evidence
- **WHEN** class or learning API trả allocation hay evidence đã ghi nhận
- **THEN** response bao gồm `allocationId` và `roadmapId`, cùng version legacy nếu record cũ đã lưu

### Requirement: Quyền truy cập Draft và Published được kiểm tra
Hệ thống MUST kiểm tra quyền của người gọi trước khi đọc hoặc thay đổi Draft, Publish Published hiện hành, hoặc đọc Published; truy cập trái quyền MUST bị từ chối mà không làm thay đổi dữ liệu.

#### Scenario: Người không có quyền yêu cầu Publish
- **WHEN** người gọi không có quyền chỉnh sửa roadmap gửi yêu cầu Publish
- **THEN** hệ thống từ chối yêu cầu và không thay đổi Published

#### Scenario: Người không có quyền đọc Draft
- **WHEN** người gọi không có quyền xem Draft yêu cầu đọc Draft
- **THEN** hệ thống từ chối yêu cầu và không trả nội dung Draft

