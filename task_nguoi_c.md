# Công việc C trong dự án MeMap / StudyMap

Cập nhật 29/10/2026 theo yêu cầu sửa cách triển khai. Owner C phụ trách lớp/thành viên/nhóm/giao học/deadline/tiến độ/dashboard/cảnh báo; reviewer chính B, A/B cùng đối chiếu hợp đồng dùng chung. Community thuộc B.

## Cách làm

- Sửa trực tiếp module classes/learning trong roadmap-service, features/classes và các trang/notification hiện hữu trong memap-frontend, consumer trong notification-serice.
- Dùng Compose, Keycloak, gateway và cấu hình chung có sẵn. Không thêm project, realm, seed, image hoặc stack riêng theo người phụ trách.
- Nội dung nghiệm thu phải được tạo/xuất bản/duyệt/giao qua ứng dụng. Không chèn fixture DB để thay thế luồng tích hợp.
- Test nằm trong thư mục test của repo sở hữu. Test ghi DB chỉ chạy với môi trường thử đã xác định; không ghi DB dữ liệu thật.
- Giữ thay đổi của người khác; không đổi branch/con trỏ submodule, commit, push, merge hoặc archive trong task này.

## Trạng thái

Code bổ sung hôm nay đã nằm trong các service/frontend chung và được giữ để rà soát tích hợp. Kết quả stack riêng trước đây chỉ là lịch sử kiểm thử, chưa chứng nhận luồng chung. Các task dưới đây còn mở; không có nghĩa phải viết lại mọi phần code đã có.

### C1 / Phase 1 / F04 — lớp và thành viên

- [ ] Hồi quy tạo/sửa lớp, lời mời/tham gia/rời/gỡ thành viên và quyền hai giáo viên trên cấu hình chung sau khi bỏ stack riêng.

### C2 / Phase 2 / F04/F05/F08 — giao học và deadline

Code hiện có: nhóm, publication/allocation, lịch, learning có scope và thông báo. Change: implement-c2-class-allocation.

- [ ] Đối chiếu publication/snapshot với luồng xuất bản A2 và nội dung đã duyệt B2 trong ứng dụng; sửa ngay trong module sở hữu nếu hợp đồng chưa khớp.
- [ ] Giao roadmap/quiz/flashcard/assignment từ UI chung cho hai lớp và nhóm; kiểm chứng roadmap xuất hiện ở tab Roadmap của học sinh, bấm mở trang roadmap hiện hữu đúng lớp/lần giao. Không dùng nguồn seed riêng hoặc khu học trong lớp.
- [ ] Kiểm tra giữ/chuyển phiên bản, đặt/sửa/bỏ hạn, fallback, ngày bắt đầu, nộp muộn và kết quả độc lập hai lớp.
- [ ] Kiểm tra thông báo/retry/deep link và thu hồi quyền qua notification hiện hữu.
- [ ] Hoàn tất task 5.1 bằng nghiệm thu luồng chung, ghi kết quả thực tế.

### C3 / Phase 3 / F01/F03/F06 — học và tiến độ

Code hiện có: Activity, reader/video, heartbeat, completion, reject/nộp lại. Change: implement-c3-activity-tracking.

- [ ] Kiểm chứng Activity bắt buộc/tùy chọn bằng nội dung xuất bản thật từ A/B ngay trong sơ đồ/bảng nội dung node của trang roadmap hiện hữu.
- [ ] Kiểm tra tài liệu, video và gate quiz với tài nguyên từ luồng A5; nguồn chưa kiểm tra ghi NOT RUN.
- [ ] Kiểm tra quiz/assignment trên trang roadmap, flashcard tại tab Flashcard hiện hữu, pending/reject/nộp lại, heartbeat nhiều tab và tiến độ giữa hai lớp.
- [ ] Hoàn tất nghiệm thu tích hợp task 4.1 trên ứng dụng chung.

### C4 / Phase 4 / F06 — dashboard

Code hiện có: dashboard lớp/cá nhân, so sánh, CSV. Change: implement-c4-class-dashboard.

- [ ] Đối chiếu API/UI/CSV với bài nộp qua ứng dụng, HIGHEST, mẫu số người nộp/toàn sĩ số và quyền xem theo hợp đồng A6/B4.
- [ ] Kiểm tra hai lớp/phiên bản và trạng thái chưa có dữ liệu; hoàn tất task 3.1 bằng luồng chung.

### C5 / Phase 4 / F06/F08 — cảnh báo

Code hiện có: scheduler/outbox trong roadmap-service, consumer và chuông chung. Change: implement-c5-learning-alerts.

- [ ] Kiểm chứng sắp hạn/quá hạn/inactive qua scheduler/notification hiện hữu, đúng người nhận/deep link; không dùng helper/container kích riêng.
- [ ] Kiểm tra retry/chống trùng và thay đổi hạn/quyền. Không dừng Redis chung khi nhóm đang dùng để thử lỗi.
- [ ] Phân biệt clock test với lịch thực 08:00; hoàn tất nghiệm thu task 3.1 trên luồng chung.

### C6 / Phase 5 / F01–F08 — nghiệm thu chung

- [ ] Chạy kiểm tra trong repo sở hữu, ghi PASS/FAIL/NOT RUN; phân biệt lỗi baseline và lỗi mới.
- [ ] Bổ sung bằng chứng luồng chung trong ACCEPTANCE.md, đối chiếu các phần A/B và phạm vi chưa xác minh.
- [ ] Bàn giao theo từng repo, không tạo sản phẩm riêng C; không tự tạo bằng chứng review hoặc đóng toàn bộ F01–F08 từ test riêng.

## Quyết định và phụ thuộc

Giữ các quyết định đã ghi trong docs/implementation-plan/DECISIONS.md. Bỏ stack riêng không thay đổi quyết định nghiệp vụ. Mục còn OPEN xử lý theo tác động thực tế; không tự chọn thêm ngưỡng hoặc cách kế thừa kết quả. OpenSpec dùng root hiện có ở repo tổng.

Cách kiểm tra: phần Chạy lại trong [ACCEPTANCE.md](ACCEPTANCE.md).
