# Proposal

## Why

Trang giáo viên hiện chuyển sang Content Library, còn thao tác tạo Flashcard thủ công và AI đi qua hai luồng riêng. Giáo viên cần một Teacher Flashcard workspace thống nhất, trong đó nội dung mới chỉ trở thành asset khi chủ động bấm Save; rời trang và chọn Discard không tạo set, AI draft hoặc attachment.

## What Changes

- Dùng route `/flashcards/teacher` cho Teacher Flashcard workspace có danh sách set, bộ lọc roadmap/ngày, analytics và thao tác quản lý set như giao diện người dùng cung cấp.
- Đưa tạo thủ công, nhập file và kết quả AI vào cùng editor nháp cục bộ. Chỉ Save mới tạo set và các card; Discard/rời trang xác nhận bỏ không ghi dữ liệu.
- Thêm endpoint AI preview dành cho Flashcard, tái sử dụng kiểm tra quyền/source/version, generator và validator hiện có nhưng không ghi `KnowledgeCheckDraft` vào store.
- Giữ `StudentFlashcardsPage`, các API AI draft cũ và các hành vi sửa/xuất bản set đã lưu tương thích.

## Capabilities

### New Capabilities

Không có.

### Modified Capabilities

- `reusable-learning-content`: set Flashcard mới từ thao tác tay, nhập file hoặc AI chỉ được lưu thành asset sau Save; Discard không để lại asset/draft/attachment.

## Impact

- Owner chính: B; task nhóm B2, F03. Reviewer chính: A.
- Repository bị tác động: `memap-frontend` và `roadmap-service`; OpenSpec nằm tại repo tổng.
- Frontend: thay redirect trong `TeacherFlashcardsPage`; thêm editor nháp dùng chung với `NewRoadmapFlashcardSetPage`/AI generation; nối các entry tạo Flashcard tới cùng state và Save/Discard.
- Backend: thêm preview endpoint trong knowledge-check API, tái sử dụng `KnowledgeCheckDraftService` và `GenerationPort`; không đổi `/drafts`, DTO persisted, hoặc schema Flashcard.
- Save dùng API tạo asset/attach hiện có theo context Library hoặc Draft roadmap; mọi thao tác quản lý asset đã lưu giữ contract hiện tại.
- `docs/codex/README.md`, `docs/TEAM_PLANS.md`, `docs/codex/TEAM_B.md` và `docs/codex/CONTRACTS.md` không có trong checkout; dùng quy tắc trong AGENTS.md và contract/source hiện hành. Quyết định D03 không tham gia luồng Flashcard này.
