# Spec Delta

## Purpose

Cho người học hỏi đáp về bài học trong một node roadmap, trả lời dựa trên nội dung node hiện hành mà họ có quyền đọc, có ngữ cảnh roadmap và phân biệt rõ phần lấy từ bài học với phần kiến thức nền.

## ADDED Requirements

### Requirement: Ưu tiên nội dung node khi trả lời
Khi nội dung node hiện hành chứa thông tin trả lời câu hỏi, chatbot SHALL trả lời dựa trên nội dung đó và MUST NOT mâu thuẫn với nó. Câu trả lời MUST NOT gắn nhãn hoặc trình bày kiến thức nền như thể lấy từ bài học.

#### Scenario: Câu hỏi có trong bài học
- **WHEN** người học hỏi "Map lưu dữ liệu như thế nào?" trên node có câu "Theo cặp key và value, mỗi key là duy nhất"
- **THEN** câu trả lời nêu cặp key–value và key duy nhất, không kèm thông báo "ngoài bài học"

#### Scenario: Kiến thức nền khác với bài học
- **WHEN** nội dung node đưa một định nghĩa và kiến thức chung của model diễn đạt khác
- **THEN** câu trả lời giữ định nghĩa của node; phần bổ sung (nếu có) được ghi là ngoài bài học

### Requirement: Trả lời câu cùng chủ đề bằng kiến thức nền có ghi rõ
Khi câu hỏi thuộc chủ đề của node hoặc roadmap nhưng nội dung node không đủ, chatbot SHALL trả lời bằng kiến thức nền và MUST kèm một câu nói rõ phần đó không có trong bài học hiện tại. Chatbot MUST NOT trả câu từ chối cố định cho loại câu hỏi này.

#### Scenario: So sánh cấu trúc dữ liệu cùng chủ đề
- **WHEN** trên node "Collections và Stream" người học hỏi nên chọn HashMap, LinkedHashMap hay TreeMap để giữ thứ tự chèn
- **THEN** chatbot trả lời có lập luận và ghi rõ nội dung so sánh này không có trong bài học hiện tại

#### Scenario: Vận dụng khái niệm node chỉ nêu tên
- **WHEN** node nêu chủ đề "So sánh List, Set, Map" và người học hỏi nên dùng List hay Set cho danh sách email không trùng
- **THEN** chatbot đề xuất Set kèm lý do, không trả lời "chưa tìm thấy thông tin"

### Requirement: Từ chối câu hỏi lạc đề
Chatbot SHALL từ chối ngắn gọn câu hỏi không liên quan tới chủ đề của node hoặc roadmap và gợi ý quay lại nội dung học. Lời chào hỏi xã giao vẫn được đáp thân thiện như hiện tại.

#### Scenario: Câu hỏi ngoài lĩnh vực
- **WHEN** trên node Java Collections người học hỏi công thức nấu phở
- **THEN** chatbot từ chối, không trả lời nội dung đó và gợi ý hỏi về bài học

#### Scenario: Chào hỏi
- **WHEN** người học chỉ gửi "xin chào"
- **THEN** chatbot đáp lại ngắn và hỏi người học muốn tìm hiểu gì, không từ chối

### Requirement: Dùng toàn bộ node khi nằm trong ngân sách
Khi văn bản node hiện hành có độ dài không vượt ngân sách ngữ cảnh đã cấu hình, chatbot SHALL đưa toàn bộ văn bản node vào ngữ cảnh trả lời. Khi vượt ngân sách, chatbot SHALL chọn các đoạn liên quan từ cùng nguồn hiện hành và MUST NOT dùng đoạn của node, roadmap hoặc revision khác.

#### Scenario: Node ngắn
- **WHEN** node có 1 500 ký tự và ngân sách là 12 000 ký tự
- **THEN** ngữ cảnh gửi model chứa đủ văn bản node, kể cả phần không trùng từ khóa với câu hỏi

#### Scenario: Node dài vượt ngân sách
- **WHEN** node dài hơn ngân sách
- **THEN** ngữ cảnh chỉ gồm các đoạn là chuỗi con của văn bản nguồn hiện hành, tổng độ dài không vượt ngân sách

#### Scenario: Node rỗng
- **WHEN** node không có văn bản
- **THEN** chatbot trả thông báo node chưa có nội dung và không gọi model

### Requirement: Ngữ cảnh roadmap trong phạm vi quyền đọc
Chatbot SHALL cung cấp cho model tên roadmap, tên node hiện tại và tên kèm đoạn trích ngắn của các node nối trực tiếp trước và sau, lấy từ cùng nguồn roadmap mà người dùng có quyền đọc. Ngữ cảnh này MUST NOT được trình bày như nội dung bài học của node hiện tại.

#### Scenario: Node liền trước chứa kiến thức liên quan
- **WHEN** node trước nối vào node hiện tại có câu "Set không chứa phần tử trùng" và người học hỏi về Set trên node hiện tại
- **THEN** câu trả lời có thể dùng thông tin đó và nhắc rằng nó thuộc bài trước

#### Scenario: Không có quyền đọc roadmap
- **WHEN** người dùng mất quyền đọc roadmap
- **THEN** yêu cầu bị từ chối như hiện tại, không trả tên hay đoạn trích của node nào

#### Scenario: Node không có cạnh nối
- **WHEN** node không có node trước hoặc sau
- **THEN** chatbot vẫn trả lời với tên roadmap và tên node, không lỗi

### Requirement: Mở rộng API nguồn chat tương thích ngược
API nguồn chat của roadmap SHALL tiếp tục trả các trường hiện có với cùng ý nghĩa và quyền đọc, và SHALL chỉ thêm trường mới. Phía chatbot MUST xử lý được response thiếu các trường mới.

#### Scenario: Client cũ
- **WHEN** consumer chỉ đọc roadmapId, nodeId, revision và plainText
- **THEN** các trường này giữ nguyên giá trị và kiểu như trước

#### Scenario: Roadmap service chưa cập nhật
- **WHEN** chatbot nhận response không có trường ngữ cảnh roadmap
- **THEN** chatbot vẫn trả lời bằng nội dung node, không lỗi

### Requirement: Viết lại câu hỏi lỗi không chặn trả lời
Khi bước diễn giải câu hỏi nối tiếp theo lịch sử hội thoại thất bại hoặc trả rỗng, chatbot SHALL dùng câu hỏi gốc để lấy ngữ cảnh và tiếp tục trả lời, và SHALL ghi log chỉ gồm mã lỗi an toàn. Lỗi của chính bước sinh câu trả lời vẫn trả lỗi an toàn như hiện tại.

#### Scenario: Rewrite timeout
- **WHEN** người học hỏi câu nối tiếp và bước rewrite hết thời gian chờ
- **THEN** người học nhận câu trả lời dựa trên câu hỏi gốc, không nhận HTTP 503

#### Scenario: Model trả lời lỗi
- **WHEN** lần gọi sinh câu trả lời thất bại
- **THEN** API trả mã lỗi chat không khả dụng, không lưu cặp hỏi–đáp

### Requirement: Bộ đánh giá chất lượng có thể lặp lại
Change SHALL đi kèm bộ câu hỏi đánh giá cố định trên dữ liệu demo local, chia ba mức (nhắc lại, giải thích/so sánh, vận dụng/ngoài node) và một mục câu lạc đề, cùng tiêu chí đạt cho từng câu. Kết quả chạy với model thật MUST ghi rõ ngày, model và môi trường; chưa chạy thì ghi NOT RUN.

#### Scenario: So sánh trước và sau
- **WHEN** chạy bộ đánh giá trên bản trước và sau thay đổi với cùng model
- **THEN** báo cáo liệt kê từng câu với kết quả đạt/không đạt và độ trễ

#### Scenario: Test tự động không gọi provider
- **WHEN** chạy test của service
- **THEN** các test về ghép ngữ cảnh và chính sách prompt dùng model stub, không gọi provider thật
