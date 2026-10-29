# Proposal

## Why

Giáo viên cần chỉnh roadmap đang dạy mà học sinh vẫn thấy tiến độ và bài đã làm trong cùng một lộ trình. Mô hình nhiều Published versions ghim theo lớp làm việc xem kết quả và cập nhật nội dung phức tạp. Giáo viên cũng cần nhân bản roadmap có tên riêng và dùng lại Quiz, Assignment, Flashcard.

## What Changes

- Mỗi roadmap chỉ có **một Draft độc lập** và **một Published hiện hành**. Draft lưu riêng, có thể chỉnh nhiều lần mà người học không thấy. Giáo viên xem trước và xác nhận Publish; thao tác này thay nội dung Published hiện hành một cách nguyên tử. Không tạo, cho chọn hoặc khôi phục roadmap versions cũ.
- Khi Publish, hệ thống so sánh Draft với Published trước khi thay, tạo bản tóm tắt thay đổi ở roadmap/node/attachment, lưu sự kiện thay đổi đủ để gửi và xem lại thông báo, rồi thông báo cho học sinh của các allocations đang dùng roadmap. Không cần lưu lại toàn bộ cấu trúc Published cũ.
- Quiz/Assignment đã làm giữ bản ghi kết quả và snapshot nội dung tại thời điểm bắt đầu hoặc nộp. Khi thay bài, giáo viên chọn rõ có yêu cầu làm lại cho những allocations nào; hệ thống thông báo nội dung thay đổi, trạng thái “đã làm trước cập nhật, cần làm lại”, và cho phép lượt mới. Thay đổi nhỏ không tự buộc làm lại.
- Giáo viên nhân bản Published hiện hành hoặc Draft đã lưu thành roadmap mới có tên, `roadmapId`, Draft và vòng đời Published độc lập. Không sao chép allocation, kết quả hay lịch giao riêng.
- Thư viện Quiz/Assignment/Flashcard lưu tài nguyên dùng lại. `Tạo tại đây` trong Editor cũng tạo tài nguyên trong thư viện và gắn vào Draft ở cấp roadmap/node. Khi cần sửa **bất kỳ loại nào trong ba loại này** đang dùng, giáo viên nhân bản thành tài nguyên mới có asset ID riêng, chỉnh bản sao rồi chọn thay tại nơi gắn. Luồng sửa mới không tạo revision trên cùng asset; tài nguyên gốc và các tham chiếu lịch sử giữ nguyên.
- Giáo viên có thể thay Quiz/Assignment/Flashcard chung **trực tiếp tại attachment trên Published hiện hành** sau khi xem trước và xác nhận. Chỉ attachment được chọn thay đổi; Draft độc lập và các chỉnh sửa khác trong đó không được Publish theo. Với Quiz/Assignment riêng lớp, giáo viên thay placement/override tại allocation được chọn. Các thao tác ghi sự kiện và thông báo đúng học sinh; lựa chọn yêu cầu làm lại chỉ áp dụng cho Quiz/Assignment.
- Trước lần Publish Draft sau một thay đổi trực tiếp trên Published, nếu Draft còn tham chiếu tài nguyên cũ tại cùng vị trí, giao diện phải báo xung đột và yêu cầu giáo viên chọn giữ tài nguyên mới hoặc chủ động đưa bản trong Draft trở lại; không âm thầm ghi đè.
- Giáo viên thêm Quiz/Assignment riêng cho lớp tại đầu roadmap hoặc node của Published hiện hành. Placement gắn allocation, tách với nội dung Published chung; không cần Publish roadmap. Khi Publish thay đổi node, UI cho rà soát các placement riêng: giữ ở node còn trùng, chuyển vị trí hoặc ngừng hiển thị; không âm thầm gắn sang node khác.
- Danh sách/chi tiết roadmap cho xem Draft và Published hiện hành. Class view phân biệt nội dung chung với nội dung riêng lớp, hiển thị lịch sử và các thông báo cập nhật trong cùng roadmap.

## Capabilities

### New Capabilities

- `roadmap-duplication`: nhân bản roadmap độc lập từ Published hiện hành hoặc Draft đã lưu; vòng đời một Draft/một Published.
- `reusable-learning-content`: thư viện và nhân bản Quiz/Assignment/Flashcard khi sửa, attachment chung/riêng allocation, thay nội dung trực tiếp trên Published, kết quả và thông báo khi nội dung thay đổi.

### Modified Capabilities

Không có main specs tương ứng trong OpenSpec root hiện tại. Change này thay hướng thiết kế version pin trong D08/D09/D16 và các change A1/A1.2/C2 đang triển khai. Task 1.1 đồng bộ cả quyết định, yêu cầu nghiệp vụ F05, tiêu chí nghiệm thu và các hợp đồng liên quan như một phần của apply.

## Impact

- **Người thực hiện change:** chủ dự án trực tiếp thực hiện toàn bộ change. Nhãn A/B/C trong task chỉ xác định vùng kiến trúc và dữ liệu liên quan, không yêu cầu đồng nghiệp review hay xác nhận để hoàn thành task.
- **Task/phase:** A1/A2/A4, B2, C2; F03/F04/F05/F08; Phase 1–2. Repo dự kiến: `roadmap-service`, `memap-frontend`, `docs` và tích hợp `notification-serice` hiện có. Không tạo service mới.
- **Hợp đồng/migration:** bỏ version pin khỏi luồng mới; bổ sung cập nhật Published theo attachment với kiểm tra xung đột Draft, event và kết quả bất biến. Đối chiếu `ClassRoadmapAllocation`, attempts/submissions, index nộp bài, progress, class placements và DTO legacy có `roadmapVersionId`. Dữ liệu cũ phải có kế hoạch chuyển đổi riêng trên môi trường thử, không gán lịch sử giả hoặc sửa kết quả cũ. Task 1.1 cập nhật D08/D09/D16/D17, F05 trong `docs/business/MEMAP_FEATURES_BUSINESS_REQUIREMENTS.md`, Phase 1, `docs/implementation-plan/ACCEPTANCE.md`, hợp đồng version và các change phụ thuộc; không tự tuyên bố code cũ đã chuyển đổi.
- **Giao diện/bàn giao:** tuân thủ `memap-frontend/.github/instructions/typography.instructions.md`, `color-palette.instructions.md`, pattern UI hiện hữu và `docs/implementation-plan/ACCEPTANCE.md`. Các ca cần mở giao diện và điều khiển trực tiếp máy của người dùng được bàn giao trong `MANUAL-UI-TEST.md`; theo yêu cầu của chủ dự án, agent bỏ qua chúng và ghi `NOT RUN`. Sau triển khai phải có báo cáo hoàn thành với bằng chứng code/API/tích hợp, lệnh kiểm tra và PASS/FAIL/NOT RUN. Task có thể được đánh dấu done khi tiêu chí chức năng cùng kiểm tra tự động/API tương ứng đạt; việc manual được để người dùng tự thực hiện.
- **Ngoài phạm vi:** variant/branch/merge; lưu hoặc mở lại full Published graph cũ; Community publishing (D13 OPEN); tự chốt công thức điểm, deadline hoặc completion; production migration/cutover. Tên thư mục change lịch sử không phải thuật ngữ sản phẩm.
