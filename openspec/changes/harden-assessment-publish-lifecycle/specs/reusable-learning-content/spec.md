# Spec Delta

## ADDED Requirements

### Requirement: Nội dung con của asset bất biến cũng bị chặn ghi
Khi một Quiz hoặc Flashcard đã bất biến (đã gắn vào Published hoặc placement lớp, hoặc là bài AI đã xuất bản), hệ thống MUST từ chối mọi đường ghi vào nội dung con của nó: thêm, sửa, xóa, sắp xếp lại câu hỏi hoặc thẻ và import thẻ. Lỗi MUST giống lỗi bất biến của chính asset và chỉ dẫn nhân bản để sửa tiếp. Đường đọc MUST không bị ảnh hưởng.

#### Scenario: Sửa câu hỏi của quiz đã vào Published
- **WHEN** chủ quiz sửa nội dung một câu hỏi của quiz đang được gắn vào Published hiện hành
- **THEN** hệ thống từ chối với lỗi bất biến, câu hỏi và đáp án giữ nguyên, kết quả và snapshot của lượt làm cũ không đổi

#### Scenario: Thêm hoặc xóa câu hỏi của quiz đang dùng trong lớp
- **WHEN** chủ quiz thêm hoặc xóa một câu hỏi của quiz đang có placement lớp còn hoạt động
- **THEN** hệ thống từ chối với lỗi bất biến và quiz không đổi số câu hay thứ tự

#### Scenario: Sắp xếp lại hoặc import thẻ vào bộ đã bất biến
- **WHEN** chủ bộ flashcard đã bất biến sắp xếp lại thẻ hoặc import thẻ (kể cả chế độ thay thế)
- **THEN** hệ thống từ chối với lỗi bất biến và danh sách thẻ giữ nguyên

#### Scenario: Quiz tự do vẫn sửa được
- **WHEN** chủ quiz chưa gắn vào Published hoặc placement nào sửa câu hỏi
- **THEN** hệ thống lưu thay đổi như hiện tại

#### Scenario: Nhân bản rồi sửa
- **WHEN** chủ quiz nhân bản quiz đã bất biến rồi sửa câu hỏi trên bản sao
- **THEN** hệ thống lưu thay đổi trên bản sao có asset ID mới và quiz nguồn giữ nguyên

#### Scenario: Người không phải chủ
- **WHEN** teacher không phải chủ quiz gọi đường ghi nội dung con của quiz đó
- **THEN** hệ thống từ chối vì không phải chủ, không phụ thuộc trạng thái bất biến

### Requirement: Bản sao của Quiz giữ đủ câu hỏi để sửa độc lập
Khi nhân bản một Quiz, hệ thống MUST tạo cho bản sao đầy đủ câu hỏi của bản nguồn (không gồm câu đã xóa) mà các endpoint câu hỏi liệt kê, đọc và sửa được. Câu hỏi và phương án của bản sao MUST có định danh mới, đáp án đúng MUST trỏ đúng phương án của bản sao, và bản nguồn MUST không đổi. Quiz chỉ có câu hỏi dạng nhúng (không có bản ghi câu hỏi riêng) MUST nhân bản đủ câu hỏi như nhau.

#### Scenario: Liệt kê và sửa câu hỏi trên bản sao
- **WHEN** chủ quiz nhân bản một quiz có hai câu hỏi rồi liệt kê và sửa một câu hỏi của bản sao
- **THEN** danh sách của bản sao có đủ hai câu, việc sửa lưu thành công, và hai câu của bản nguồn giữ nguyên nội dung

#### Scenario: Ghi câu hỏi trên bản sao không làm mất câu đã chép
- **WHEN** chủ quiz thêm, xóa hoặc sắp xếp lại câu hỏi trên bản sao
- **THEN** các câu hỏi còn lại của bản sao vẫn có đủ, không bị thay bằng danh sách rỗng

#### Scenario: Phương án và đáp án đúng của câu trắc nghiệm
- **WHEN** chủ quiz nhân bản một quiz có câu trắc nghiệm có đáp án đúng
- **THEN** các phương án của bản sao có id mới khác bản nguồn và đáp án đúng của bản sao trỏ tới phương án tương ứng của bản sao, không trỏ tới id của bản nguồn

#### Scenario: Quiz chỉ có câu hỏi nhúng
- **WHEN** chủ quiz nhân bản một quiz mà câu hỏi chỉ nằm trong danh sách nhúng của quiz
- **THEN** bản sao có đủ các câu hỏi đó, đọc được qua các endpoint câu hỏi
