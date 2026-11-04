# Proposal

## Why

Giáo viên hiện có nhiều đường tạo/gắn Quiz, Assignment và Flashcard với scope roadmap hoặc node; class placement còn từ chối Flashcard. Vì vậy hoạt động học thiếu ngữ cảnh node nhất quán, khó biết lớp nào nhìn thấy và khi nào cần Publish. Danh sách thư viện hiện tự chứa mọi asset giáo viên tạo, trái với lựa chọn mới: sau khi tạo và gắn thủ công phải hỏi có đưa vào thư viện dùng lại hay không.

## What Changes

- **BREAKING cho thao tác tạo/gắn mới:** Quiz, Assignment và Flashcard dùng chung phải gắn vào một node của Draft; cả ba loại khi giao riêng lớp phải gắn vào một node của Published qua allocation. API từ chối placement mới ở `ROADMAP` scope. Dữ liệu cũ chỉ được đọc theo identity còn lưu, không tự chuyển sang node khác.
- Trong editor, panel của topic node có khu hoạt động riêng cho **Quiz, Assignment, Flashcard**: xem bài đang gắn, tìm asset đã lưu để dùng lại, hoặc tạo thủ công rồi gắn vào đúng node. Các lối tạo từ trang xem roadmap phải dẫn tới chọn node; không coi `roadmapId` trên asset là attachment.
- Trong trang lớp, giáo viên chọn allocation/roadmap đã giao, chọn node của Published rồi tìm/gắn hoặc tạo một trong ba loại riêng lớp. Preview nêu rõ chỉ lớp này bị tác động; việc gắn riêng lớp không sửa Draft/Published chung.
- Content Library là nơi xem, tìm kiếm, tạo và quản lý Quiz/Assignment/Flashcard thuộc giáo viên. Asset tạo trực tiếp tại thư viện được liệt kê ở đó. Sau khi tạo thủ công **và gắn thành công** từ editor hoặc lớp, UI hỏi **“Lưu vào thư viện để dùng lại?”**; chọn không thì asset vẫn tồn tại ở nơi đã gắn và có thể đưa vào thư viện sau. Danh sách tìm kiếm để dùng lại chỉ hiển thị asset giáo viên được phép dùng và đã chọn lưu vào thư viện. Không nhân bản payload chỉ vì dùng lại asset.
- Assignment hỗ trợ câu trả lời dạng văn bản và nộp file như DOCX, XLSX, mã nguồn hoặc gói project; xác thực loại/kích thước/quyền file ở server và lưu tham chiếu file cho bài nộp. Không chạy file hoặc tự chấm AI trong change này.
- Giữ copy-on-edit, quyền sở hữu, snapshot bài làm, notification sau commit và Draft/Published hiện hành theo A4. Asset đã có nơi dùng không được sửa payload trực tiếp.
- **Hợp đồng bàn giao C3:** Quiz có thể được giáo viên chọn làm điều kiện mở node sau khi đạt ngưỡng; Assignment không chặn mở node. Tuy nhiên Quiz chưa hoàn thành hoặc Assignment chưa nộp khiến tiến độ node/roadmap chưa thể đầy đủ; Flashcard không tác động tiến độ. Change này chỉ chuẩn hóa tạo/gắn và ghi hợp đồng, **không triển khai** gate, phép tính tiến độ, deadline hay AI/chấm tự động. Người phụ trách C3 (C) quyết định và triển khai ngưỡng đạt cùng quy tắc tiến độ sau; trạng thái chờ chấm và nhiều Quiz tại node cần được làm rõ trong C3 với B khi liên quan kết quả assessment.
- Sau khi hoàn thành toàn bộ task phải có file báo cáo bàn giao. Mọi giao diện mới/sửa phải tuân thủ rule giao diện đã soạn, đồng nhất với toàn dự án, có bố cục và phân cấp thị giác đẹp, dễ đọc, trạng thái rõ ràng và ưu tiên hover phù hợp. Change này không yêu cầu test giao diện bằng điều khiển màn hình; các kiểm tra API, logic, build và tài liệu vẫn thực hiện theo phạm vi task.

## Capabilities

### New Capabilities

Không có.

### Modified Capabilities

- `reusable-learning-content`: đổi quy tắc thư viện tự động thành opt-in sau tạo/gắn thủ công; yêu cầu cả ba loại có node đích rõ ràng ở Draft hoặc allocation; bổ sung class Flashcard, tìm kiếm/chọn asset đã lưu và nộp file Assignment với quyền đúng phạm vi.

## Impact

Owner triển khai change này **A / A4 tiếp nối**, F04–F05, Phase 2; hợp đồng assessment/submission và allocation/placement cần tương thích với phần B/C đang sở hữu, còn ngưỡng đạt thuộc C3 do C thực hiện sau. **Theo quyết định của chủ dự án, change này không cần B hoặc C review và review đó không là điều kiện hoàn thành.** Repo dự kiến `memap-frontend`, `roadmap-service`, `storage-service` nếu cần siết file, `docs` và OpenSpec root; không tạo service mới. Phụ thuộc A1/A2/A4, B2, C2 và các API Draft/Published/placement hiện có. Change `refresh-content-library-ui` đang hoạt động và sửa cùng trang, nên khi apply phải đối chiếu để giữ thay đổi của change đó.

Hiện `reusable-learning-content` và F04/F05 mô tả tự đưa asset tạo ở node vào thư viện và cho activity cấp roadmap; delta này cập nhật đúng những điểm đã được chủ dự án chốt. D01/D02 đã có hướng nghiệp vụ; ngưỡng đạt và công thức cụ thể do C chốt tại C3, còn D03/D14 vẫn OPEN. C3 completion/gate và F08 deadline nằm ngoài nghiệm thu change này.
