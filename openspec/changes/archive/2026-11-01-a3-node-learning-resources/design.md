# Design

## Context

Xem `proposal.md` và các delta specs. `Node.resources`/frontend `Resource` hiện chỉ có `title/url`; `RoadMap.resources` là danh sách cấp roadmap riêng; `RoadmapPublishedCurrent` chứa snapshot `nodes`. Storage lưu `FileMetadata` với `fileId`, `roadmapId`, owner và asset type. `/file/{fileId}/access` đang public, còn download/info chỉ yêu cầu đăng nhập. `RoadmapService.removeResource` xóa file vật lý trước khi gỡ tham chiếu. Luồng mới dùng một Draft và một Published hiện hành theo D08/D09/D16.

## Goals / Non-Goals

**Goals:** Tài nguyên node có identity ổn định, metadata đầy đủ, đi qua Draft/checkpoint/Published; quyền file dựa trên tham chiếu thực tế và public scope; gỡ file an toàn với bằng chứng cũ.

**Non-Goals:** Đo opened/completed, quy tắc video 2/3, trực tiếp sửa Published, full graph history, migration/cutover dữ liệu thật.

## Decisions

1. **Nguồn tài nguyên bài học:** mở rộng `ResourceNode` trong `Node.resources` và định tuyến UI A3 về tài nguyên node. `resourceId` ổn định; file dùng `fileId`, link dùng URL. `kind`, `purpose`, `required`, `order` có validation; thứ tự là danh sách node có thứ tự, không dựa vào thời gian upload. `title/url` cũ ở node vẫn đọc được với cách trình bày trung tính. Không tự chuyển `RoadMap.resources` cấp roadmap sang node vì không có node đích xác thực và chủ dự án không yêu cầu bảo toàn dữ liệu tài nguyên hiện tại. Chọn cách này vì node đã đi cùng Draft và Published snapshot; thêm collection riêng sẽ tạo đồng bộ hai writer.
2. **Writer và reader:** chỉnh node tài nguyên qua Hocuspocus/Yjs Draft hiện có, không thêm REST whole-Draft writer. Checkpoint/Publish giữ nguyên `nodes` và metadata tài nguyên, Published/current allocation API trả đúng node. Màn học đọc Published từ allocation hoặc quyền roadmap; không đọc `RoadMap.resources` cũ như nguồn Published mới. Không tạo migration dữ liệu tài nguyên cấp roadmap trong A3 và không ngầm biến chúng thành tài nguyên của một node tùy ý.
3. **Quyền file:** `storage-service` sở hữu bytes/metadata; `roadmap-service` sở hữu tham chiếu Draft/Published/allocation và quyết định quyền. Storage hỏi API nội bộ có xác thực service để quyết định access/download/info theo `fileId`, actor và ngữ cảnh, không đọc DB roadmap trực tiếp. Quyết định phải kiểm tra file có thật trong snapshot được phép; riêng Published hiện hành của roadmap public cho phép khách. File của submission/evidence cũ dùng đường quyền evidence tương ứng, không tự cấp public vì cùng `roadmapId`. Gateway và storage bỏ bypass public chung theo ID, nhưng cho request anonymous đi tới lớp kiểm tra public Published. Không cache quyết định public dài hạn để đổi scope thu hồi được.
4. **URL và preview:** frontend lấy endpoint access/download được cấp quyền tại thời điểm dùng; PDF/ảnh preview inline, DOCX hoặc định dạng không preview được có thông báo và download. Video file có thể mở nếu browser hỗ trợ; đo thời lượng thuộc A5. URL ngoài được mở như link, không đi qua storage. Giữ tên file/MIME từ metadata đã kiểm tra quyền; tránh đưa đường storage trực tiếp vào payload.
5. **Vòng đời file:** thao tác gỡ chỉ xóa tham chiếu trong Draft hoặc legacy list. Không gọi xóa vật lý đồng bộ từ `removeResource`. Một file chỉ được dọn sau khi kiểm tra không còn tham chiếu trong Draft, Published, legacy version thực có, submission/snapshot và nơi dùng khác; thao tác dọn phải idempotent, có log và retry lỗi storage/quota. Trên môi trường thử đối chiếu tập `fileId` trước/sau với kho file; không chạy dọn trên dữ liệu thật trong A3.
6. **Quy tắc giao diện Memap:** đọc `memap-frontend/.github/instructions/typography.instructions.md` và `color-palette.instructions.md` trước khi sửa UI: Nunito cho UI, Noto Serif cho nội dung học dài; dùng palette/biến CSS hiện có, không thêm màu hex tùy ý. Tái dùng component/pattern của màn học và editor; kiểm tra loading, empty, error, denied, hover/focus/disabled, keyboard, ARIA, màn hẹp và màn rộng theo hướng dẫn `memap-frontend/.github/agents/ui-expert.agent.md`. `memap-frontend/DESIGN.md` đang mô tả sản phẩm obello, không phải nguồn token Memap cho A3; khi xung đột, đối chiếu app thật và các Memap instructions.

## Risks / Trade-offs

- Quyền truy cập file cần tra nhiều nguồn → API quyền gom lookup và index phù hợp; test trên hai lớp, file chỉ Draft, file Published public và file evidence cũ.
- URL file public cũ đã được phát tán → không thể thu hồi bản sao đã tải; khóa endpoint theo quyền hiện hành, tránh cache công khai lâu dài.
- Dữ liệu `RoadMap.resources` cấp roadmap cũ không hiển thị trong màn học A3 mới → chủ dự án chấp nhận không chuyển dữ liệu hiện tại; không xóa vật lý file của chúng chỉ vì đổi reader.
- Storage và roadmap-service có thể lỗi giữa chừng → ghi trạng thái rõ, không báo dọn thành công khi một phần thất bại; rehearsal với dữ liệu thử.

## Migration Plan

Triển khai DTO/schema trước; sau đó reader Published, quyền file, rồi chuyển UI editor/learner. Kiểm tra `title/url` cũ trong node để tránh lỗi đọc; không chạy migration cho `RoadMap.resources` cấp roadmap. Rollback giữ schema bổ sung và không chạy xóa file. A3 không xóa dữ liệu hay file hiện có để rút gọn triển khai.
