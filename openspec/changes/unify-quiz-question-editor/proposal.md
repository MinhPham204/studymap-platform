# Proposal

## Why

Trang tạo Quiz và `Edit your copy` hiện dùng hai form câu hỏi khác nhau; Flashcard tạo set rỗng ngay từ bước thông tin; Open trình bày khác Create/Copy. Quan trọng hơn, hệ thống hiện ép cả ba loại activity vào node, trong khi quyết định mới là Assignment/Flashcard thuộc cấp roadmap và chỉ Quiz được đặt ở roadmap hoặc node. Luồng tạo, gắn, xem và quản lý cần cùng tuân theo một quy tắc vị trí.

## What Changes

- Quiz tạo từ roadmap, node Draft hoặc Content Library dùng chung form thông tin, trình tự chuyển sang câu hỏi và giao diện theo chuẩn `QuestionEditor`; `Edit your copy` dùng chung phần câu hỏi.
- Form thông tin tạo Quiz, Assignment và Flashcard mở trong dialog nổi nhất quán. Assignment/Flashcard trong editor xuất phát từ cấp roadmap; Library yêu cầu chọn roadmap trước khi tạo hai loại này.
- Flashcard từ Library và editor cấp roadmap dùng chung dialog thông tin rồi chuyển sang trang biên tập một set; bấm tiếp tục chưa lưu. Lần Save đầu chỉ tạo set khi có ít nhất một thẻ đủ mặt trước và mặt sau, rồi gắn vào roadmap đã chọn.
- Trang biên tập Flashcard không có bộ chọn roadmap, `Create set`, cột `Flashcard sets` hoặc bộ lọc `Created on`. Trước lần Save hiển thị trạng thái chưa lưu; sau đó hiển thị `Created on` từ thời điểm server ghi nhận. Danh sách set đã lưu nằm trong Content Library.
- Open Quiz, Assignment hoặc Flashcard từ Library hiển thị đúng nội dung asset bằng cùng cấu trúc trình bày với Create/Copy ở chế độ chỉ xem. Trang Open không có ô nhập hay nút lưu; hành động điều hướng chính chỉ gồm Back và Copy to edit. Copy mở working copy độc lập, không sửa asset nguồn.
- Tạo/gắn mới Assignment và Flashcard ở cấp roadmap, không ở node; Quiz được tạo/gắn ở cấp roadmap hoặc node. Trong Library, tạo Assignment/Flashcard phải chọn roadmap làm nơi gắn đầu tiên; cùng asset vẫn dùng lại được ở nhiều roadmap với attachment độc lập. Trong editor, nút **Roadmap Kit** cạnh tên roadmap mở panel riêng để xem/tìm/gắn và tạo ba loại activity cấp roadmap; **Learning resources** tiếp tục dành cho file, còn node workspace chỉ quản lý Quiz mới.
- New Assignment ở Library và editor dùng cùng dialog rồi vào trang soạn một bài tập; Continue chưa tạo asset, Save khi có tên, yêu cầu bài tập và kiểu nộp hợp lệ mới tạo/gắn theo ngữ cảnh. Bỏ Start/End khỏi form tạo/sửa Assignment và Assignment workspace ở cấp asset; không tự đặt lịch lớp hoặc xóa ngày của dữ liệu cũ.
- Thống nhất các loại câu hỏi, trường nhập, quy tắc đáp án và thông báo lỗi; mọi Quiz mới hoặc bản copy được lưu phải có ít nhất một câu hỏi hợp lệ.
- Giữ ranh giới lưu: bấm tiếp tục từ form thông tin chưa tạo asset; Quiz mới chỉ được tạo sau lần Save câu hỏi hợp lệ đầu tiên. Quiz từ Library chỉ nằm trong thư viện cho tới khi chọn nơi gắn; Quiz từ roadmap/node được gắn đúng scope Draft sau Save. Working copy chỉ tạo asset ID mới khi `Save copy` thành công. Dữ liệu nguồn và attachment cũ không tự đổi.
- Hoàn thiện giao diện theo quy tắc UI hiện có của dự án, nhất quán ở các trạng thái sáng/tối, responsive, focus và hover.
- Sau khi triển khai phải có file báo cáo thực hiện. Theo yêu cầu của chủ dự án, không cần B/C review và không yêu cầu kiểm thử giao diện bằng trình duyệt hoặc ảnh chụp.

## Capabilities

### New Capabilities

Không có.

### Modified Capabilities

- `reusable-learning-content`: Quy định ma trận vị trí Quiz/Assignment/Flashcard ở roadmap/node và thư viện dùng lại; thống nhất luồng tạo, giao diện Open/Copy, điều kiện lưu nội dung và bỏ lịch cấp asset ở Assignment.

## Impact

- Owner chính: A; task nhóm F04–F05. Reviewer B/C: không yêu cầu theo quyết định của chủ dự án cho change này.
- Repo chịu tác động: `memap-frontend` và `roadmap-service`. Backend hiện chỉ nhận attachment node trong Draft và class placement, còn learner UI gom activity theo node; cần đồng bộ API/validation, Published, class placement, hiển thị roadmap, quyền và lịch sử. Flashcard cần thao tác tạo set cùng các thẻ đầu tiên trong một giao dịch.
- Phụ thuộc: luồng tạo Quiz đã chốt trong `refine-learning-activity-creation-and-library` và working copy trong `content-library-open-copy-actions`.
- Quyết định vị trí mới thay thế phần node-only và “không chọn roadmap” của các change trước. Giữ nguyên asset/attachment node legacy, kết quả và snapshot cũ; không tự quyết định deadline lớp D14, tự Publish Draft hoặc tự thay asset nguồn khi Copy.
