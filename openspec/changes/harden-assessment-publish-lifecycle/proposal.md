# Proposal

Task nhóm **B2 / F03** (phần vòng đời duyệt và snapshot, gọi tắt **B2a**); owner chính **B**; reviewer **A** (nguồn/version, compare/restore). C chỉ cần biết nếu hợp đồng snapshot đổi, vì change này không đụng quyền/allocation của lớp. Repo bị tác động: `roadmap-service` (chính), `memap-frontend` (nhỏ), `docs` (hợp đồng, local).

## Why

Khảo sát mã ngày 06/11/2026 cho thấy phần lớn vòng đời duyệt → xuất bản của Phase 2 đã có (change `publish-reviewed-ai-knowledge-check` 5/5), nhưng còn các khoảng trống độc lập với C2:

- Spec `reusable-learning-content` đã yêu cầu payload Quiz/Assignment/Flashcard **bất biến** từ lần đầu được gắn vào Published hoặc placement của lớp. Mã thực tế chỉ giữ yêu cầu đó ở **tầng asset** (`QuizServiceImpl`, `AssignmentServiceImpl`, `FlashcardService`), còn bốn đường ghi **nội dung con** của Quiz trong `QuestionServiceImpl` (tạo, sửa, xóa, sắp xếp lại câu hỏi) chỉ chặn bài AI đã publish và người không phải chủ, **không** kiểm `RoadmapAssetMutationGuard`. Một quiz thủ công đang nằm trong Published hoặc lớp vẫn bị đổi câu hỏi trực tiếp, làm lệch đề đã giao.
- A cần tham chiếu assessment đã xuất bản cho compare/restore (B-P2-10), nhưng chưa có hợp đồng nào ghi định danh snapshot assessment (B-P2-02/07), và API `GET /knowledge-check/publications` chỉ lọc theo `roadmapId + nodeId`, không theo phiên bản.
- Lối thoát duy nhất khi bị chặn là nhân bản, nhưng khi kiểm chứng trên stack thật (06/11/2026) `QuizServiceImpl.duplicateQuiz` chỉ chép câu hỏi dạng nhúng trong `Quiz` mà không tạo bản ghi `Question` (bản sao: 1 câu nhúng, 0 `Question`; phương án không có id). Danh sách câu hỏi của bản sao rỗng, sửa trả 404, và ghi câu hỏi sẽ ghi đè danh sách nhúng bằng rỗng.
- Quiz hay bộ thẻ bị từ chối sửa vì bất biến trả `LEARNING_ASSET_IMMUTABLE` (409, "Duplicate it to make changes"); chưa kiểm chứng giao diện sửa câu hỏi báo lỗi này đúng cách, và nhãn trạng thái vòng đời (Draft/Approved/Published/Superseded) giữa các màn chưa được rà để nhất quán.

Làm ngay vì các phần này không chờ C2/CT-03 và đóng lỗ hổng bất biến trước khi B2b đưa kết quả theo lần giao vào.

## What Changes

- **Sửa (roadmap-service):** áp dụng `RoadmapAssetMutationGuard` cho bốn đường ghi câu hỏi trong `QuestionServiceImpl` (create/update/delete/reorder) cùng cơ chế với Quiz; trả `LEARNING_ASSET_IMMUTABLE`. Các đường đọc không đổi.
- **Kiểm chứng (roadmap-service):** audit toàn bộ đường ghi vào Quiz/Question/Flashcard/Card/Assignment bằng test hồi quy theo bảng ma trận (đường ghi × trạng thái asset: tự do, đã vào Published, đã vào placement lớp, bài AI đã publish); bổ sung test cho đường chưa có (câu hỏi, thẻ, import thẻ, reorder).
- **Sửa (roadmap-service):** `duplicateQuiz` tạo bản ghi `Question` thật cho bản sao (kèm id mới cho câu hỏi và phương án, đáp án đúng trỏ đúng phương án mới) và đồng bộ danh sách nhúng, để nhân bản rồi sửa dùng được. Không đổi API.
- **Bổ sung (roadmap-service):** mở rộng đọc tham chiếu assessment đã xuất bản: thêm bộ lọc tùy chọn theo phiên bản nguồn cho `GET /knowledge-check/publications`, giữ nguyên DTO `Publication` hiện có (đã chứa publicationId, revision, source, quizId/flashcardSetId, thời điểm duyệt/xuất bản) và quyền chủ roadmap hiện tại; chỉ đọc, không có thao tác ghi mới. Mở quyền cho teacher được chia sẻ nằm ngoài change này.
- **Bổ sung (docs):** ghi hợp đồng định danh snapshot assessment vào `docs/codex/CONTRACTS.md` (trạng thái "do B triển khai, chờ A xác nhận", dẫn tới DTO thực tế, không mô tả schema chưa có).
- **Xác minh (roadmap-service):** yêu cầu bắt buộc/tùy chọn ở **cấp bộ** theo D02 đã lưu đúng ở publication, không biến thành điều kiện hoàn thành node, và không có mức từng câu/từng thẻ.
- **Sửa nhỏ (memap-frontend):** màn sửa câu hỏi/thẻ hiển thị lỗi bất biến theo hướng dẫn nhân bản; rà nhãn trạng thái vòng đời giữa danh sách bản nháp AI, Published và danh sách Quizzes. Không đổi layout hay design system.
- Không thay đổi hợp đồng đã có cho client cũ: trường mới chỉ thêm, bỏ qua được.

## Capabilities

### New Capabilities
- `assessment-snapshot-reference`: đọc tham chiếu chỉ-đọc tới assessment đã xuất bản theo node và phiên bản nguồn, với định danh snapshot ổn định cho A (compare/restore) và C tham chiếu; chỉ chủ roadmap đọc được.

### Modified Capabilities
- `reusable-learning-content`: bổ sung yêu cầu mọi đường ghi nội dung con của asset bất biến (câu hỏi, thẻ, import, sắp xếp lại) phải bị từ chối giống tầng asset, kể cả khi quiz bị sửa qua endpoint con. Không đổi yêu cầu hiện có; chỉ thêm yêu cầu (ADDED).

## Impact

- **Mã:** `roadmap-service` `learning/service/impl/QuestionServiceImpl.java`, `learning/knowledgecheck/KnowledgeCheckPublication*`, test tương ứng; `memap-frontend` `src/features/learning/knowledge-check`, editor câu hỏi/thẻ và nhãn trạng thái; `docs/codex/CONTRACTS.md`.
- **API:** các endpoint question có thể trả thêm 409 `LEARNING_ASSET_IMMUTABLE` (đã dùng ở Quiz/Flashcard/Assignment); `GET /knowledge-check/publications` thêm tham số lọc tùy chọn.
- **Dữ liệu:** không đổi schema, không migration, không backfill. Không chạy vào DB thật.
- **Phụ thuộc:** A cung cấp hoặc xác nhận cách ánh xạ định danh phiên bản. Hiện B1 giữ snapshot thủ công riêng (`RoadmapPublishedVersion`, D09) song song với mô hình Published của A; change này chỉ mô tả cái B cung cấp, không tự chọn phía nào là chuẩn.
- **Quyết định:** D02 đã xác nhận 23/10/2026; D03 đã xác nhận 27/10/2026 (trim + equalsIgnoreCase, không AI chấm); D08 được các change của A ghi là đã xác nhận (DECISIONS.md còn ghi cũ, cần A/chủ dự án đồng bộ). **D14 và D01 vẫn OPEN, không chặn change này** vì không đụng deadline hay công thức hoàn thành.

## Ngoài phạm vi

Thuộc **B2b** hoặc C2, không làm ở đây: kết quả và thống kê theo allocation, quyền teacher quản lý lớp xem kết quả (B-P2-15), context allocation cho `FlashcardStudySession` (B-P2-11/21), index theo allocation (B-P2-12), chính sách công bố đáp án sau khi nộp (B-P2-16), chuyển bản và bài đang làm theo D08 trong lớp, deadline (D14). Không thêm AI chấm, không migration dữ liệu thật, không commit/push.
