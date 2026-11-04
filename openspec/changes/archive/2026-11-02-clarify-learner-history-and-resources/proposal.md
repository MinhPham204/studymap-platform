# Proposal: Clarify learner history and resources

## Why

Màn xem roadmap đang dùng “Learning History” cho lịch sử Focus lưu trên thiết bị, trong khi tài liệu hướng dẫn còn hứa hẹn Version History của full roadmap graph, trái với Published-current. Danh mục Roadmap resources hiện chỉ là danh sách link đơn giản, thiếu ngữ cảnh học tập và hành động rõ ràng.

## What Changes

- Đổi khu Focus thành **Focus Session History** và khu “Session Snapshot” thành **Study Overview**; phân biệt tiến độ hiện tại với số liệu của phiên Focus gần nhất. Ghi rõ giới hạn lưu local hiện tại, tách dữ liệu theo learner/roadmap; không quảng bá nó là lịch sử học tập lâu dài.
- Bỏ lời hứa về Version History/full graph picker trong UI và user manual. Kết quả quiz/submission cũ vẫn giữ ngữ cảnh/version ID nếu có; chỉ hiển thị lịch sử kết quả ở nơi thực sự có dữ liệu, không tạo graph cũ để chọn/khôi phục.
- Thiết kế lại **Roadmap resources** thành mục lục read-only của Published hiện hành: nhóm theo thứ tự node, metadata tài liệu, nhãn required, hành động mở/tải/link rõ ràng, điều hướng về node, trạng thái rỗng và tương tác responsive/accessibility.
- Giữ storage permission hiện có và kiểm tra đường dẫn file dùng backend base URL. Không thêm REST writer, không đưa tài liệu ra ngoài node.

## Capabilities

### New Capabilities

- `learner-roadmap-history-presentation`: Tên gọi và hiển thị đúng nguồn dữ liệu Focus, tiến độ hiện tại và bằng chứng học cũ.
- `roadmap-resource-catalog-presentation`: Mục lục tài liệu Published theo node với metadata và hành động phù hợp.

### Modified Capabilities

Không có. Các hợp đồng Published/Draft và tài liệu node giữ nguyên.

## Impact

Owner chính: A (A3/F01, frontend roadmap/editor). Theo yêu cầu chủ dự án, change này không cần B hoặc C review; owner A hoàn thành trực tiếp. Repo dự kiến: `memap-frontend`, `docs`, OpenSpec root. Backend focus-history nhiều thiết bị là quyết định/phạm vi riêng nếu được yêu cầu. Không migration graph hoặc reset database. Giao diện bắt buộc tuân thủ `typography.instructions.md`, `color-palette.instructions.md` và component hiện có để đồng nhất toàn project; ưu tiên hover. Không chạy UI test cho change này. Sau khi hoàn thành mọi task triển khai, bắt buộc tạo implementation report và ghi PASS/FAIL/NOT RUN trung thực.
