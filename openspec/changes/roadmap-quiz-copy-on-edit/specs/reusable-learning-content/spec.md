# Spec Delta

## MODIFIED Requirements

### Requirement: Sửa Quiz/Assignment/Flashcard bằng tài nguyên nhân bản
Khi mutation guard không cho sửa trực tiếp Quiz/Assignment/Flashcard đang được dùng, hệ thống MUST tạo bản sao có asset ID mới để giáo viên chỉnh độc lập. Tài nguyên nguồn MUST giữ nguyên nội dung; bản sao MUST không kéo theo attachments, lớp, quyền chia sẻ hoặc kết quả cũ. Với Quiz sửa từ Roadmap Editor, bản sao MUST chỉ tồn tại như asset Draft-only và thay đúng attachment trong Draft node hiện tại; với Quiz sửa từ Content Library, bản sao MUST được lưu trong Library và MUST NOT tự thay attachment. Luồng sửa mới MUST không tạo revision trên cùng asset.

#### Scenario: Sửa Quiz đã Published từ Roadmap Editor
- **WHEN** giáo viên sửa Quiz Q đã được Published hoặc được allocation dùng từ attachment Quiz trong Draft node N
- **THEN** hệ thống tạo Quiz Q2 cùng toàn bộ câu hỏi, thay Q bằng Q2 chỉ tại logical activity của N trong Draft hiện tại; Q, Published, allocation và evidence cũ không đổi, Q2 không được tự đưa vào Library

#### Scenario: Sửa Quiz đang học
- **WHEN** giáo viên chọn sửa Quiz Q đang gắn trên Published
- **THEN** hệ thống tạo Quiz Q2 có asset ID riêng để chỉnh; Q và các bài đã làm trên Q không đổi

#### Scenario: Sửa Quiz được nhiều node hoặc roadmap dùng
- **WHEN** Quiz Q được tham chiếu ở nhiều node hoặc roadmap và giáo viên lưu bản sửa từ Draft node N
- **THEN** chỉ attachment đã chọn trong N đổi sang Q2; mọi attachment khác vẫn trỏ Q

#### Scenario: Sửa Quiz từ Content Library
- **WHEN** giáo viên sửa Quiz Q có tham chiếu cần bảo vệ từ Content Library
- **THEN** hệ thống tạo Quiz Q2 trong Library, không thay attachment của bất kỳ roadmap, node hoặc allocation nào

#### Scenario: Nhân bản Assignment
- **WHEN** giáo viên nhân Assignment A từ nội dung đã chọn và đặt tên B
- **THEN** B có asset ID riêng, không có bài nộp hoặc nơi gắn của A

#### Scenario: Sửa Flashcard đang dùng
- **WHEN** giáo viên chọn sửa Flashcard F đang gắn trên Published
- **THEN** hệ thống tạo Flashcard F2 có asset ID riêng để chỉnh; F và những nơi đang gắn F giữ nguyên cho tới khi giáo viên xác nhận thay

#### Scenario: Quiz chỉ được dùng trong Draft
- **WHEN** Quiz chỉ có tham chiếu Draft và mutation guard cho phép sửa trực tiếp
- **THEN** hệ thống lưu trực tiếp theo quyền hiện có; nếu guard từ chối, dùng luồng tạo bản sao phù hợp với nguồn chỉnh sửa

#### Scenario: Bản sao không được tạo đầy đủ
- **WHEN** tạo Quiz, tạo bất kỳ câu hỏi nào, hoặc cập nhật Draft attachment thất bại
- **THEN** thao tác thất bại toàn bộ, không để lại Quiz/câu hỏi một phần, Quiz mồ côi hoặc attachment cập nhật dở dang; nội dung đang sửa vẫn còn trên editor

#### Scenario: Draft thay đổi đồng thời hoặc quyền bị thu hồi
- **WHEN** checkpoint, attachment, quyền sở hữu Quiz hoặc quyền sửa Draft không còn khớp lúc lưu
- **THEN** hệ thống từ chối thao tác, không thay Draft/Published/evidence và không báo thành công

#### Scenario: Publish Draft sau khi thay Quiz
- **WHEN** giáo viên Publish Draft có Quiz Q2 thay Q tại node N
- **THEN** Published hiện hành mới dùng Q2 tại N; Published trước đó, attempts, submissions và progress đã lưu vẫn giữ nguyên

#### Scenario: Nội dung bản sao hiển thị trong giao diện
- **WHEN** mutation guard yêu cầu tạo bản sao
- **THEN** hành động là “Create new Quiz” và panel nêu Quiz đang được sử dụng; ngữ cảnh Roadmap giải thích chỉ thay Quiz trong Draft node hiện tại, còn Library giải thích bản mới được lưu vào Library và không tự thay nơi đang dùng
