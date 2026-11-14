# Design

## Context

Xem `proposal.md` (Why) và hai spec delta. Hiện trạng đã đối chiếu mã ngày 06/11/2026:

- `RoadmapAssetMutationGuard.isMutable(type, assetId)` coi asset bất biến nếu id nằm trong `attachments` của `RoadmapPublishedCurrent` hoặc trong `ClassActivityPlacement` còn `active`. `QuizServiceImpl` (đổi hiển thị, xóa, sửa), `AssignmentServiceImpl` (3 đường) và `FlashcardService` (thao tác thẻ gồm thêm, sửa, xóa, sắp xếp lại, import đi qua `editableSet`; sửa bộ, đổi hiển thị và xóa bộ gọi guard trực tiếp) đều dùng guard này. Lỗi trả `LEARNING_ASSET_IMMUTABLE` (3620, HTTP 409).
- `QuestionServiceImpl` có năm đường ghi (`createQuestion`, `updateQuestion`, `deleteQuestion`, `reorderQuestions`, `batchCreateQuestions`) đều đi qua `findQuizAndValidate`, chỉ kiểm chủ quiz và `knowledgeCheckPublicationId == null`. Không có guard bất biến. Đường đọc dùng `findQuizAndValidateOwnership`.
- Bài AI đã xuất bản được bảo vệ riêng bằng `knowledgeCheckPublicationId` (không nhất thiết có attachment nên guard trên không bao phủ).
- `KnowledgeCheckPublicationService.list` lọc theo chủ + `roadmapId` + `nodeId`, sắp `publishedAt` giảm dần, kiểm quyền chủ roadmap qua `sources.current`. DTO `Publication` đã có `id`, `editRevision`, `source` (`roadmapId`, `nodeId`, `kind`, `revision`, `versionId`), `reviewedAt`, `publishedAt`, `settings`, `quizId`, `flashcardSetId`.
- B1 giữ snapshot Published thủ công riêng (D09, collection `RoadmapPublishedVersion`), song song với mô hình `RoadmapPublishedCurrent`/publish event của A.

## Goals / Non-Goals

**Goals:**
- Mọi đường ghi nội dung con của Quiz/Flashcard bất biến bị từ chối bằng cùng một điều kiện và cùng mã lỗi với tầng asset.
- Có một ma trận kiểm thử "đường ghi × trạng thái asset" để lỗ hổng tương tự không quay lại.
- Tham chiếu assessment đã xuất bản lọc được theo phiên bản nguồn, chỉ đọc, và có hợp đồng ghi trong `CONTRACTS.md`.

**Non-Goals:**
- Không đổi định nghĩa "bất biến" (vẫn là Published hiện hành hoặc placement lớp còn hoạt động, hoặc bài AI đã xuất bản).
- Không thêm trạng thái vòng đời mới cho quiz thủ công (Review/Approve vẫn chỉ cho luồng AI). Không đổi schema, không migration.
- Không chọn giữa snapshot B1 và mô hình phiên bản của A; không mở quyền đọc/ghi cho teacher được chia sẻ.

## Decisions

**D1. Guard đặt trong `findQuizAndValidate` của `QuestionServiceImpl`, sau kiểm chủ và kiểm bài AI.**
Đường ghi duy nhất đi qua helper này nên một điểm chặn bao cả năm thao tác và các thao tác thêm sau; đường đọc không bị ảnh hưởng. Thứ tự: không phải chủ → `QUIZ_NOT_OWNED`; bài AI đã xuất bản → `QUIZ_NOT_DRAFT` (giữ hành vi cũ); bất biến → `LEARNING_ASSET_IMMUTABLE`.
*Phương án bị loại:* (a) chặn ở controller, vì service có thể được gọi từ nơi khác và bỏ sót; (b) gộp vào `validateDraftStatus` để cùng một chỗ, nhưng làm trộn lỗi `QUIZ_NOT_DRAFT` với lỗi bất biến mà frontend đã phân biệt.

**D2. Tái dùng `RoadmapAssetMutationGuard`, thêm dependency vào `QuestionServiceImpl`.**
Giữ một định nghĩa bất biến duy nhất. Hệ quả: constructor đổi nên `PublishedAiLearningTest` (đang gọi `new QuestionServiceImpl(quizzes, questions)`) và mọi test dựng trực tiếp phải được cập nhật cùng lúc. Guard chỉ chạy một truy vấn Mongo cho mỗi lần ghi nên chi phí chấp nhận được. Nếu truy vấn guard lỗi, lỗi lan ra và thao tác ghi không được thực hiện (đóng an toàn).

**D3. Kiểm thử theo ma trận, không chỉ thêm test cho `QuestionServiceImpl`.**
Một test tham số hóa chạy từng đường ghi (câu hỏi ×4; thẻ: thêm, sửa, xóa, sắp xếp lại, import có và không `replace`; quiz và assignment: sửa, xóa, đổi hiển thị) với bốn trạng thái asset (tự do; đã vào Published; đã vào placement lớp; bài AI đã xuất bản) và kỳ vọng từ chối hoặc chấp nhận. Guard được mock theo từng trạng thái; đường tự do phải vẫn thành công để chứng minh không chặn quá tay. Test nào phát hiện đường ghi chưa được bảo vệ ngoài bốn đường câu hỏi thì dừng và báo, không tự mở rộng phạm vi sửa.

**D4. Bộ lọc phiên bản là tham số tùy chọn `versionId` trên `GET /knowledge-check/publications`.**
Thêm điều kiện `source.versionId` vào truy vấn hiện có; không đổi DTO, không đổi quyền (chủ roadmap), tương thích client cũ. Publication có nguồn Draft có `versionId` rỗng nên không bao giờ khớp bộ lọc, đúng yêu cầu "không gán phiên bản giả".
*Phương án bị loại:* endpoint mới theo roadmap-level, vì A chưa chốt cách tiêu thụ; chỉ thêm khi A yêu cầu cụ thể. DTO tóm tắt riêng cũng bị loại vì `Publication` đã có đủ trường và endpoint đã giới hạn cho chủ.

**D5. Hợp đồng ghi trong `docs/codex/CONTRACTS.md`, mô tả cái đã có.**
Ghi định danh gồm `publication.id`, `editRevision`, `source{roadmapId,nodeId,kind,revision,versionId}`, `quizId`, `flashcardSetId`, `reviewedAt`, `publishedAt` kèm quy tắc bất biến và quyền; trạng thái "do B triển khai, chờ A xác nhận cách ánh xạ phiên bản". Không mô tả trường chưa có trong DTO.

**D6. Frontend chỉ hiển thị lại lỗi và nhãn, không đổi logic hay layout.**
Màn sửa câu hỏi/thẻ phân biệt mã `LEARNING_ASSET_IMMUTABLE` và hiển thị chỉ dẫn nhân bản (cùng thông điệp nhân bản đã dùng ở Quiz). Nhãn trạng thái Draft/Approved/Published/Superseded được rà để cùng một từ vựng giữa danh sách bản nháp AI, Published và Quizzes. Thay đổi chỉ trong khu vực hiện tại, theo token và style sẵn có.

**D7. Xác minh D02 bằng test, không đổi hành vi.**
`Settings.quizRequired`/`flashcardRequired` là `Boolean` cấp bộ, bắt buộc có giá trị khi tồn tại phần tương ứng (`validateSettings`). Test xác nhận: không có mức từng câu/thẻ, giá trị lưu đúng vào publication, và yêu cầu này không tự biến thành điều kiện hoàn thành node (phần hoàn thành do C tính, ngoài change).

**D8. `duplicateQuiz` tạo bản ghi `Question` thật rồi đồng bộ danh sách nhúng, theo đúng cách `createQuestion` đang lưu.**
Quy trình trong một thao tác `@Transactional`: lưu bản sao rỗng để có id; đọc câu hỏi nguồn từ collection `Question` (nguồn chuẩn của các endpoint câu hỏi) và chỉ khi collection rỗng mới dùng danh sách nhúng (quiz cũ); với mỗi câu chưa xóa, tạo `Question` mới có `quizId` của bản sao, phương án có id mới (như `createQuestion`), và nếu `correctAnswer` đang là id phương án của nguồn thì đổi sang id phương án mới tương ứng (bài AI đã xuất bản lưu đáp án đúng theo id phương án); lưu từng câu, rồi đặt danh sách nhúng của bản sao bằng các câu vừa lưu và lưu lại quiz. Bản nguồn chỉ được đọc.
*Phương án bị loại:* (a) chỉ dựa vào danh sách nhúng, vì đó chính là lỗi; (b) gọi `QuestionServiceImpl.createQuestion` cho từng câu, vì nó đi qua kiểm chủ/bất biến/validate riêng và sắp thứ tự lại, không giữ nguyên dữ liệu nguồn; (c) migration để vá các bản sao cũ bị thiếu `Question`, vì không đổi dữ liệu thật trong change này (nêu trong rủi ro).

## Risks / Trade-offs

- [Chặn ghi quá tay làm teacher mất đường sửa quiz đang dùng] → Dùng đúng điều kiện đã áp dụng cho Quiz; lỗi 409 chỉ dẫn nhân bản (đã có luồng nhân bản). Test giữ nguyên đường tự do.
- [Kiểm tra guard và ghi không nguyên tử: asset có thể trở thành bất biến ngay giữa hai bước] → Chấp nhận cùng mức với tầng asset hiện tại; nêu trong bàn giao, không thêm khóa hay transaction ở change này.
- [Đổi constructor làm vỡ test của đồng đội] → Tìm mọi nơi dựng `QuestionServiceImpl` trước khi sửa và cập nhật cùng commit; chạy cả bộ test module learning.
- [Hợp đồng lệch với mô hình phiên bản của A] → Ghi rõ trạng thái "chờ A"; không đổi dữ liệu nên đổi hướng sau này không cần migration.
- [Các bản sao đã tạo trước bản sửa vẫn thiếu bản ghi `Question`] → Không migration; hệ quả chỉ là bản sao cũ vẫn rỗng khi mở trong editor, và nhân bản lại từ nguồn sẽ đúng. Nêu trong bàn giao để chủ dự án quyết định có cần vá dữ liệu hay không.
- [Đổi constructor `QuizServiceImpl` làm vỡ test dựng trực tiếp] → Tìm bằng `grep` và cập nhật cùng lúc (hiện có `A1LiveAllocationVersionIntegrationTest` và `QuizServiceImplTest`); test cũ khẳng định id của bản sao là null mô tả đúng lỗi nên được sửa có chủ đích, không làm yếu kiểm tra khác.
- [Số lượng test ma trận lớn làm change nặng review] → Tham số hóa một file; chỉ mock guard, không DB thật.

## Open Questions

- Cách ánh xạ `source.versionId` của publication sang định danh phiên bản Published của A (hai mô hình đang song song). Câu trả lời chỉ đổi cách giải thích trường, không đổi API hay thứ tự việc.
- Có mở quyền đọc danh sách tham chiếu cho teacher được chia sẻ chỉnh sửa hay không. Hiện giữ owner-only theo B1; quyết định sau khi A/C nêu nhu cầu.
