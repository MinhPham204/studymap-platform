# Design

## Context

Xem `proposal.md`. `ContentLibraryPage.tsx` hiện dùng tab loại asset, form metadata chung và state `destinationMode` dùng cho mọi hàng. `ContentLibraryService.create` tạo asset đã listed nhưng chưa gắn. Frontend đã có form/luồng biên soạn riêng cho Quiz, Assignment và Flashcard ở editor, lớp hoặc trang quản lý; change `node-quiz-placement-and-library-opt-in` đang sửa cùng hợp đồng.

## Goals / Non-Goals

**Goals:** Một trang gồm ba nhóm dễ nhận biết; mỗi nhóm tạo bằng UI phù hợp; thao tác gắn mở từ asset và xác nhận một node đích.

**Non-Goals:** Đổi identity asset, tự Publish, đổi công thức tiến độ/kết quả, chuyển dữ liệu legacy hay tái cấu trúc service.

## Decisions

1. Hiển thị ba nhóm Assignment, Quiz, Flashcard với tìm kiếm và trạng thái tải/rỗng/lỗi theo nhóm. Có thể mở rộng/thu gọn nhóm trên màn hẹp; nhóm và nút tạo vẫn nhận biết được. Tránh một bộ chọn loại duy nhất vì yêu cầu là mỗi loại có điểm vào tạo riêng.
2. Tái sử dụng form/luồng tạo theo loại đang có, bổ sung chế độ tạo trong thư viện nếu cần. Quiz cần đường vào biên soạn câu hỏi; Assignment giữ cấu hình hình thức nộp; Flashcard cần biên soạn thẻ. Sau khi tạo, quay về đúng nhóm và giữ asset để giáo viên tiếp tục chỉnh hoặc gắn. Đối chiếu API hiện có trước khi bổ sung writer; `POST /api/v1/content-library/assets` hiện chỉ nhận metadata nên không được giả định đã biên soạn nội dung đầy đủ.
3. Mỗi hàng asset mở hộp thoại gắn với asset ID/loại cố định. Trong hộp thoại, chọn Draft roadmap → node hoặc lớp do giáo viên quản lý → allocation → node Published; preview nêu rõ phạm vi, xác nhận mới gọi `attachActivityToDraft` hoặc `addPlacement`. Chọn lại đích hoặc đóng hộp thoại không tạo bản ghi. Quyền và node hợp lệ vẫn được server kiểm tra.
4. Giữ các thao tác Open, Duplicate to edit, Remove from library và replace ở ngữ cảnh asset. Đối chiếu change `refresh-content-library-ui` và `node-quiz-placement-and-library-opt-in` trước khi sửa cùng file; delta mới về node/opt-in được ưu tiên cho thao tác tạo/gắn mới.
5. Giao diện phải dùng token, typography, khoảng cách, màu sắc và mẫu thành phần hiện hữu để thống nhất với Memap. Tạo phân cấp thị giác rõ, khoảng trắng hợp lý, trạng thái thao tác dễ đọc và hover tinh tế cho các phần tử tương tác; hover đi cùng focus-visible và trạng thái disabled, không là tín hiệu duy nhất. Hoàn thiện bố cục ở desktop/mobile bằng rà soát code/CSS hiện có; không cần browser walkthrough, screenshot hay kiểm thử giao diện theo yêu cầu chủ dự án.

## Risks / Trade-offs

- Ba nhóm có thể làm trang dài → điều hướng nhóm rõ và trạng thái mở/đóng phù hợp màn hẹp.
- API tạo metadata không đủ cho nội dung từng loại → dùng luồng biên soạn hiện có, chỉ bổ sung API nếu thiếu khả năng lưu asset thư viện theo đúng quyền.
- State chọn asset/đích cũ có thể gây gắn nhầm → đặt state trong một phiên hộp thoại và reset khi đổi asset hoặc đóng.
- Hai change active cùng sửa trang → đối chiếu diff/spec trước apply, không ghi đè thay đổi chưa commit.
- Giao diện mới có thể lệch visual language hiện tại → dùng đúng design tokens, typography, component patterns và tương tác hover/focus của project; kiểm tra bằng code review nội bộ, không yêu cầu UI test.

## Migration Plan

Không chuyển dữ liệu. Triển khai UI sau khi đối chiếu API hiện hành; rollback UI giữ nguyên asset và attachment đã lưu.
