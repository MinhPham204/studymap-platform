# Tasks

Owner A chính, reviewer B cho activity/AI routes, reviewer C cho class/allocation context. Repos: OpenSpec root và `memap-frontend`; task group A1–A7/Fxx chưa xác minh do docs phân công thiếu trong checkout. Phụ thuộc hành vi node/resource/activity hiện hành và OpenSpec `node-content-reading-tracking`, `pdf-learning-tracking`, `a5-activity-tracking-video-quiz-gate`, `implement-c3-activity-tracking`; những change này không được sửa trong task redesign. Giữ nguyên mọi dirty changes có trước.

## 1. Modal và điều hướng workspace

- [ ] 1.1 [A; `memap-frontend`] Thay drawer learner trong `RoadmapViewer` bằng responsive centered modal, two-level fixed header, origin-based opening, backdrop, Escape/focus/scroll handling, viewport restoration và node navigation giữ state. Kiểm chứng D1/D2/D10, viewport sizes và reduced motion bằng focused tests.
- [ ] 1.2 [A; `memap-frontend`] Tích hợp sidebar collapsible bốn section và reader adaptive width vào `ContentView`, giữ Content mounted/scroll/tracking xuyên section. Kiểm chứng vị trí đọc/session không reset và rich content overflow bằng Vitest.

## 2. Resources, activities, discussion

- [ ] 2.1 [A; B review; `memap-frontend`] Đổi resources và activities thành grouped lists dùng data hiện có, giữ route/query/context và return đúng Activities; đổi Comments thành Discussion section tái sử dụng `NodeCommentSection`. Kiểm chứng personal/class/preview mode, empty/error states, activity return bằng tests.
- [ ] 2.2 [A; `memap-frontend`] Xếp PDF/video viewer hiện tại như lớp toàn viewport trên workspace; bảo toàn node/section, cleanup khi viewer đóng, không tạo tracking session/heartbeat trùng. Kiểm chứng PDF/video close & lifecycle bằng focused tests hiện hữu.

## 3. AI và integration verification

- [x] 3.1 [A; B review; `memap-frontend`] Đặt AIChatPanel ở cột phải của workspace, thêm inline SVG mascot accessible với motion/reduced-motion, giữ session/messages khi chat toggle cùng node và cập nhật context đúng khi đổi node. Không đổi AI transport/API. Kiểm chứng conversation/context/keyboard bằng Vitest.
- [x] 3.2 [A; `memap-frontend`] Thiết kế lại `AIChatPanel` với header theo theme, tên roadmap/node từ dữ liệu hiện có, default width 400px và divider resize có giới hạn/keyboard; chuyển overlay ở viewport hẹp. Giữ session/draft khi đóng/mở và thay node chỉ dùng session context hiện hành. Kiểm chứng resize/context/toggle bằng Vitest.
- [x] 3.3 [A; `memap-frontend`] Thêm welcome state cho session chưa có user prompt (ẩn lời chào khởi tạo backend), bốn suggested prompts và mascot; click gửi qua flow hiện hữu. Không gọi AI khi mở panel.
- [x] 3.4 [A; B review; `memap-frontend`] Làm mới conversation/composer: Markdown an toàn qua parser và DOMPurify, code copy/overflow, copy/regenerate có thật, error retry giữ prompt, multiline Enter/Shift+Enter + IME/dedup, disclaimer và smart scroll. Không thêm API cho citation/feedback/new conversation.
- [ ] 3.5 [A; C review; `memap-frontend`] Chạy tests AI/workspace liên quan, type-check, lint, build và browser nếu khả dụng; ghi PASS/FAIL/NOT RUN, xác nhận không đổi AI transport/RAG/credit/API/tracking.

