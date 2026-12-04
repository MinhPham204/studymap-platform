# Spec Delta

## Purpose

Liệt kê roadmap được chia sẻ hoặc giao cho người dùng, mỗi roadmap một mục, giữ riêng ngữ cảnh học và tiến độ của từng lớp hay lượt chia sẻ trực tiếp.

## ADDED Requirements

### Requirement: Mỗi roadmap một mục kèm danh sách nguồn
Danh sách roadmap được chia sẻ MUST trả mỗi roadmap đúng một mục. Mục MUST có danh sách nguồn: mỗi lượt giao lớp hiện hành mà người dùng thuộc đối tượng và lượt chia sẻ trực tiếp (quyền VIEW/EDIT) là một nguồn riêng, không gộp hai lượt giao thành một.

#### Scenario: Một roadmap giao cho hai lớp và chia sẻ trực tiếp
- **WHEN** học sinh thuộc hai lớp cùng được giao roadmap R và R cũng được chia sẻ trực tiếp cho học sinh đó
- **THEN** danh sách có một mục R với ba nguồn: hai lượt giao (mỗi lượt có lớp và `allocationId` riêng) và một nguồn chia sẻ trực tiếp

#### Scenario: Hai lượt giao trong cùng lớp
- **WHEN** một lớp giao R cho cả lớp và giao R thêm một lần cho nhóm mà học sinh thuộc về
- **THEN** mục R có hai nguồn của cùng lớp, phân biệt bằng tên nhóm

#### Scenario: Rời lớp
- **WHEN** học sinh không còn là thành viên lớp hoặc nhóm của một lượt giao
- **THEN** nguồn đó biến mất; nếu R không còn nguồn nào thì mục R biến mất

### Requirement: Ngữ cảnh và tiến độ riêng theo nguồn
Mỗi nguồn MUST mang tiến độ của chính nó: lượt giao dùng tiến độ theo `allocationId`, chia sẻ trực tiếp dùng tiến độ tự học. Hệ thống MUST NOT cộng hay kế thừa tiến độ giữa các nguồn. Nguồn lượt giao MUST có tên lớp, tên nhóm khi giao cho nhóm, ngày bắt đầu, hạn và trạng thái Published khả dụng.

#### Scenario: Học ở lớp A
- **WHEN** học sinh hoàn thành 3 node khi mở R từ lớp A
- **THEN** nguồn lớp A có tiến độ 3; nguồn lớp B và nguồn chia sẻ trực tiếp không đổi

#### Scenario: Hạn riêng từng lớp
- **WHEN** lớp A đặt hạn ngày 15 và lớp B đặt hạn ngày 20
- **THEN** mỗi nguồn trả đúng hạn của lượt giao đó

### Requirement: Phần chung của mục không chứa dữ liệu riêng lớp
Tên, mô tả, danh mục, preview, số topic và thời điểm cập nhật của mục MUST lấy từ Published hiện hành khi mục có ít nhất một nguồn lượt giao; khi chỉ có chia sẻ trực tiếp, giữ cách chọn nội dung theo quyền như hiện nay. Mục MUST NOT chứa bài riêng của lớp, số hoạt động của lớp hay tiến độ gộp. Draft MUST NOT lộ cho người học qua lượt giao.

#### Scenario: Quiz riêng chỉ ở lớp A
- **WHEN** lớp A có quiz đặt riêng còn lớp B thì không
- **THEN** phần chung của mục R không nhắc quiz đó; chỉ khi mở R từ lớp A học sinh mới thấy quiz

#### Scenario: Roadmap chưa có Published
- **WHEN** lượt giao trỏ tới roadmap không có Published hợp lệ
- **THEN** nguồn đó có trạng thái Published không khả dụng và mục không hiện tên hay nội dung Draft

### Requirement: Phân trang, tìm kiếm, lọc và sắp xếp theo roadmap
Phân trang, `totalElements`, tìm kiếm, `categoryId` và `sort` MUST áp dụng trên mục roadmap, dựa trên phần chung của mục. Sắp xếp `updated` dùng thời điểm cập nhật của mục. Tập roadmap trả về MUST không rộng hơn tập mà người dùng đang có quyền thấy.

#### Scenario: Tổng số theo roadmap
- **WHEN** người dùng có 6 roadmap tạo thành 16 nguồn và gọi trang 1 cỡ 6
- **THEN** `totalElements` là 6, `totalPages` là 1 và một roadmap không bị tách sang hai trang

#### Scenario: Tìm kiếm không lộ Draft
- **WHEN** người dùng tìm theo tên chỉ có trong Draft của roadmap được giao
- **THEN** roadmap đó không xuất hiện

### Requirement: Thẻ Shared hiện từng nguồn và mở đúng ngữ cảnh
Thẻ MUST hiện phần chung một lần và một dòng cho mỗi nguồn với tên lớp (hoặc "Shared directly"), nhóm, tiến độ và hạn. Bấm một dòng MUST mở roadmap với đúng `classId` và `allocationId` của nguồn đó, hoặc không kèm ngữ cảnh lớp khi là chia sẻ trực tiếp. Thẻ một nguồn MUST mở được khi bấm cả thẻ; thẻ nhiều nguồn MUST yêu cầu chọn dòng. Thẻ nhiều hơn hai nguồn MUST thu gọn phần còn lại và mở rộng được bằng bàn phím.

#### Scenario: Thẻ ba nguồn
- **WHEN** học sinh bấm dòng "Dự án Full-stack - K01" trên thẻ R
- **THEN** trang học mở R với `classId` và `allocationId` của lượt giao đó

#### Scenario: Thẻ một nguồn
- **WHEN** R chỉ được giao qua một lớp và học sinh bấm vào tiêu đề thẻ
- **THEN** trang học mở R trong ngữ cảnh lớp đó như trước

### Requirement: Lượt giao chưa bắt đầu
Dòng của lượt giao có ngày bắt đầu trong tương lai MUST hiện ngày bắt đầu và MUST NOT mở trang học; quyền truy cập vẫn do API mở lượt giao quyết định.

#### Scenario: Chưa tới ngày bắt đầu
- **WHEN** lượt giao lớp A bắt đầu ngày mai
- **THEN** dòng lớp A hiện "Starts" kèm ngày và không mở được; các dòng khác vẫn mở bình thường

### Requirement: Số topic đúng khi danh sách không gửi node
Số topic trên thẻ MUST tính từ preview khi mục không gửi danh sách node. Thẻ MUST NOT hiện "0 topics" cho roadmap có node trong preview.

#### Scenario: Roadmap 8 node chỉ được giao qua lớp
- **WHEN** mục R chỉ có nguồn lượt giao và preview có 8 node
- **THEN** thẻ hiện "8 topics"
