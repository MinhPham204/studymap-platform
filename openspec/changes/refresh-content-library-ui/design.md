# Design

## Context

Xem [proposal.md](proposal.md) và delta `reusable-learning-content`. `ContentLibraryPage.tsx` đang chứa ba tab loại asset, vùng chọn roadmap/scope/node, form `createAndAttachDraftActivity`, danh sách asset và vùng thay bản sao ở cuối trang. Các API hiện có trong `QuizService`, `AssignmentService`, `FlashcardService`, `RoadmapService` và `classroomService` xử lý nghiệp vụ; trang chỉ cần đổi cách trình bày và copy. Test hiện có dựa vào nhãn tiếng Việt nên phải cập nhật theo copy mới.

## Goals / Non-Goals

**Goals:** Mọi chữ do trang sinh ra là tiếng Anh; thao tác chính nhận biết được ngay; hover có thẩm mỹ, focus/disabled/loading rõ; giáo viên hiểu đích Draft và nơi thay bản sao trước khi xác nhận.

**Non-Goals:** Đổi API/DTO, pagination/search backend, quy tắc Publish/redo, permission, schema, dữ liệu cũ hoặc ngôn ngữ của tên/mô tả do giáo viên viết. Không mở rộng thiết kế sang toàn bộ dashboard hay các trang Quiz/Assignment/Flashcard.

## Decisions

1. **Bố cục theo hai vùng trên desktop.** Giữ header gọn, đặt tab loại nội dung và danh sách asset làm vùng chính; khu chọn roadmap/scope/node và `Create here` ở vùng phụ có thể bám khi cuộn nhưng không che danh sách. Trên màn hẹp, xếp khu chọn đích trước danh sách để giáo viên biết thao tác `Attach to Draft` sẽ đi đâu. Cách này làm rõ luồng hiện có hơn so với giữ các khối cùng độ ưu tiên trên một cột dài. Không thêm thanh tìm kiếm khi API hiện chỉ lấy tối đa 100 asset mỗi loại, vì kết quả tìm kiếm cục bộ sẽ dễ bị hiểu là toàn thư viện.
2. **Thẻ asset có phân cấp thông tin.** Mỗi thẻ/hàng dùng loại asset dạng badge nhỏ, tên và mô tả, sau đó nhóm hành động `Open`, `Duplicate to edit`, `Attach to Draft`. Hành động gắn là primary chỉ khi đích hợp lệ; các hành động khác là secondary. Hover đổi border/nền/shadow nhẹ, không dùng màu mới hoặc hiệu ứng phóng lớn; focus-visible có viền riêng và `motion-reduce` bỏ dịch chuyển. Dùng Nunito cho UI; Noto Serif chỉ khi hiển thị nội dung học dài, không áp cho metadata.
3. **Thay bản sao là khu ngữ cảnh có bước rõ.** Sau `Duplicate to edit`, hiển thị bản sao và danh sách nơi dùng gần vùng thao tác, với nhãn dễ hiểu cho `DRAFT`, `PUBLISHED`, `CLASS_PLACEMENT`, `ALLOCATION_SHARED`, `ALLOCATION_OVERRIDDEN`. Chọn một nơi thì xuất hiện xác nhận cùng phạm vi tác động; redo của Quiz/Assignment giữ mặc định không chọn. Trạng thái không có nơi dùng và lỗi lấy nơi dùng phải khác nhau; lỗi không được biểu diễn như danh sách rỗng. Không lộ ID kỹ thuật thành tiêu đề chính, nhưng có thể đặt ở chi tiết phụ để hỗ trợ đối chiếu.
4. **Copy tiếng Anh tại một nơi trong frontend.** Gom các nhãn/trạng thái trang vào cấu trúc copy hoặc helper cục bộ thay vì chuỗi lẫn trong JSX. Đổi hậu tố tên bản sao mới thành `(Copy)`; bản sao và dữ liệu đã lưu trước đó không bị đổi tên. Giữ thuật ngữ `Draft`, `Published`, `Quiz`, `Assignment`, `Flashcard` nhất quán với các trang giáo viên. Phản hồi lỗi sau thay một phần phải nêu đúng việc đã thay asset nhưng yêu cầu redo chưa gửi được.
5. **Giữ luồng dữ liệu hiện tại.** Các request tạo/gắn, nhân bản, liệt kê nơi dùng, thay và redo tiếp tục dùng API hiện có. Việc tách component trình bày chỉ cần khi giúp giảm độ dài và kiểm soát trạng thái; không tạo source of truth thứ hai. Phân biệt `roadmapId`, `nodeId`, `logicalActivityId`, `allocationId` trong nhãn và việc xác nhận; Published và lớp chỉ thay theo hành vi đã được hợp đồng hiện tại cho phép.

## Risks / Trade-offs

- **Trang vẫn có nhiều hành động** → dùng nhóm thị giác và chỉ mở phần tạo/thay khi người dùng chọn, giữ thông tin tác động sát nút xác nhận.
- **Hover gây nhiễu hoặc khó dùng trên touch** → chuyển động nhẹ, focus riêng, disabled rõ và không dùng hover làm tín hiệu duy nhất.
- **Refactor UI làm lệch nghiệp vụ A4 đang active** → giữ nguyên service calls/payload, kiểm tra lại các luồng Draft, Published, placement và redo bằng test có ý nghĩa; phối hợp thay đổi file với A4 trước khi apply.
- **Nhãn mới làm hỏng test theo text cũ** → cập nhật assertions theo hành vi và copy mới, kiểm tra type/build và các trạng thái màn hẹp/rộng trên môi trường thử.

## Migration Plan

Không có migration dữ liệu hay backend. Đưa frontend mới lên sau khi review; rollback bằng thay đổi UI trong repo frontend, các asset và attachment vẫn theo hợp đồng cũ.
