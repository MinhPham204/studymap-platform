# Design

## Context

Xem `proposal.md` và delta spec `reusable-learning-content`. `/flashcards/teacher` hiện chỉ redirect sang Content Library. `NewRoadmapFlashcardSetPage` đã giữ title/description/cards trong React state, chặn điều hướng khi còn nháp, cảnh báo `beforeunload`, và tạo asset cùng initial cards bằng `RoadmapService.createAndAttachDraftActivity` hoặc `ContentLibraryService.create`. Content Library manual đang dùng page đó; AI Flashcard trong `MaterialsWorkspace` hiện gọi `/drafts` và tạo `KnowledgeCheckDraft` trước khi Save. Frontend và roadmap-service đang có thay đổi chưa commit thuộc luồng AI Quiz; các phần đó phải được giữ nguyên và mở rộng tương thích.

## Goals / Non-Goals

**Goals:**

- Đưa giao diện Teacher Flashcard workspace được người dùng gửi vào route giáo viên hiện có, giữ Student page và role checks.
- Mọi luồng tạo set mới đi vào cùng editor nháp, gồm nhập tay, file preview và AI preview.
- Tạo asset/attachment một lần khi Save; discard và lỗi sinh AI không ghi dữ liệu.
- Giữ các API tạo/sửa/xuất bản set đã lưu và các AI draft cũ dùng được.

**Non-Goals:**

- Không thay hành vi học/thẻ session của học sinh.
- Không đổi cách sửa/xóa/import/publish một set đã lưu, ngoài việc nhập file trong luồng tạo set mới chỉ là dữ liệu nháp.
- Không đổi contract AI Quiz transient endpoint đang có hoặc dữ liệu KnowledgeCheckDraft legacy.
- Không thay đổi ngưỡng, scoring hoặc chính sách required của Flashcard.

## Decisions

1. **Giữ editor tạo set hiện có làm điểm lưu duy nhất.** Mở rộng state route để nhận `initialCards` và source label; tái sử dụng validator, `useBlocker`, cảnh báo unload, request ID và Save hiện có. Teacher workspace mở editor với `context: ROADMAP_EDITOR`; Content Library mở cùng editor với `context: LIBRARY`. Không tạo một implementation Save thứ hai bên trong bảng quản lý.

2. **Tích hợp workspace giáo viên tại route cũ.** Thay redirect shim `TeacherFlashcardsPage` bằng workspace từ mã người dùng cung cấp; giữ `/flashcards/teacher`, role TEACHER, Navbar/Class entry points và trang `/flashcards/student`. Nút tạo đi vào editor tạo set; thao tác trên set đã lưu tiếp tục dùng `FlashcardService` hiện có.

3. **Dùng API theo đích và Draft/Published contract.** Save trong Library dùng `ContentLibraryService.create({ type: "FLASHCARD", initialCards })`; Save từ Teacher workspace/Roadmap Kit dùng `RoadmapService.createAndAttachDraftActivity` với `scope: "ROADMAP"`, `requestId` và initial cards. Không gọi legacy `FlashcardService.createSet` trước Save; Published không đổi cho tới khi quy trình Publish hiện hành được thực hiện.

4. **Thêm preview endpoint riêng cho AI Flashcard.** Thêm endpoint additive chỉ nhận yêu cầu loại `FLASHCARD`, tái sử dụng source ownership/version fence, generation và validation của `KnowledgeCheckDraftService`, nhưng không gọi `DraftStore.insert`. Giữ `quiz-preview` chỉ dành cho Quiz và giữ `/drafts` cho legacy.

5. **Handoff AI vào editor qua route state.** `MaterialsWorkspace` nhận callback `onFlashcardsGenerated`, gọi preview endpoint, đổi generated items sang `{frontContent, backContent, hint}`, rồi điều hướng sang editor chung. Tên bài học dùng làm title gợi ý; giáo viên có thể sửa trước Save. Route state chỉ sống trong phiên điều hướng, đúng semantics chưa lưu của Quiz.

6. **Nhập file tạo cards nháp.** Dùng parser/preview của workspace người dùng cung cấp để đọc CSV/XLSX vào `initialCards`; chỉ Save mới gửi toàn bộ cards. Giữ `FlashcardService.importCards` cho set đã lưu.

## Risks / Trade-offs

- [Workspace giao diện cũ dùng API set gắn trực tiếp roadmap] → Nút tạo mới chuyển qua Draft-aware `RoadmapService.createAndAttachDraftActivity`; không dùng thao tác publish trực tiếp trước Save.
- [Generated route state mất nếu reload trang] → Giống Quiz editor chưa lưu; warning/blocker bảo vệ rời trang, không thêm autosave.
- [AI source thay đổi hoặc quyền bị thu hồi trong lúc generation] → Preview endpoint kiểm tra source trước/sau generation và không lưu kết quả nếu validation thất bại.
- [Retry Save có thể tạo trùng asset] → Giữ request ID theo fingerprint payload qua retry; đổi payload thì cấp ID mới theo pattern hiện có.
- [Đang có thay đổi chưa commit trong files AI Quiz/roadmap service] → Chỉnh có mục tiêu trên source hiện tại, kiểm tra diff từng submodule và không revert các phần không thuộc Flashcard.

## Migration Plan

Không cần migration DB. Deploy roadmap-service có endpoint preview additive trước hoặc cùng frontend; các endpoint draft cũ vẫn giữ nguyên. Frontend dùng endpoint preview mới cho luồng tạo AI Flashcard, còn các luồng legacy tiếp tục hoạt động. Rollback frontend về giao diện cũ vẫn tương thích backend; rollback backend trước frontend mới sẽ khiến AI preview báo lỗi và giữ cards editor hiện tại nếu đã nhận kết quả.
