# Proposal

## Why

Community hiện đã có topic/post/reply thật nhưng tab Discussions mới liệt kê topic, composer dùng textarea và chưa có luồng diễn đàn theo các bản Stitch. Cần danh sách toàn Community, chi tiết hai cột (R6) và modal soạn bài có định dạng an toàn để người dùng trao đổi thuận tiện với dữ liệu thật.

Owner **B**, task **B5 / F07**, Phase 4 (truy vết P4-C3–C5 theo phân công TEAM_PLANS); reviewer **A** (nguồn/storage/sanitizer/hợp đồng), **C** (quyền và không chứa dữ liệu lớp). Lượt này chỉ propose; chưa có kết quả triển khai hoặc review.

## What Changes

- Tái sử dụng Community topic/post/reply, quyền tác giả, nguồn public và bộ đếm nguyên tử từ [change nền](../add-community-topics-and-posts/design.md). Không sửa artifacts của change nền trong lượt này.
- Bổ sung `GET /community/posts` ở cả hai tiền tố controller, lọc topic/type và sort recent/replies; hỗ trợ chip `All` và `Most replied` top 5 bằng API thật. Thêm `topicName` vào PostView và index phục vụ sort.
- Dựng lại tab Discussions theo Stitch `community_ui`, chi tiết theo `detail_post`, modal 720px theo `create_post` (đã tồn tại, có ba trạng thái). Chỉ lấy bố cục; nhãn hệ thống bằng tiếng Anh, giữ ngôn ngữ nội dung do người dùng nhập và locale thời gian hiện có.
- Bổ sung HTML sanitize hai lớp cho nội dung bài mới: backend có allow-list riêng, frontend DOMPurify; trường `bodyFormat` / Mongo `body_format` phân biệt PLAIN và HTML. Bài cũ thiếu trường vẫn là PLAIN, không migration. Reply tiếp tục văn bản thuần.
- **Thay đổi ngữ nghĩa hợp đồng:** thay chính sách D8 văn bản thuần của change nền đối với bài HTML được khai báo rõ định dạng. Client không gửi `bodyFormat` vẫn ghi PLAIN để tránh diễn giải HTML ngoài ý muốn. Không đổi các quyết định nền về quyền, nguồn, partial update và reply_count.
- Form dùng TipTap/dependency đã có, emoji Unicode cố định, ảnh qua `storageService.upload` không gửi roadmapId; không sửa storage/gateway/security. Theo bằng chứng upload/access thật do người dùng cung cấp ngày 08/11/2026, fileId là Mongo ObjectId 24 hex; backend/frontend chỉ nhận src full-match `^/storage/file/[0-9a-fA-F]{24}/access$`, không chờ xác nhận fileId. Mongo lưu đường dẫn tương đối; frontend nối `API_BACKEND_CONFIG.BASE_URL` sau sanitize để hiển thị/trong editor, đổi về tương đối trước gửi (design D8/D10).
- Khi apply mới cập nhật `docs/codex/CONTRACTS.md` và checklist PHASE-04 theo bằng chứng. Proposal này không cập nhật hai tài liệu đó.

### Ngoài phạm vi

Thích, trích dẫn tương tác, lưu, báo cáo, chia sẻ, theo dõi, lượt xem, người trả lời cuối, thống kê, chủ đề tương tự, điểm uy tín, online, tìm kiếm diễn đàn, tag, huy hiệu đã giải quyết, bài ghim, reply lồng nhau, Markdown/xem trước, code tô màu, video nhúng, bảng và heading. Blockquote trong nội dung soạn thảo vẫn thuộc phạm vi; nút trích dẫn reply không thuộc phạm vi. Không sửa Navbar/footer, tab Roadmaps, theme/font toàn ứng dụng, assignment sanitizer, storage-service, gateway hoặc SecurityConfig. Không mở khách đọc: đó là nhóm 5 chưa được đồng ý của change nền. Desktop/light là phạm vi thiết kế; màn nhỏ/dark chỉ cần không vỡ bố cục nhờ theme variables.

## Capabilities

### New Capabilities

- `community-forum-ui`: duyệt bài toàn Community với lọc/sort ổn định, giao diện danh sách/chi tiết/modal và các trạng thái thực tế.
- `community-post-rich-content`: hợp đồng định dạng bài, sanitize HTML, bảo toàn dữ liệu PLAIN và luồng ảnh/emoji trong composer.

Hai capability này mở rộng các hành vi mới, không đổi tên hay tạo bản sao capability quyền/topic/reply `community-discussions` của change nền. Inventory `openspec list --specs --json` hiện chưa có main spec Community; đặc tả nền vẫn ở change đang mở. Mọi điều chỉnh chính sách D8 được diễn đạt tại design D8 và spec rich-content mới, không sửa change cũ hoặc tự sync/archive.

### Modified Capabilities

Không có capability liên quan trong main specs cần sửa trong lượt propose này. Các bất biến Community đã triển khai tiếp tục lấy từ change nền.

## Impact

- `roadmap-service`: giới hạn package `learning.community` (query/DTO/entity/sanitizer/test), cộng đúng các dòng index cần thiết trong `MongoIndexInitializer.java`; giữ package repository Community đã đăng ký trong MongoConfig.
- `memap-frontend`: CommunityPage phần Discussions, pages/community, features/community, DTO/client/test Community; dùng axios/token hiện tại. Có sẵn TipTap, DOMPurify và jsoup phía backend, dự kiến không thêm dependency.
- `docs` chỉ ở bước apply: Community contracts, bảng đối chiếu member-b PHASE-04, báo cáo kiểm thử và bàn giao. Không đổi CT nguồn/version/allocation/result hoặc lấy nội dung lớp.
- Phụ thuộc: change nền và các fix R1–R4; [LOCAL-4.1-REPORT.md](../add-community-topics-and-posts/LOCAL-4.1-REPORT.md), [REVIEW-FIXES-REPORT.md](../add-community-topics-and-posts/REVIEW-FIXES-REPORT.md). API nền đã kiểm gateway/Mongo, browser E2E chưa nghiệm thu; proposal không nâng mức bằng chứng đó.
- Giới hạn storage thuộc A đã chấp nhận cho demo: nhận mọi loại file, inline theo content type khai báo; không có tổng quota cho upload không gắn roadmap; xóa bài không xóa file. Allow-list URL ảnh của Community không xác minh bytes/MIME thực tế ở storage, không phải bản vá storage.
- Giới hạn nền: mỗi bài có nguồn tra roadmap một lần, tối đa 50 truy vấn/trang; sidebar có thêm lượt tải riêng. Không mở tối ưu roadmap ngoài phạm vi.
- Quyết định đã chốt: tiếng Anh, API toàn Community, chấp nhận upload trước bản vá storage, regex ObjectId 24 hex và chuyển đổi URL ảnh tương đối/gateway. Swagger ghi UUID là sai; quyết định UUID cũ đã được người dùng thay thế. Không còn quyết định OPEN về fileId; A/C vẫn review phạm vi đã giao, không đưa Dxx của My Learning/assessment vào change này.
