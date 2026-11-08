# Tasks

Owner C/C4/F06; reviewer B và A6/B4 theo hợp đồng, review được coi hoàn tất theo người dùng. Phụ thuộc C2/C3 và D10/D11 đã chốt. Repo roadmap-service, memap-frontend và repo tổng.

## 1. Báo cáo và hợp đồng tích hợp

- [x] 1.1 [C/C4, B4, A6] Thêm API báo cáo cá nhân/lớp, HIGHEST, mẫu số submitted/toàn sĩ số, thời gian/node/abandoned/inactive, số câu sai, so sánh và CSV cùng quyền; test dữ kiện biết trước, hai lớp/phiên bản, pending, revoked access và CSV injection PASS; ghi hợp đồng API.

## 2. Giao diện

- [x] 2.1 [C/C4] Ghép dashboard lớp/cá nhân vào navigation và trang lớp, hiển thị scope/mẫu số/trạng thái, compare và export; interaction tests quyền, lỗi và số liệu PASS, build/lint/TypeScript không thêm lỗi baseline.

## 3. Nghiệm thu

- [ ] 3.1 [C/C4, C6] Đối chiếu API/UI/CSV trên ứng dụng chung với kết quả hai lớp được tạo qua luồng giao học/làm bài hiện hữu; không seed số liệu hay dựng stack riêng C. Ghi PASS/FAIL/NOT RUN vào ACCEPTANCE.md, chạy hồi quy và OpenSpec strict; kết quả fixture trước đây không đóng task này.
