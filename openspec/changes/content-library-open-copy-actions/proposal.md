# Proposal

## Why

`Open` hiện dẫn giáo viên vào các màn hình có khả năng sửa asset nguồn, còn `Copy` tạo asset mới ngay rồi lập tức hỏi nơi thay trước khi giáo viên chỉnh và đánh giá bản sao. Luồng này làm mờ ranh giới xem, sao chép, lưu và thay nội dung, đồng thời có thể tạo bản sao không mong muốn.

## What Changes

- **BREAKING về hành vi UI:** `Open` chỉ mở Quiz, Assignment hoặc Flashcard ở chế độ chỉ xem; không cho sửa payload asset nguồn từ đường vào này.
- `Copy` mở một working copy tạm từ snapshot asset nguồn. Working copy chưa có asset ID mới trong catalog và không thay attachment/placement nào.
- Giáo viên chỉnh working copy rồi chủ động `Save copy` hoặc `Discard`. Chỉ `Save copy` mới tạo asset ID mới và lưu vào thư viện; lưu xong chỉ thông báo thành công, không tự hỏi hoặc tự thay ở nơi dùng.
- Việc thay asset bằng bản copy là thao tác riêng do giáo viên chủ động bắt đầu sau khi bản copy đã được lưu; khi đó mới chọn đúng Draft, Published attachment hoặc class placement cần thay.
- Khi rời editor trong ứng dụng bằng Back, Close hoặc điều hướng khác và có thay đổi chưa lưu, hiển thị dialog `Save copy` / `Discard` / `Continue editing`. Chọn Discard không tạo asset mới.
- Khi đóng tab, reload hoặc đóng trình duyệt, dùng cảnh báo native `beforeunload`; đồng thời lưu working copy cục bộ để đề nghị khôi phục ở lần mở sau. Trình duyệt không cho hiển thị dialog tùy biến hoặc bảo đảm request Save trong lúc đóng.
- Giao diện preview, copy editor, dialog rời trang và phục hồi draft MUST tuân thủ design tokens, typography, spacing, component patterns và trạng thái tương tác của project; ưu tiên hover có chủ đích, focus-visible, disabled/loading rõ và responsive hợp lý.
- Sau khi hoàn thành toàn bộ task phải có file báo cáo bàn giao. Theo yêu cầu chủ dự án, change này không cần B/C review và không yêu cầu UI test/browser walkthrough; vẫn phải chạy kiểm tra code, build và logic phù hợp.

## Capabilities

### New Capabilities

Không có.

### Modified Capabilities

- `reusable-learning-content`: tách hành vi xem asset nguồn, chỉnh working copy chưa lưu, lưu bản copy và chủ động thay ở nơi dùng.

## Impact

Owner chính A / A4, F04–F05, Phase 2. Repo dự kiến `memap-frontend` và `roadmap-service`; có thể cần API tạo asset từ payload working copy theo một lần lưu thay vì gọi duplicate ngay khi bấm `Copy`. Tận dụng API đọc asset hiện có và quy tắc copy-on-edit/replace của `reusable-learning-content`; không thay đổi lịch sử evidence, Published hiện hành hoặc kết quả học khi chỉ Open, Copy, Save hay Discard. Phụ thuộc giao diện đã triển khai trong `revise-content-library-page`; cần đối chiếu `node-quiz-placement-and-library-opt-in` và `a4-roadmap-duplication-content-reuse`. Không tự quyết ngưỡng điểm, deadline hay completion còn OPEN.
