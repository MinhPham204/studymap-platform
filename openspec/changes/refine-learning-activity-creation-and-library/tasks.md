# Tasks

## 1. Menu roadmap và vị trí Quiz

- [x] 1.1 [A/A4] Trong `memap-frontend`, bỏ `Create Quiz`/`View Quizzes` khỏi menu cấp roadmap của owner, người có quyền Edit và View; dọn state/modal/hàm chỉ còn phục vụ hai lối này. Xác minh bằng test logic menu hoặc kiểm tra render theo từng role; `Edit Draft` và luồng người học xem Quiz tại node vẫn hoạt động.
- [x] 1.2 [A/A4] Trong `memap-frontend`, bảo đảm tab Quiz ở node cho giáo viên xem asset đã gắn theo quyền hiện có. Xác minh điều hướng đúng Quiz và trường hợp thiếu quyền không mở được nội dung.

## 2. Node Workspace Learning activities

- [x] 2.1 [A/A4] Trong `memap-frontend`, tổ chức `NodeActivityEditor` thành ba tab `Quiz`, `Assignment`, `Flashcard`, mỗi tab có danh sách đã gắn, tìm/chọn/gắn từ Content Library, tạo asset đúng loại và số lượng riêng; dùng token UI của project, bố cục responsive, hover/focus/disabled/loading rõ. Xác minh bằng kiểm tra luồng trong code và typecheck/build; không chạy test giao diện.
- [x] 2.2 [A/A4] Trong `memap-frontend`, đọc trạng thái `listed` theo asset ID/type cho mọi attachment, kể cả ngoài trang tìm kiếm hiện tại; chỉ hiện `Add to library` khi chưa liệt kê, cập nhật sau thành công và giữ trạng thái cũ khi lỗi. Nếu API hiện có không cung cấp lookup đúng quyền, bổ sung hợp đồng tối thiểu trong `roadmap-service` và kiểm tra quyền tại service. Xác minh bằng test service/controller, typecheck và kiểm tra lỗi trạng thái; không chạy test giao diện.

## 3. Biên soạn Quiz không có lịch asset

- [x] 3.1 [A/A4] Trong `memap-frontend`, dùng cùng form/validation Quiz cho tạo ở Draft node và Content Library; bỏ Start/End khỏi form tạo và phần settings biên tập Quiz asset, giữ quy trình lưu/gắn theo từng ngữ cảnh. Xác minh form dùng chung, dữ liệu gửi không có ngày mới và typecheck/build; không chạy test giao diện.
- [x] 3.2 [A/A4] Kiểm tra cập nhật settings của Quiz legacy có ngày trong `memap-frontend` và `roadmap-service`; chỉ sửa DTO/service nếu cần để giữ giá trị ngày cũ khi sửa trường khác. Xác minh bằng test regression trên dữ liệu giả ở môi trường thử, không chạy migration dữ liệu thật; không triển khai deadline lớp khi D14 còn OPEN.
- [x] 3.3 [A/A4] Trong `memap-frontend`, đổi các điểm tạo Quiz ở `NodeActivityEditor`, `ContentView` và Content Library sang route khởi tạo tạm `/quizzes/new/questions`; modal node/library không hiển thị hoặc gửi Start/End. Gửi metadata/context qua navigation state, không gọi API tạo asset khi bấm Create. Trang câu hỏi chỉ cho Save lần đầu khi có ít nhất một câu hỏi hợp lệ, giữ dữ liệu khi request lỗi, cảnh báo khi rời với thay đổi chưa lưu và không persist khi thoát trước Save. Xác minh bằng typecheck và rà luồng code; không chạy test giao diện.
- [x] 3.4 [A/A4] Trong `roadmap-service`, bổ sung request tạo Quiz kèm batch câu hỏi cho node Draft và Content Library; validate toàn batch trước ghi, tạo Quiz+câu hỏi+attachment/listed nguyên tử trong transaction và idempotent khi retry. Xác minh bằng test service/controller cho thành công, invalid question, rollback và replay; không ghi dữ liệu thật.
- [x] 3.5 [A/A4] Trong `memap-frontend`, sau lần Save đầu chuyển từ route tạm sang Quiz đã lưu; các Save tiếp theo dùng API hiện tại. Khi rời trước lần Save đầu, quay lại node hoặc Content Library mà không có asset/attachment mới. Xác minh route/context và không phát sinh request tạo nếu thoát; không chạy browser/screenshot test.

## 4. Tổng số Content Library

- [x] 4.1 [A/A4] Trong `memap-frontend`, tải `totalElements` của cả ba loại độc lập với tab/query, hiển thị loading/error riêng và refresh sau mutation thư viện; ngăn kết quả cũ ghi đè kết quả mới. Nếu `roadmap-service` trả tổng không đúng phạm vi `listed`/quyền, sửa hợp đồng tối thiểu tại service. Xác minh bằng kiểm tra luồng tải/refresh và typecheck/build; không chạy test giao diện.

## 5. Tích hợp và bàn giao

- [x] 5.1 [A/A4] Đối chiếu các luồng với `node-quiz-placement-and-library-opt-in`, `revise-content-library-page`, `content-library-open-copy-actions`, `refresh-content-library-ui`; chạy từ repo bị sửa các test logic liên quan, typecheck/build và `openspec validate refine-learning-activity-creation-and-library --strict`. Ghi PASS/FAIL/NOT RUN đúng thực tế; không yêu cầu browser/screenshot test hoặc B/C review theo quyết định của chủ dự án.
- [x] 5.2 [A/A4] Tạo `implementation-report.md` trong thư mục change sau khi hoàn thành triển khai, ghi phạm vi, repo/file sửa, quyết định UI, kết quả kiểm tra, rủi ro/giới hạn và bàn giao. Xác minh file tồn tại, phản ánh kết quả thật và mọi task chỉ được tick sau khi đã thực hiện, kiểm chứng.
