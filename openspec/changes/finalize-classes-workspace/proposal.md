# Đề xuất

## Unified Class Allocation Learning Plan MVP

Mở rộng Learning Plan thành một outline chung cho Teacher và Student, kết hợp Published nodes, Learning Content, resources, activities và nội dung riêng của allocation. P0 gồm cấu hình deadline/requirements, resource placement ở ROADMAP và NODE, activity theo placement matrix hiện tại, allocation-aware viewer và cách ly quyền. P1 gồm hide/restore Published resource/activity, bulk deadline và cải thiện tìm kiếm/thu gọn. Không sao chép Published graph hoặc tạo resource trong `RoadMap.resources`.

## Lý do

Class Detail hiện là nơi quản lý lớp và mở roadmap, nhưng chưa giúp giáo viên nắm nhanh việc học và việc cần xử lý. Các phần quản lý bài nộp, xem tiến độ theo học sinh, deadline và báo cáo đang thiếu hoặc nằm rải rác; tài liệu C4 mô tả API báo cáo mà source checkout hiện tại chưa có.

## Kết quả

Nâng cấp Teacher Class Workspace thành nơi theo dõi và xử lý việc học của lớp, giữ luồng Student hiện tại và các quyết định về Published, allocation, membership, assessment và deadline đã thống nhất. Sáu quyết định CW01–CW06 dưới đây tương ứng D01–D06 trong yêu cầu người dùng; dùng tiền tố CW để không nhầm với các quyết định D01–D20 trong `DECISIONS.md`.

- **CW01 — Extended Navigation (B):** Teacher có Overview, Roadmaps, Students, Submissions và Settings; Student giữ navigation hiện tại. Không đưa Groups hoặc Announcements trở lại.
- **CW02 — Action First Overview (B):** hiển thị sĩ số, tiến độ lớp, bài chờ review, học sinh quá hạn; deadline sắp tới, việc cần chú ý, tiến độ theo roadmap, danh sách rút gọn theo học sinh và Top 5 leaderboard. Các số liệu tải lỗi/chưa có dữ liệu phải phân biệt.
- **CW03 — Combined Tracking (C):** trình bày tiến độ node và kết quả hoạt động như các thước đo độc lập; giữ class/allocation/Published scope và deadline hierarchy; cho phép hoàn thành/nộp sau hạn, thể hiện Late riêng với grading status.
- **CW04 — Dedicated Student Detail (C):** trang học sinh trong ngữ cảnh lớp, gồm Overview, Roadmaps, Submissions và Activity History; chỉ đọc dữ liệu học tập của học sinh trong lớp do teacher quản lý.
- **CW05 — Unified Submissions (C):** tab Submissions tổng hợp assignment đã nộp và các nghĩa vụ chưa nộp sau hạn, lọc theo học sinh/roadmap/assignment/review/timeliness, và mở review hiện có.
- **CW06 — Combined Ranking (C):** leaderboard chỉ dành cho teacher; tính điểm theo công thức bốn thành phần đã chốt và quy tắc missing-data trong design/spec, không biến thứ hạng thành điểm học chính thức hoặc thêm cơ chế gamification.

CW01–CW06 nâng cấp Teacher Class Workspace. Các requirement Student Class Workspace và D21 đã có trước đó tiếp tục được giữ riêng, không đổi chính sách hay gộp leaderboard Student ba mode với CW06 teacher leaderboard bốn thành phần. Change này không thay đổi completion/grading policy, ba global roles hoặc Published-only Learning.

Phạm vi allocation Activities được làm rõ thêm theo sáu quyết định Activity Workspace (AW01–AW06; tương ứng D01–D06 của yêu cầu mới để tránh nhầm với Student D01–D06 và Teacher CW01–CW06): màn hình ưu tiên quản lý hoạt động đã gán; luồng thêm bắt đầu bằng Create new hoặc From library; Quiz được phép ở ROADMAP và NODE, Assignment/Flashcard chỉ ở ROADMAP; tái sử dụng editor hiện có; nhóm danh sách theo scope; tách lỗi đọc dữ liệu khỏi kết quả mutation. Teacher chỉ thao tác trong allocation được quản lý. Student tiếp tục học trong class allocation context, gồm Roadmap Quiz class-only; Roadmap Quiz không tự hoàn thành node hoặc ghi self-learning progress.

Workspace dùng API thật trong `roadmap-service`; không giả định các API C4/C5 trong tài liệu đã tồn tại. Bổ sung hợp đồng đọc còn thiếu trong service hiện có, không tạo microservice hay hệ thống tracking/grading/analytics song song. Không mở rộng sang compare/export trong change này.

## Năng lực

### Năng lực mới

- `assigned-roadmap-workspace`: Điều hướng và khu vực quản lý cho từng class roadmap allocation.
- `teacher-class-dashboard`: Tổng quan hành động, tiến độ roadmap, deadline và hiệu suất lớp dành cho teacher.
- `student-learning-detail`: Hồ sơ tiến độ và hoạt động của một student trong class allocation hiện tại.
- `class-submissions-workspace`: Danh sách, lọc và review assignment của cả lớp.
- `class-leaderboard`: Xếp hạng teacher-only theo bốn thành phần và dữ liệu lớp có thể so sánh.
- `student-class-workspace`: Các requirement Student/D21 được giữ nguyên, độc lập với CW01–CW06.

### Năng lực được sửa đổi

- `class-workspace-navigation`: Điều hướng lớp theo role, Overview hành động và tương thích khi hoãn UI legacy.

## Phạm vi và ảnh hưởng

- Owner chính C: class allocation, deadline, completion, dashboard và quyền lớp. Reviewer B cho kết quả quiz/assignment và grading; reviewer A cho Published/allocation identity và roadmap presentation.
- Repository bị tác động: OpenSpec repo tổng, `roadmap-service`, `memap-frontend`; `DECISIONS.md` và tài liệu API được reconcile trong phạm vi các quyết định deadline/report liên quan.
- Tái sử dụng `ClassDetailPage`, `ClassStudentRoster`, `classroomService`, `ClassAllocationSchedule`, `AssignmentSubmissionsPage`, `SubmissionsList`, assignment/quiz/result APIs, class allocation audience và tracking/evidence hiện có. Không thay hệ thống auth hay ba global roles `STUDENT`, `TEACHER`, `ADMIN`.
- Refactor `ClassAllocationWorkspacePage` thành Overview/Learning Plan/History. Learning Plan thống nhất Schedule, Activities và Learning Requirements theo cấu trúc phân cấp; mở roadmap bằng “Open roadmap for this class” trong allocation context và hiển thị effective activities ở Roadmap Viewer/Node Modal cho cả Teacher lẫn Student. Giữ Teacher CW01–CW06, Student workspace, placement matrix, soft deadline và các policy học hiện hữu. Tái sử dụng Quiz/Assignment/Flashcard editors, Content Library, placement, batch schedule, result và student runtime.
- API dashboard C4 `/api/classes/{classId}/dashboard`, `/dashboard/compare` và `/dashboard/export` được tài liệu nhắc tới nhưng chưa thấy trong source hiện tại. Change này bổ sung các API chỉ cần cho CW01–CW06; compare/export nằm ngoài phạm vi.
- Giữ các task cũ chưa thuộc CW01–CW06, gồm Class Settings/Danger Zone và lifecycle filter, ở trạng thái chưa hoàn tất. Không suy ra chúng đã đạt từ trạng thái OpenSpec cũ.
- Groups, Announcements, notification scheduling, class membership lifecycle, compare/export, migration, gamification, AI risk prediction và analytics service mới nằm ngoài phạm vi.
