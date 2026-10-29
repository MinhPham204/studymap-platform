# Kiểm thử giao diện thủ công — roadmap và nội dung dùng lại

Danh sách ca thủ công để tham khảo khi chủ dự án muốn tự mở giao diện và điều khiển máy. Theo yêu cầu của chủ dự án trong lượt apply này, agent **không chạy** các ca manual trên máy; ghi `NOT RUN`. Việc đó không chặn task có thể xác minh bằng code/API/kiểm thử tự động. Trang `/demo/roadmap-content` hiện dùng mock data: kết quả ở đó chỉ là kiểm tra prototype, **không chứng nhận** API, lưu dữ liệu thật hoặc tích hợp thông báo.

## Thông tin lần test

- Người test:
- Ngày/giờ:
- Commit/branch frontend và backend:
- Môi trường thử, URL:
- Tài khoản giáo viên / học sinh (không ghi mật khẩu):
- Fixture: roadmap R có Draft khác Published; hai lớp L1/L2 cùng dùng R; một Quiz Q, Assignment A, Flashcard F; học sinh đã làm Q và nộp A; L2 có một override riêng.

Chỉ dùng môi trường thử và dữ liệu giả. Với mỗi ca, ghi `PASS`, `FAIL` hoặc `NOT RUN`, đường dẫn ảnh/video hoặc mã Network request/response đã che token, và lỗi quan sát được. Nếu `FAIL`, ghi bước tái hiện; sau khi sửa phải chạy lại ca đó.

| ID | Ca kiểm thử và các bước trên giao diện | Kết quả mong đợi | Task liên quan | Kết quả / bằng chứng |
| --- | --- | --- | --- | --- |
| UI-01 | Từ danh sách roadmap, nhân bản Published hiện hành của R thành R2; làm lại với Draft đã lưu thành R3; tải lại trang. | R2/R3 có tên và Draft riêng, chưa Published; R và dữ liệu lớp của R không đổi. | 2.3 | NOT RUN — chủ dự án tự kiểm tra |
| UI-02 | Sửa một node ở Draft của R, lưu, đăng nhập học sinh mở R; sau đó xem preview Publish. | Học sinh chỉ thấy Published cũ; preview nêu thay đổi Draft; không có bộ chọn roadmap versions cũ. | 2.3 | NOT RUN — chủ dự án tự kiểm tra |
| UI-03 | Trong thư viện mở ba tab Quiz/Assignment/Flashcard; tạo nội dung bằng “Tạo tại đây” ở node; nhân bản từng loại, chỉnh bản sao, tải lại; gắn bản sao vào roadmap khác. | Mỗi bản sao có ID/nội dung độc lập; nguồn không đổi; nội dung tạo ở Editor có trong thư viện; không có thao tác tạo revision mới cho cả ba loại. | 3.4 | NOT RUN — chủ dự án tự kiểm tra |
| UI-04 | Khi Draft của R còn node chưa Publish, nhân bản Q rồi chọn “Thay ngay trên Published” tại một attachment Q; xem preview tác động tới L1/L2, xác nhận và tải lại bằng tài khoản học sinh. | Chỉ Q ở vị trí đã chọn đổi, node trong Draft chưa xuất hiện; Draft không đổi. Lớp có override riêng được ghi đúng là có/không chịu tác động. | 3.7 | NOT RUN — chủ dự án tự kiểm tra |
| UI-05 | Sau UI-04, mở Publish Draft còn gắn Q cũ tại cùng logical attachment; xem cảnh báo, thử cả nhánh “giữ bài Published mới” và “dùng bài Draft” trên fixture riêng. | Không thể Publish âm thầm; mỗi lựa chọn cho kết quả đúng ở Published, các thay đổi node khác vẫn được Publish, thông báo nêu thay đổi thực tế. | 3.8 | NOT RUN — chủ dự án tự kiểm tra |
| UI-06 | Tại roadmap của L1, thêm Quiz/Assignment riêng ở đầu roadmap và tại node; thử thay bài riêng bằng bản sao; mở L2 và tải lại. | L1 thấy bài riêng tại đúng vị trí; L2 không thấy; Published chung và Draft không đổi. Nếu Publish bỏ node có bài riêng, UI yêu cầu chọn vị trí mới hoặc ngừng hiển thị. | 4.5 | NOT RUN — chủ dự án tự kiểm tra |
| UI-07 | Thay Q/A bằng bản sao trên Published; lần 1 không chọn làm lại, lần 2 chọn làm lại cho L1; mở bằng học sinh đã làm Q/nộp A, làm/nộp lượt mới; giáo viên xem lịch sử. | Lần 1 chỉ thông báo; lần 2 hiện “Đã làm trước cập nhật · Cần làm lại”, cho lượt mới, giữ bài/kết quả cũ trong cùng activity; L2 không bị yêu cầu nếu không được chọn. | 5.3 | NOT RUN — chủ dự án tự kiểm tra |
| UI-08 | Xem thông báo của học sinh L1 sau Publish, sau thay Q/A chung, sau thay bài riêng L1; mở bằng học sinh L2. | Thông báo mô tả thay đổi thực tế, không lộ đáp án hoặc dữ liệu lớp khác; L2 chỉ nhận sự kiện thực sự ảnh hưởng L2; liên kết mở đúng roadmap/activity. | 5.5 | NOT RUN — chủ dự án tự kiểm tra |
| UI-09 | Kiểm tra các màn mới ở kích thước desktop/mobile, bàn phím (Tab/Enter/Escape), focus, loading/empty/error/disabled, font và màu theo hướng dẫn UI. | Các trạng thái dùng được, đọc được, không lệch bố cục; có bằng chứng cho từng trạng thái và lỗi được kiểm lại sau sửa. | 6.3 | NOT RUN — chủ dự án tự kiểm tra |
| UI-10 | Nhân bản F, chỉnh F2, thay một attachment Flashcard ngay trên Published khi Draft khác; tải lại và xem thông báo. | F gốc và Draft không đổi; Published hiển thị F2 tại đúng vị trí; học sinh bị ảnh hưởng nhận thông báo; không có lựa chọn “làm lại” cho Flashcard. | 3.7, 5.5 | NOT RUN — chủ dự án tự kiểm tra |
| UI-11 | Giao cùng roadmap R cho hai lớp; mở từng allocation sau khi Publish một cập nhật roadmap. Kiểm tra trang quản lý lớp và trang roadmap của học sinh. | Allocation chỉ giữ `roadmapId`; cả hai lớp thấy Published hiện hành sau Publish, không có bộ chọn/chuyển version; người không thuộc lớp không mở được class view. | 4.1 | NOT RUN — chủ dự án tự kiểm tra |

## Khi nào task có thể được đánh dấu done?

Manual UI là bước tùy chọn được để `NOT RUN` theo yêu cầu chủ dự án. Đối chiếu từng task với code đã triển khai và kiểm tra tự động/API; thiếu chức năng vẫn giữ task mở dù manual được bỏ qua:

| Task | Manual cần PASS | Các điều kiện khác trước khi đánh dấu done |
| --- | --- | --- |
| 2.3 | UI-01, UI-02: NOT RUN | Chức năng frontend đã triển khai, type/build/test phù hợp PASS. |
| 3.4 | UI-03: NOT RUN | Thư viện và API tích hợp thực sự lưu/tải lại, kiểm tra quyền và test phù hợp PASS. |
| 3.7 | UI-04, UI-10: NOT RUN | API patch Published, kiểm tra quyền/CAS và test lỗi được kiểm chứng. |
| 3.8 | UI-05: NOT RUN | Backend phát hiện/chặn xung đột, test hai nhánh giải quyết và sửa đồng thời PASS. |
| 4.5 | UI-06: NOT RUN | API placement/quyền lớp và test hai lớp PASS. |
| 5.3 | UI-07: NOT RUN | Result snapshot/redo round và test Quiz/Assignment PASS. |
| 5.5 | UI-08, UI-10: NOT RUN | Delivery/quyền thông báo và test retry/idempotency PASS. |
| 4.1 | UI-11: NOT RUN | Test backend/API chứng minh hai allocation đọc chung Published hiện hành và membership bị kiểm tra PASS. |
| 6.3 | UI-09: NOT RUN | Tự kiểm tra code theo hướng dẫn UI, kiểm tra tự động phù hợp và tài liệu Editor cập nhật. |
| 6.4 | Manual: NOT RUN | Báo cáo ghi đúng kết quả API, integration, FAIL/NOT RUN và việc bàn giao. |

Manual UI `NOT RUN` không tự làm task chức năng thành `done` hay thành `incomplete`; checkbox theo bằng chứng code/API/test và tiêu chí đã thống nhất trong `tasks.md`.
