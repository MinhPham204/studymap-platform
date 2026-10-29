# reusable-learning-content Specification

## Purpose

Cho giáo viên lưu và dùng lại Quiz, Assignment, Flashcard ở roadmap/node hoặc riêng một lớp, đồng thời giữ kết quả học cũ và báo rõ khi nội dung thay đổi hoặc phải làm lại.

## Requirements
### Requirement: Thư viện nội dung dùng lại
Giáo viên MUST có thư viện Quiz, Assignment và Flashcard; nội dung tạo trong thư viện hoặc bằng `Tạo tại đây` trên Draft MUST được lưu để dùng lại và gắn vào roadmap hoặc node được chọn.

#### Scenario: Tạo Quiz tại node
- **WHEN** giáo viên tạo Quiz tại node N trong Draft
- **THEN** Quiz xuất hiện trong thư viện và được gắn vào N của Draft

#### Scenario: Dùng lại Flashcard
- **WHEN** giáo viên gắn Flashcard từ thư viện vào roadmap khác
- **THEN** hai nơi dùng cùng asset nhưng giữ attachment độc lập

#### Scenario: Node sai hoặc trái quyền
- **WHEN** người gọi gắn asset trái quyền hoặc vào node không thuộc Draft
- **THEN** hệ thống từ chối và không để attachment mồ côi

### Requirement: Sửa Quiz/Assignment/Flashcard bằng tài nguyên nhân bản
Khi cần sửa Quiz/Assignment/Flashcard đang dùng, hệ thống MUST tạo bản sao có asset ID mới để giáo viên chỉnh độc lập. Tài nguyên nguồn MUST giữ nguyên nội dung; bản sao MUST không kéo theo attachments, lớp, quyền chia sẻ hoặc kết quả cũ. Luồng sửa mới MUST không tạo revision trên cùng asset cho cả ba loại.

#### Scenario: Sửa Quiz đang học
- **WHEN** giáo viên chọn sửa Quiz Q đang gắn trên Published
- **THEN** hệ thống tạo Quiz Q2 có asset ID riêng để chỉnh; Q và các bài đã làm trên Q không đổi

#### Scenario: Nhân bản Assignment
- **WHEN** giáo viên nhân Assignment A từ nội dung đã chọn và đặt tên B
- **THEN** B có asset ID riêng, không có bài nộp hoặc nơi gắn của A

#### Scenario: Sửa Flashcard đang dùng
- **WHEN** giáo viên chọn sửa Flashcard F đang gắn trên Published
- **THEN** hệ thống tạo Flashcard F2 có asset ID riêng để chỉnh; F và những nơi đang gắn F giữ nguyên cho tới khi giáo viên xác nhận thay

### Requirement: Tài nguyên đã phát hành bất biến
Payload của Quiz/Assignment/Flashcard MUST bất biến theo asset ID kể từ lần đầu được gắn vào Published hoặc placement riêng lớp. Một tài nguyên đã bất biến MUST được nhân bản để sửa tiếp; Draft MUST không làm đổi payload của tài nguyên đã phát hành.

#### Scenario: Bản sao còn đang soạn
- **WHEN** giáo viên tạo bản sao Q2 nhưng chưa phát hành hay giao lớp
- **THEN** owner được chỉnh Q2 trước khi xác nhận gắn

#### Scenario: Đã gắn vào Published
- **WHEN** Q2 đã được gắn vào Published và giáo viên yêu cầu sửa payload Q2
- **THEN** hệ thống từ chối sửa trực tiếp và hướng dẫn tạo asset bản sao mới

#### Scenario: Cùng tài nguyên dùng ở hai roadmap
- **WHEN** Flashcard F đang Published ở roadmap A và cũng được gắn trong Draft roadmap B
- **THEN** chỉnh Draft B không làm đổi payload F ở A; muốn đổi nội dung phải nhân bản F

### Requirement: Chọn nơi thay tài nguyên bằng bản sao
Giao diện MUST liệt kê Draft attachments, Published hiện hành và từng allocation đang dùng bài nguồn trong phạm vi quyền giáo viên. Hệ thống MUST chỉ thay ở nơi được chọn và xác nhận; thay Draft không tự thay Published.

#### Scenario: Chỉ thay trong Draft
- **WHEN** giáo viên chọn attachment trong Draft và không chọn lớp nào
- **THEN** Draft dùng asset bản sao, học sinh vẫn dùng nội dung Published hiện hành cho tới Publish

#### Scenario: Chỉ thay cho một lớp
- **WHEN** hai lớp dùng cùng roadmap và giáo viên chỉ chọn allocation lớp 1
- **THEN** lượt học mới của lớp 1 dùng asset bản sao, lớp 2 giữ asset nguồn, Published chung không đổi

#### Scenario: Quyền hoặc target thay đổi
- **WHEN** allocation hoặc attachment không còn hợp lệ lúc xác nhận
- **THEN** mục đó bị từ chối với kết quả riêng, không báo thành công chung sai

### Requirement: Tài nguyên thư viện không tự đổi Published
Published hiện hành MUST giữ bài được gắn cho tới khi giáo viên xác nhận thay bài trực tiếp hoặc Publish Draft có attachment khác. Tạo và chỉnh bản sao trong thư viện MUST không tự thay Published.

#### Scenario: Bản sao chưa được gắn
- **WHEN** Published đang dùng Quiz Q và giáo viên tạo, chỉnh Quiz Q2 trong thư viện
- **THEN** học sinh vẫn thấy Q cho tới khi giáo viên xác nhận thay Q bằng Q2 tại đúng nơi gắn

### Requirement: Thay tài nguyên trực tiếp trên Published
Giáo viên có quyền MUST được thay asset tại một attachment Quiz/Assignment/Flashcard trên Published hiện hành sau khi xem trước tác động và xác nhận. Thao tác MUST chỉ thay attachment được chọn, giữ logical activity identity, không Publish thay đổi khác trong Draft và không sửa tài nguyên nguồn.

#### Scenario: Draft đang chứa thay đổi khác
- **WHEN** Draft có node mới chưa Publish và giáo viên thay Quiz Q bằng bản sao Q2 tại node N của Published
- **THEN** học sinh thấy Q2 ở N, không thấy node mới; Draft, Q và kết quả cũ không đổi

#### Scenario: Hai lớp cùng thấy bài chung
- **WHEN** hai allocations dùng Q chung trên Published và không có override riêng
- **THEN** sau xác nhận cả hai lớp thấy Q2 tại cùng vị trí và nhận thông báo theo lớp

#### Scenario: Lớp có override riêng
- **WHEN** lớp 2 đang dùng bài riêng thay Q
- **THEN** preview cho biết lớp 2 không bị patch Q chung tác động; override lớp 2 giữ nguyên và không nhận yêu cầu làm lại cho Q2

#### Scenario: Người sửa đồng thời hoặc trái quyền
- **WHEN** attachment đã đổi sau lúc mở preview hoặc người gọi không còn quyền sửa roadmap/dùng Q2
- **THEN** hệ thống từ chối patch, giữ Published và không gửi thông báo thành công

#### Scenario: Thay Flashcard trực tiếp
- **WHEN** giáo viên xác nhận thay Flashcard F bằng bản sao F2 ở một attachment Published
- **THEN** học sinh bị tác động thấy F2 và nhận thông báo; Draft, F và attachment khác không đổi, không có lựa chọn yêu cầu làm lại

### Requirement: Cảnh báo Draft cũ trước Publish
Nếu một attachment trên Published được thay trực tiếp sau khi Draft tách ra, Publish Draft MUST phát hiện bài cũ tại cùng logical activity và yêu cầu giáo viên chọn giữ bài Published mới hoặc cố ý dùng bài Draft. Hệ thống MUST không âm thầm ghi đè.

#### Scenario: Draft vẫn gắn bài cũ
- **WHEN** Published đã thay Q bằng Q2 nhưng Draft vẫn gắn Q tại cùng vị trí
- **THEN** preview Publish hiển thị Q và Q2, chặn xác nhận cho tới khi giáo viên chọn cách giải quyết

#### Scenario: Giữ bản sửa trực tiếp
- **WHEN** giáo viên chọn giữ Q2 rồi Publish Draft có các thay đổi node khác
- **THEN** Published nhận thay đổi node và vẫn gắn Q2 ở vị trí đó

#### Scenario: Cố ý đưa bài cũ trở lại
- **WHEN** giáo viên chọn dùng Q từ Draft và xác nhận Publish
- **THEN** Published gắn lại Q, sự kiện/thông báo nêu bài đã đổi và kết quả cũ vẫn nguyên vẹn

### Requirement: Bổ sung Quiz/Assignment riêng cho lớp
Giáo viên có quyền lớp MUST được tạo hoặc chọn Quiz/Assignment tại cấp roadmap hoặc node của Published hiện hành cho một allocation. Placement riêng MUST không sửa Draft hoặc Published chung.

#### Scenario: Hai lớp cùng roadmap
- **WHEN** giáo viên thêm Quiz Q tại node N chỉ cho lớp 1
- **THEN** lớp 1 thấy Q, lớp 2 không thấy, Published chung không đổi

#### Scenario: Node không còn trong Published
- **WHEN** giáo viên gắn Quiz vào node không tồn tại trong Published hiện hành
- **THEN** hệ thống từ chối thay vì tìm node ở Draft

#### Scenario: Người không quản lý lớp
- **WHEN** người gọi không có quyền với allocation
- **THEN** hệ thống từ chối và không tiết lộ placement riêng

#### Scenario: Thay bài riêng của lớp bằng bản sao
- **WHEN** giáo viên thay Assignment A tại placement của lớp 1 bằng asset bản sao B và xác nhận
- **THEN** lớp 1 thấy B và nhận thông báo, lớp 2 cùng roadmap không đổi; Draft, Published chung và bài nộp cũ của A giữ nguyên

### Requirement: Rà soát placement riêng khi Publish đổi node
Trước khi Publish bỏ hoặc thay identity node đang chứa placement riêng, hệ thống MUST cho giáo viên rà soát từng allocation và chọn vị trí hợp lệ hoặc ngừng hiển thị. Hệ thống MUST không tự gắn sang node khác bằng tên.

#### Scenario: Node vẫn giữ identity
- **WHEN** Published mới vẫn có node ID của placement lớp 1
- **THEN** placement lớp 1 vẫn ở node đó sau Publish

#### Scenario: Node bị xóa
- **WHEN** Published mới bỏ node N có Assignment riêng của lớp 1
- **THEN** giáo viên phải chọn chuyển Assignment sang node hợp lệ, cấp roadmap hoặc ngừng hiển thị; kết quả cũ vẫn xem được

### Requirement: Lưu bằng chứng bài làm bất biến
Attempt/submission MUST giữ allocation, roadmap, logical activity identity, asset ID và snapshot nội dung đã dùng. Publish hoặc thay bài trực tiếp MUST không sửa bài làm cũ; lượt đang mở MUST tiếp tục dùng snapshot lúc bắt đầu.

#### Scenario: Publish khi học sinh đang làm Quiz
- **WHEN** giáo viên Publish Quiz mới trong lúc attempt cũ đang mở
- **THEN** attempt đó tiếp tục dùng nội dung cũ; lượt mới dùng nội dung hiện hành

#### Scenario: Xem bài nộp sau cập nhật
- **WHEN** giáo viên thay Assignment trực tiếp trên Published
- **THEN** bài nộp cũ vẫn có nội dung, câu trả lời và kết quả ban đầu trong lịch sử cùng roadmap

### Requirement: Giáo viên chọn yêu cầu làm lại
Khi Quiz/Assignment thay đổi qua Publish, patch Published hoặc patch riêng lớp, giáo viên MUST được chọn activity và allocations thực sự bị tác động cần làm lại; mặc định không chọn. Hệ thống MUST giữ bài cũ, tạo lượt mới hợp lệ và không tự chọn công thức điểm/hoàn thành.

#### Scenario: Publish và yêu cầu lớp 1 làm lại
- **WHEN** giáo viên chọn Quiz Q và allocation lớp 1 ở bước Publish
- **THEN** lớp 1 nhận yêu cầu làm lại Q, lớp 2 không nhận; bài cũ của lớp 1 còn trong lịch sử

#### Scenario: Không chọn làm lại
- **WHEN** giáo viên thay Q trực tiếp trên Published mà không chọn redo
- **THEN** học sinh nhận thông báo thay đổi nhưng bài cũ không bị đánh dấu cần làm lại

#### Scenario: Nộp lần mới
- **WHEN** học sinh đã nộp Assignment trước cập nhật và được yêu cầu làm lại
- **THEN** hệ thống cho nộp lượt mới tách với bài cũ, không bị unique index của lần nộp cũ chặn

### Requirement: Thông báo nội dung đổi và trạng thái kết quả
Hệ thống MUST thông báo Quiz/Assignment thay đổi theo allocation thực sự bị tác động, nêu bài cũ được thay bằng bài mới ở mức không lộ đáp án, trạng thái đã làm trước cập nhật và yêu cầu làm lại nếu có. Giáo viên/học sinh MUST xem các lượt cũ và mới trong cùng activity/roadmap theo quyền.

#### Scenario: Đã làm rồi phải làm lại
- **WHEN** Q đổi và học sinh lớp 1 đã làm Q trước đó được yêu cầu redo
- **THEN** UI hiện “Đã làm trước cập nhật · Cần làm lại”, tóm tắt thay đổi và nút làm lượt mới

#### Scenario: Thay trực tiếp nhưng không yêu cầu làm lại
- **WHEN** giáo viên thay Q bằng Q2 trên Published và không chọn redo
- **THEN** các học sinh thực sự dùng Q nhận thông báo Q đã được thay, còn kết quả cũ không bị đánh dấu cần làm lại

#### Scenario: Flashcard thay đổi
- **WHEN** Flashcard trong Published được thay bằng asset bản sao khi Publish hoặc patch trực tiếp
- **THEN** thông báo roadmap nêu Flashcard đã cập nhật; không tự tạo yêu cầu làm lại Quiz/Assignment

### Requirement: Tương thích dữ liệu legacy
Dữ liệu Quiz/Assignment/Flashcard và result cũ MUST tiếp tục đọc được theo bằng chứng đang có. Hệ thống MUST không gán revision, allocation hoặc snapshot giả cho dữ liệu thiếu ngữ cảnh.

#### Scenario: Bài làm cũ chỉ có roadmapVersionId
- **WHEN** giáo viên mở result được tạo trước chuyển đổi
- **THEN** UI đánh dấu nguồn legacy và hiển thị dữ liệu thật còn lưu, không tuyên bố đã khôi phục full Published graph cũ

