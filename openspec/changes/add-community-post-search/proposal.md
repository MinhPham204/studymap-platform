# Proposal

Task nhóm **B5 / F07** (Community, Phase 4). Owner chính **B**. Reviewer: **A** (review B), **C** chỉ xác nhận không có dữ liệu lớp. Repo: `roadmap-service`, `memap-frontend`, `memap-admin-frontend` (nút đánh chỉ mục lại), `docs` khi apply.

## Why

Feed Community chỉ lọc được theo topic và loại bài; khi số bài tăng, người học không tìm lại được câu hỏi đã có, dễ hỏi trùng. Người dùng chốt ngày 16/11/2026: tìm theo tiêu đề và nội dung, không phân biệt dấu (gõ "lap trinh" vẫn ra "lập trình").

## What Changes

- `roadmap-service`: mỗi bài lưu thêm trường `search_text` (tiêu đề + chữ thuần của nội dung đang hiển thị, đã bỏ dấu và chữ thường, `đ` → `d`), cập nhật khi tạo, sửa bài chưa duyệt và khi duyệt bản sửa. Bản sửa chờ duyệt không ảnh hưởng kết quả tìm.
- `GET /community/posts` nhận thêm `q`: mọi từ trong `q` (sau khi chuẩn hóa) phải xuất hiện trong `search_text`; kết hợp được với `topicId`, `type`, `sort` và phân trang hiện có; chỉ trả bài công khai (đã duyệt, chưa xóa, chưa ẩn) như feed.
- API admin `POST /api/admin/community/search/reindex` tính `search_text` cho bài còn thiếu (bài có từ trước change). Không tự chạy khi khởi động; admin bấm khi cần, có audit.
- `memap-frontend`: ô tìm kiếm trên thanh lọc của tab Discussions, giữ `q` trong URL, trạng thái "No posts match your search".
- `memap-admin-frontend`: nút "Đánh chỉ mục tìm kiếm" trên màn Duyệt bài Community, báo số bài đã cập nhật.

### Ngoài phạm vi

Tìm trong câu trả lời; xếp theo độ liên quan; gợi ý/tự hoàn thành; tô sáng từ khóa; tìm theo tác giả hay tag; công cụ tìm kiếm ngoài (Elasticsearch, Atlas Search).

## Capabilities

### New Capabilities

- `community-post-search`: tìm bài Community theo từ khóa không dấu, phạm vi kết quả và chỉ mục cho bài cũ.

### Modified Capabilities

Không có (chưa có capability Community trong main specs).

## Impact

- **`roadmap-service`**: `CommunityPost.search_text`, hàm chuẩn hóa dùng chung, `CommunityService.feed` (thêm `q`), `CommunityModerationService` (duyệt bản sửa), `AdminCommunityModerationController` (reindex), audit `COMMUNITY_SEARCH_REINDEX`.
- **API**: tham số tùy chọn `q` (client cũ không đổi); endpoint admin mới. Ghi vào `docs/codex/CONTRACTS.md` khi apply.
- **Dữ liệu**: trường mới tùy chọn; bài cũ không tìm thấy được cho tới khi admin chạy reindex. Đây là bước cập nhật dữ liệu nên chỉ chạy trên môi trường thử khi chưa được chủ dự án cho phép trên môi trường thật.
- **Phụ thuộc**: `add-community-post-interactions` (điều kiện bài công khai, bản sửa chờ duyệt), `redesign-community-forum-ui` (feed/toolbar). Không phụ thuộc Dxx OPEN.
