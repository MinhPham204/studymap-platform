# Proposal

## Why

Giáo viên đang gặp nhiều lối tạo/xem Quiz ở cấp roadmap, trong khi hoạt động thực tế được gắn vào node. Form Quiz còn đưa lịch Start/End của lớp vào lúc biên soạn nội dung; khu Learning activities của node khó quét, báo sai trạng thái thư viện và Content Library đếm sai cho đến khi mở từng loại.

## What Changes

- **BREAKING về vị trí thao tác:** bỏ `Create Quiz` và `View Quizzes` khỏi menu cấp roadmap của giáo viên, gồm owner và người được chia sẻ quyền sửa/xem. Giữ nguyên quyền người học xem Quiz gắn vào node; giáo viên tạo/xem Quiz trong ngữ cảnh node hoặc Content Library.
- Node Workspace dùng ba tab `Quiz`, `Assignment`, `Flashcard`. Mỗi tab hiển thị activity cùng loại đã gắn, trạng thái thư viện, tìm/chọn asset đã lưu để gắn và thao tác tạo tương ứng. `Add to library` chỉ hiện cho asset chưa được liệt kê; trạng thái đã lưu hiển thị rõ và cập nhật sau thao tác thành công.
- Tạo Quiz trong Draft node và Content Library không hỏi Start/End. Hai luồng dùng cùng cấu trúc form và quy tắc nhập Quiz; trang biên tập câu hỏi từ Content Library cũng không đặt lịch ở cấp asset. Lịch giao cho lớp là vấn đề placement/allocation riêng, không quyết định D14 trong change này.
- Tạo Quiz từ node editor hoặc Content Library chỉ giữ metadata ở trạng thái tạm trong trình duyệt. Quiz chỉ được tạo/lưu, và gắn node nếu được tạo từ editor, khi giáo viên bấm Save cho ít nhất một câu hỏi hợp lệ. Rời trang, quay lại, đóng tab hoặc đóng trình duyệt trước lần lưu đầu không tạo Quiz, câu hỏi hay attachment.
- Số lượng Quiz/Assignment/Flashcard trong Content Library được tải cho cả ba loại khi mở trang, là tổng số asset đã lưu của từng loại, không phụ thuộc tab đang chọn hoặc từ khóa tìm kiếm. Làm mới sau tạo, lưu vào thư viện hoặc xóa khỏi thư viện; trạng thái tải/lỗi không giả làm số 0.
- Hoàn thành triển khai phải tạo file báo cáo bàn giao, ghi phạm vi, file/repo thay đổi, kiểm tra đã chạy và kết quả PASS/FAIL/NOT RUN, các giới hạn còn lại. Giao diện phải tuân thủ quy tắc UI hiện có của project, đồng nhất về màu, typography, spacing và trạng thái; bố cục tinh gọn, dễ đọc, đẹp mắt, ưu tiên hover có chủ đích đi cùng focus/disabled/responsive. Không yêu cầu test giao diện bằng browser hoặc screenshot; vẫn kiểm tra logic, build và lỗi phù hợp.

## Capabilities

### New Capabilities

Không có.

### Modified Capabilities

- `reusable-learning-content`: vị trí thao tác Quiz theo node; phân loại activity bằng ba tab; trạng thái lưu thư viện; form Quiz không có lịch asset; số lượng asset đã lưu chính xác và độc lập với bộ lọc.

## Impact

Owner chính **A / A4**, F04–F05, Phase 2. Theo yêu cầu của chủ dự án, **B/C review không là điều kiện hoàn thành** change này; owner A tự chịu trách nhiệm kiểm tra và bàn giao. Dự kiến sửa `memap-frontend`, OpenSpec root và file báo cáo trong `docs` nếu phù hợp; chỉ đụng `roadmap-service` khi kiểm tra cho thấy cần hợp đồng đếm hoặc xử lý ngày tạo Quiz, không mặc định đổi API/schema. Cần giữ tương thích với `node-quiz-placement-and-library-opt-in`, `revise-content-library-page`, `content-library-open-copy-actions` và `refresh-content-library-ui` vì các change này cùng chạm vùng UI/luồng asset. D08/D09 đã xác nhận; D14 về deadline lớp còn OPEN và nằm ngoài phạm vi. Không đổi quyền truy cập, kết quả cũ, Published, lịch của dữ liệu legacy hay logic học của người học.
