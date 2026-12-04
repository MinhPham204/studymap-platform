# Tasks

> **Đối chiếu 29/11/2026:** checkbox 2.1/3.2 phản ánh hợp đồng/triển khai trên nhánh C3 cũ, không chứng nhận hành vi hiện tại. PDF đã được tách sang `pdf-learning-tracking`; `__node_content__` được tách sang `node-content-reading-tracking` với tự động hoàn thành theo weighted block coverage; DOCX/link ngoài vẫn dùng `SELF_CONFIRMED`. Không dùng checkbox cũ để xác nhận mã đã tích hợp vào checkout hiện tại; nghiệm thu C3 4.1 vẫn mở.

Owner C/C3, F01/F03/F06; reviewer B và A/B cho hợp đồng dùng chung (được coi đã review theo người dùng). Repo `roadmap-service`, `memap-frontend`, repo tổng. Đầu vào: C2 và D01/D02/D04/D05/D11 đã chốt ngày 29/10/2026.

## 1. Hợp đồng và yêu cầu học

- [x] 1.1 [C/C3, B2] Thêm cấu hình Activity bắt buộc theo allocation/version và requiredBeforeSubmit cho câu hỏi, trạng thái assignment REJECTED/resubmit; tài liệu API và test ownership, ID substitution, snapshot và reject đủ trước submit phải PASS.

## 2. Dữ kiện tài liệu/video và hoạt động

- [x] 2.1 [C/C3, A5] Thêm opened/confirmed document state, reading >=30 giây, heartbeat timeout 2 phút và video union/gate >=2/3; kiểm thử clock, replay, seeks, overlap, hai lớp, thu hồi quyền và server-side quiz gate phải PASS; ghi giới hạn nguồn đo được.

## 3. Hoàn thành và giao diện

- [x] 3.1 [C/C3] Tính tiến độ từ required Activities, highest quiz >=50, assignment submitted/rejected, optional và node trang trí/roadmap rỗng; test persistence, deadline/late, pending/reject và hai lớp PASS; ghi hợp đồng cho C4/C5.
- [x] 3.2 [C/C3] Ghép UI cấu hình yêu cầu, reader/video/heartbeat, xác nhận tài liệu và tiến độ cá nhân/lớp; test quyền, timer, lỗi API và trạng thái pending/reject PASS; build/lint và TypeScript không thêm lỗi baseline.
- [x] 3.3 [C/C3, A5] Reconcile server-side node Done from current Published content, required resource evidence, and required allocation activity evidence; persist scope/version, retain client-DONE guard, and hydrate persisted content confirmation when reopening the node.

## 4. Nghiệm thu tích hợp

- [ ] 4.1 [C/C3, C6] Chạy nghiệm thu trên ứng dụng/cấu hình chung với tài nguyên tạo qua A5 và nội dung B2 đã duyệt; kiểm tra required/optional, tài liệu 30 giây, video dưới/đúng/trên 2/3, seek/repeat, reject/resubmit và hai lớp. Không seed DB hay dùng stack riêng C. Ghi PASS/FAIL/NOT RUN vào ACCEPTANCE.md; không đóng C3 bằng fixture của bộ nghiệm thu đã bỏ.
