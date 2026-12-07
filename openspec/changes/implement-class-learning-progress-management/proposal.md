# Proposal

## Why

Giáo viên hiện chưa có một workspace trong chi tiết lớp để xem tiến độ học theo từng allocation, học sinh và node trên cùng một nguồn dữ liệu. Họ cần nhận biết ai chưa bắt đầu, ai đang học, nội dung nào còn vướng hoặc quá hạn, rồi mở bằng chứng học tập hiện có để hỗ trợ học sinh mà không làm thay đổi dữ liệu của người học.

## What Changes

- Thêm tab teacher-only **Learning Progress** trong Class Detail, hỗ trợ tổng quan lớp, từng allocation, Student View, Node View và Student × Node Matrix.
- Cung cấp batch API trong `roadmap-service` để trả về số liệu tổng hợp và trang học sinh theo bộ lọc; cung cấp chi tiết Effective Learning Plan chỉ đọc cho giáo viên.
- Tính tiến độ trên tập node eligible và audience hiện hành, tính missing evidence là chưa hoàn thành, giữ trạng thái học tách khỏi trạng thái deadline, và không suy luận timestamp không có bằng chứng.
- Mở rộng UI để xem chi tiết trạng thái/evidence quiz, assignment, video, content/PDF và flashcard trong đúng allocation/version/resource context.
- Cho phép mở luồng Announcement hiện có với lớp hoặc group được chọn thủ công; không thêm gửi nhắm cá nhân, tự gửi hay lịch nhắc.
- Không thay đổi Published lifecycle, placement policy, result migration, schema dữ liệu học, hoặc mô hình recipient của Announcement.

## Capabilities

### New Capabilities

- `class-learning-progress`: Giáo viên tổng hợp, lọc, đối chiếu và đọc chi tiết tiến độ học hiện hành theo class, allocation, học sinh và node.

### Modified Capabilities

- `class-workspace-navigation`: Bổ sung tab Learning Progress vào điều hướng Class Detail dành cho chủ lớp, giữ nguyên các tab và quyền hiện có.

## Impact

- **Owner/reviewer:** Owner C; reviewer chính B.
- **Nhóm và phạm vi:** C3/C4/C5, F06/F08; backend `roadmap-service`, frontend `memap-frontend`, OpenSpec root `D:\Projects\studymap`.
- **API:** Batch class/allocation progress query và teacher read-only learner plan endpoint trong class/allocation routes; xác định wire shape theo conventions và model hiện hữu trước khi triển khai.
- **Reuse:** `TOPIC_NODE`, `ClassAllocationAudience`, effective Learning Plan/inventory, schedule resolver, completion evaluator, evidence repositories, Class Detail tabs, Student Learning Detail và các component trạng thái hiện có.
- **Dependencies/decisions:** D01/D02/D05/D08/D10/D14/D17/D19/D20 đã xác nhận chi phối cách đọc completion, Published context, deadline và notification. D14 còn OPEN về thay đổi deadline hồi tố; không tạo lại lịch sử hay tự chọn chính sách hồi tố. Không mở rộng recipient contract của Announcement.
- **Implementation boundaries:** Không thêm service/collection, client per-student request loops, event tracking mới chỉ để lấy last activity, schema migration, data writer hoặc thao tác DB thật. Giữ nguyên thay đổi local trước đó trong các repository bị tác động.
