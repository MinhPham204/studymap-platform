# roadmap-resource-catalog-presentation Specification

## Purpose

Người học dùng một danh mục tài liệu Published theo node để tìm đúng tài liệu, hiểu vai trò của nó và đi tới node tương ứng.

## Requirements

### Requirement: Danh mục tài liệu Published theo node

Roadmap resources MUST là projection read-only của `Node.resources` trong Published hiện hành, nhóm theo node với thứ tự ổn định và resource theo `order`. Mỗi tài liệu MUST hiển thị tiêu đề, loại, mục đích, required/reference và hành động mở phù hợp; node có hành động mở panel node riêng. Không tạo resource cấp roadmap độc lập.

#### Scenario: Nhiều node và tài liệu
- **WHEN** Published có tài liệu ở nhiều Topic/Resource node
- **THEN** danh mục hiển thị nhóm node, số tài liệu, thứ tự trong node và cho tìm theo tên tài liệu/node mà không đổi dữ liệu gốc

#### Scenario: Chọn node
- **WHEN** người học kích hoạt Open node tại một nhóm
- **THEN** danh mục đóng, canvas focus node đó và panel tài liệu của chính node được mở

#### Scenario: Mở file hoặc link
- **WHEN** người học chọn hành động trên một tài liệu
- **THEN** PDF/ảnh/video hỗ trợ mở inline, file không hỗ trợ preview có hành động tải và nhãn rõ, URL ngoài hợp lệ mở theo chính sách URL; storage kiểm tra quyền hiện hành tại request

#### Scenario: Trống, không có kết quả và quyền bị thu hồi
- **WHEN** Published không có tài liệu, tìm kiếm không khớp, hoặc quyền file bị thu hồi
- **THEN** giao diện hiển thị trạng thái tương ứng; không lộ nội dung file và không biến URL đã hiển thị thành quyền lâu dài

### Requirement: Giao diện danh mục dễ dùng

Danh mục MUST theo typography/color rules hiện có, hoạt động trên màn hình nhỏ, có close bằng keyboard, focus-visible và hover rõ. Hành động Open node và mở/tải tài liệu MUST phân biệt bằng nhãn và vùng bấm.

#### Scenario: Keyboard và màn hình nhỏ
- **WHEN** người học mở danh mục trên mobile hoặc dùng bàn phím
- **THEN** nội dung cuộn trong modal, hành động không bị che, focus có thể nhìn thấy và modal đóng bằng nút hoặc Escape
