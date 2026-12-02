# Design

## Context

See proposal.md - Why. `KnowledgeCheckDraftService.generate` hiện xác thực actor/source, gọi AI, kiểm tra kết quả rồi ghi `DraftStore.insert`; `KnowledgeCheckDraftPanel` dùng kết quả đó trong AI draft editor và `KnowledgeCheckPublishActions`. `QuizQuestionsPage` đã nhận `pendingQuizCreation` cùng `copyQuizQuestions`, giữ câu hỏi mới trong state, chặn rời trang khi dirty, và chỉ gọi API tạo Quiz khi Save. `ContentView` khởi tạo context NODE; Content Library có entry AI riêng; Flashcard còn dùng draft API.

`docs/codex/README.md`, `docs/TEAM_PLANS.md` và `docs/codex/CONTRACTS.md` không có trong checkout hiện tại. Dùng phân công và quy tắc từ AGENTS.md do người dùng cung cấp; kiểm tra hợp đồng thực tế trong code. `memap-frontend/AGENTS.md` yêu cầu theo pattern React hiện tại, giữ axios/API hiện có và kiểm thử ở cấp submodule.

## Goals / Non-Goals

**Goals:**

- Sinh Quiz AI tạm thời từ source đã được server kiểm tra quyền/phiên bản, không ghi `KnowledgeCheckDraft`.
- Chuyển câu hỏi AI và metadata vào một Quiz create session trong `QuizQuestionsPage`; Save/Discard dùng cùng hành vi với manual.
- Hỗ trợ entry Quiz AI tại node, Content Library và Learning Materials; giữ Quiz tạo ở scope do entry point chọn.
- Giữ AI Flashcard và API/dữ liệu AI draft cũ để tương thích.

**Non-Goals:**

- Không sửa bộ sinh/provider AI, Quiz/Question schema, API tạo Quiz hiện có, hay quy tắc attempt/result.
- Không tự xóa dữ liệu AI Quiz draft cũ hoặc migration dữ liệu.
- Không thay đổi luồng edit/copy Quiz đã lưu.

## Decisions

1. **Thêm endpoint sinh tạm thay vì đổi `POST /drafts`.** Endpoint mới gọi cùng validation, source adapter và `GenerationPort` đã có, nhưng không gọi `DraftStore.insert`. API `/drafts`/save/regenerate tiếp tục cho legacy và Flashcard, tránh thay đổi callers hiện hành. Dùng response cùng shape `KnowledgeCheckDraft` làm payload transient, ID chỉ phục vụ item/session trong bộ nhớ.

2. **Tái sử dụng Quiz editor state và Save hiện có.** FE thêm adapter cho `KnowledgeCheckItem` sang question DTO: prompt → questionText; type giữ nguyên; explanation giữ nguyên; đáp án MCQ/TF map từ option đúng sang optionText; Short Answer giữ answer text; options map text/correct/order. Chuyển adapter result trong route state cạnh `pendingQuizCreation`. Không tạo Quiz/Question trước Save.

3. **Tái sử dụng service tạo theo context.** NODE dùng `RoadmapService.createAndAttachDraftActivity`; LIBRARY dùng `ContentLibraryService.createQuizWithQuestions`; ROADMAP dùng luồng hiện hữu nếu có entry. Request ID vẫn sinh tại bước vào editor và giữ nguyên trên retry của Save.

4. **Gỡ bước Approve & Publish khỏi tạo Quiz AI mới.** Trong modal/node, Content Library và Learning Materials, generation hoàn tất sẽ đưa thẳng tới `QuizQuestionsPage`; không mở `KnowledgeCheckPublishActions` cho generation session này. Không cung cấp Saved AI Quiz Draft action cho dữ liệu sinh mới. AI Flashcard và các bản ghi Quiz draft cũ vẫn giữ nguyên ở backend để không phá dữ liệu/history.

5. **Giữ source check ở generation boundary.** Endpoint kiểm tra quyền/source ngay trước và sau generation như hiện tại. Nếu kiểm tra thất bại thì không gửi câu hỏi tới editor. Sau khi vào editor, Quiz được lưu theo scope thông thường; không thêm version provenance field mới vào Quiz.

Các lựa chọn không dùng: thay đổi semantics `/drafts` (có thể phá Flashcard/legacy callers); tự tạo một Quiz sớm rồi chuyển sang editor (vi phạm Discard); tạo editor AI khác (lặp UI và Save logic).

## Risks / Trade-offs

- [Route state chỉ tồn tại trong phiên điều hướng; reload giữa Generate và Save làm mất câu hỏi tạm] → Khớp hành vi chưa lưu của QuizQuestionsPage; cảnh báo dirty/blocker hiện có bảo vệ thao tác rời, không thêm autosave.
- [Dữ liệu source/version gốc không lưu trên Quiz entity chuẩn] → Không thêm hợp đồng mới; generation vẫn xác minh nguồn và Quiz được gắn đúng Draft/library scope.
- [Câu trả lời AI có thể không map thành câu hỏi hợp lệ] → Adapter kiểm tra loại/đáp án/options; editor validator hiện có là chốt validation trước Save.
- [Thay đổi endpoint mới ảnh hưởng permission hoặc AI errors] → Tái sử dụng `generated`/source adapter và thêm service/controller tests; không gọi DB hoặc provider thật trong verification.
- [Quiz AI draft cũ vẫn có thể nằm trong Mongo] → Không đọc/xóa/chuyển dữ liệu cũ; change chỉ ngừng tạo draft riêng cho luồng Quiz mới.

## Migration Plan

Không cần DB migration. Deploy roadmap-service có endpoint preview trước hoặc cùng frontend. Frontend chỉ dùng endpoint mới cho Quiz AI; API draft cũ còn chạy cho legacy/Flashcard. Rollback frontend về luồng cũ vẫn tương thích với endpoint draft; rollback backend vẫn phục vụ các caller cũ, nhưng frontend mới cần backend mới để generate tạm. Không chạy DB/provider thật hay xóa dữ liệu draft.
