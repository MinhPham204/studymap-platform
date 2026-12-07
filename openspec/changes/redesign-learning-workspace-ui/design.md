# Design

## Phạm vi đã chốt

- D1–D12 theo yêu cầu implementation của người dùng. Desktop target khoảng 80–85vw × 85vh; modal không resize/maximize; trên màn nhỏ chiếm gần viewport nhưng giữ close/header và cuộn nội bộ.
- Header hai tầng: roadmap/context + Preview/Close; sau đó node title, trạng thái hiện có, Previous/Next. Sidebar cố định/collapsible: Content, Resources, Activities, Discussion. Không footer navigation.
- Content dùng vùng cuộn chính, rich text hiện tại và max-width tham khảo 900px; không thay schema/render sanitation/tracking container. Resources và Activities là grouped lists dùng metadata sẵn có. Discussion gắn component Comments hiện tại.
- PDF/video hiện đã mở portal `fixed inset-0` bên trên canvas/drawer. Giữ component và portal, chỉ đảm bảo workspace state còn nguyên khi viewer phủ lên; không sửa service/tracking.
- AIChatPanel hiện gọi AIService request-response, tự fetch lại session/reset messages khi `isOpen` đổi. Sửa tối thiểu lifecycle để giữ state qua đóng/mở trong cùng node, giữ context guard; không tuyên bố hoặc thêm streaming protocol. Mascot là SVG inline/CSS, không thêm asset/dependency.
- Previous/Next giữ theo `outlineNodes` hiện tại. Không thêm graph unlock hoặc đổi access policy.

## Khảo sát và reuse

- `RoadmapViewer` hiện giữ node/content/resource/tracking state, focus node và portal drawer toàn viewport. Đây là điểm thay bề mặt drawer thành centered modal.
- `ContentView` hiện xử lý HTML, resource study, activities, Comments popup, AI chat portal và routes. Tái sử dụng fetching/actions; chuyển hiển thị section trong component để tránh tạo logic nghiệp vụ trùng.
- `NodeWorkspaceModal` mới chưa track trong frontend là workspace Edit Draft (Hocuspocus/checkpoint/properties). Không import/reuse do khác lifecycle và quyền.
- `NodeContentStudy` có scroll riêng và heartbeat 5s; không thay wrapper scroll hoặc điều kiện mount khi đổi section. Giữ reader mounted trong cùng node bằng panel visibility.
- `ResourceStudyLink` portal viewer dùng `ResourceStudyReader`/`TrackedVideoPlayer`; giữ nguyên session/media lifecycle. Không tạo viewer wrapper thứ hai.

## Thiết kế triển khai

- Đổi outer surface của portal trong `RoadmapViewer` từ right-anchored panel thành dialog căn giữa; capture vị trí node để origin animation và giữ ReactFlow instance/camera.
- Thêm prop presentation/section coordination vào `ContentView` thay vì tạo song song logic Activities/Resources. Giữ drawer mode chỉ nếu caller ngoài learner path cần nó; callsite hiện tại là RoadmapViewer và behavior learner preview cần được phân biệt bằng props `readOnly`, `historyReadOnly`, `publishedPreview`.
- ContentView cung cấp header/sidebar/main/chat, body section hiện tại; section bodies giữ mounted/hidden khi cần. Activity return `location.state` bổ sung section Activities/node chỉ khi route hiện tại không trả đúng section; không đổi route đích.
- Tôn trọng semantic theme variables, dark mode, focus-visible và prefers-reduced-motion. Không cài package.

## Bổ sung audit và thiết kế AI Assistant (30/11/2026)

### Hành vi hiện tại đã xác minh

- `AIChatPanel` được giữ mounted trong `ContentView`; `isOpen` chỉ ẩn conversation DOM, nên message/session và draft input giữ lại khi đóng/mở trong cùng node. Khi `nodeId`/`roadmapId` đổi, context key đổi và panel tải session của node mới.
- `AIService.process` gọi `POST /ai/ai` cho CHAT NODE theo request/response; không có streaming/cancellation ở client. `NodeChatService` xác thực session/user/node, lấy source hiện hành qua API chat-source, chạy RAG, rồi mới lưu cặp message.
- `POST /chat/sessions/query` trả active session theo user/context/scope hoặc tự tạo session và lưu một lời chào mặc định. Chưa có API create/close session riêng, nên không thể tạo New Conversation độc lập chỉ bằng UI.
- `NodeChatResponse` chỉ có roadmapId, nodeId, userPrompt và messageResponse; không có citations/sources. Frontend hiện không có endpoint feedback thumbs. Không hiển thị các action đó như thể đã lưu.
- UI hiện tại là panel embedded 360px, header đậm, message bubble hai phía, input một dòng, auto-scroll luôn xuống đáy và render nội dung qua DOMPurify như HTML. Chưa có Markdown parser, resize handle hoặc welcome state.

### Quyết định UI

- Desktop dùng panel phải mặc định 400px, giới hạn tối thiểu 320px và tối đa một nửa vùng workspace; resize bằng divider có keyboard interaction. Khi vùng hẹp (tablet/mobile), panel overlay vùng nội dung và có Close rõ ràng; header/composer giữ cố định, conversation cuộn riêng.
- Header dùng nền semantic sáng/tối, StudyMap AI + Learning Assistant, context lấy tên roadmap/node từ dữ liệu thực; không đưa UUID ra UI. Close chỉ ẩn panel. Không hiển thị New Conversation vì endpoint query luôn dùng lại active session và không có API tạo session mới.
- Session rỗng (kể cả session chỉ có lời chào khởi tạo từ backend) hiển thị welcome, mascot và bốn prompt cố định có nội dung thật, không gọi AI khi mở. Prompt chỉ gọi `AIService.process` sau thao tác người học.
- Conversation dùng Marked cho Markdown (kể cả HTML hiện backend có thể trả theo prompt) và DOMPurify bắt buộc trước khi render; script/event handler và URL nguy hiểm không được thực thi. Code block có scroll ngang và Copy. User message dùng nền primary nhẹ; AI message hiển thị trực tiếp trên conversation. Chỉ hiển thị Copy và Regenerate; regenerate gửi lại prompt gần nhất qua API hiện có sau thao tác rõ ràng. Không hiển thị thumbs/source citation do API chưa cung cấp.
- Composer là textarea tự tăng chiều cao, Enter gửi, Shift+Enter xuống dòng, bảo vệ IME và chống gửi trùng; error giữ prompt để Retry rõ ràng. Smart scroll chỉ tự cuộn nếu người học đang gần cuối; khi cuộn lên có nút về tin mới nhất.
- Không đổi AI transport, credit, auth, RAG, session API, Published-only hoặc tracking. Không dùng streaming giả; không thêm lịch sử/citation/feedback backend. UI phản ánh lỗi an toàn bằng trạng thái người dùng có thể thử lại.

## Open Questions

- `docs/TEAM_PLANS.md`, `docs/codex/README.md`, `docs/codex/TEAM_A.md` và phase index không có trong checkout; task group Fxx/phase cụ thể chưa thể xác nhận. Phân công A theo frontend roadmap trong AGENTS đã có và không chặn UI task.
- Streaming không có trong AIChatPanel được khảo sát. Change giữ transport hiện hữu; nếu người dùng kỳ vọng phải bổ sung streaming thực, đó là hợp đồng AI riêng và nằm ngoài redesign UI.
