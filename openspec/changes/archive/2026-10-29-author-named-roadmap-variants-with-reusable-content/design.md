# Design

## Context

Xem [proposal.md](proposal.md) và hai spec. Code hiện có `RoadmapPublishedVersion`, allocation ghim `roadmapVersionId`, và result/version history. D08/D09/D16 trong `docs/implementation-plan/DECISIONS.md` hiện khẳng định version pin. Đây là **hành vi/hợp đồng hiện tại cần chuyển đổi**, không phải mô hình đích. Các change A1/A1.2/C2 còn task chưa hoàn tất; cần reconcile trước apply. `docs/codex/README.md`, `docs/TEAM_PLANS.md` và `docs/codex/CONTRACTS.md` không có trong checkout hiện tại, cần kiểm tra lại ở submodule docs khi triển khai.

## Goals / Non-Goals

**Goals:** một Draft bền vững độc lập và một Published hiện hành trên mỗi roadmap; Publish thủ công hoặc thay một Quiz/Assignment/Flashcard trực tiếp trên Published có xác nhận; diff và thông báo; giữ bằng chứng học cũ, cho chọn làm lại Quiz/Assignment; nhân bản roadmap; thư viện tài nguyên; nội dung riêng allocation.

**Non-Goals:** lịch sử full roadmap graph, chọn/ghim version theo lớp, chỉnh toàn bộ graph trực tiếp trên Published, tự động làm lại khi mọi chỉnh sửa, variant/merge, quy tắc điểm/deadline/hoàn thành, production migration.

## Decisions

### 1. Roadmap identity và hai trạng thái nội dung

`roadmapId` là identity bền vững. `RoadmapDraft` và Published hiện hành lưu riêng; autosave chỉ ghi Draft. Published có thể chưa tồn tại khi roadmap mới được tạo. Editor hiển thị hai trạng thái rõ ràng; học sinh chỉ đọc Published cộng nội dung riêng allocation. Không có danh sách Published versions hoặc API chọn version trong mô hình đích. Draft có thể khác Published trong thời gian dài. Quyền sửa Draft không đồng nghĩa quyền Publish.

Nhân bản lấy Published hiện hành hoặc checkpoint Draft đã lưu, tạo `roadmapId`/Draft mới với tên được nhập; không tự Publish. Node/attachment IDs của bản sao được remap; asset tham chiếu được giữ nếu có quyền. Revision ID chỉ còn ở dữ liệu legacy cần đọc. Không copy allocations, placements, deadlines, attempts/submissions/progress.

### 2. Checkpoint và Publish nguyên tử

Giữ writer Draft Hocuspocus/Yjs và checkpoint bền vững theo phần còn phù hợp của D16; không tạo REST whole-Draft writer cạnh tranh. Publish khóa một checkpoint graph + attachments, kiểm tra quyền/node/tài nguyên, so sánh với Published hiện hành và tạo bản tóm tắt thay đổi. Trước khi ghi phải xử lý các attachment xung đột với bản Published đã được thay trực tiếp kể từ lần Draft đồng bộ gần nhất. Chỉ sau khi lưu Published mới nguyên tử với publish event/outbox, hệ thống phát thông báo. Thất bại ở validation/checkpoint/xung đột không thay Published; gửi thông báo phải retry theo event ID để tránh mất hoặc nhân đôi. Publish lần đầu có diff kiểu “roadmap mới”. Không lưu full Published graph cũ sau thay thế. `publishEventId`/sequence chỉ phục vụ diff, thông báo, kết quả và đồng bộ; không là roadmap version để chọn hoặc khôi phục.

Diff dựa trên stable logical node/attachment IDs, không chỉ tên/vị trí; ghi loại thay đổi, đường dẫn node, tiêu đề trước/sau và tóm tắt trường đổi ở mức an toàn. Nếu không thể xác định thay đổi chi tiết, thông báo nêu chung và liên kết Published hiện hành, không suy đoán nội dung. Tránh đưa đáp án Quiz hoặc dữ liệu riêng lớp vào thông báo công khai.

### 3. Tài nguyên thư viện và nơi gắn

Quiz/Assignment/Flashcard là asset thư viện có owner. Draft attachment ghi scope ROADMAP/NODE, stable logical activity/attachment ID, node ID, asset ID và thứ tự. `Tạo tại đây` tạo asset thư viện và attachment nhất quán. Khi cần sửa một trong ba loại đang dùng, giáo viên nhân bản từ nội dung nguồn thành asset ID mới, chỉnh bản sao rồi chọn nơi thay; không sửa asset nguồn. Bản sao không kéo theo attachment, placement, lớp, quyền chia sẻ hoặc kết quả. Published và result cũ giữ tham chiếu/snapshot nội dung gốc. Revision legacy hiện có chỉ phục vụ đọc/migration; luồng sửa mới không tạo revision trên cùng asset cho cả Quiz, Assignment và Flashcard.

Asset mới có trạng thái soạn thảo, chỉ owner được chỉnh payload trước khi gắn vào Published/placement hoặc trước lượt học đầu tiên. Lần gắn đầu vào Published/placement chốt payload bất biến theo asset ID; muốn sửa tiếp phải nhân bản asset khác. Attachment trong Draft có thể tham chiếu asset đang soạn, nhưng khi Publish phải chốt payload cùng thao tác Published. Nếu cùng asset đã được Published ở nơi khác, Draft không được sửa payload đó; phải nhân bản. Điều này tránh một asset dùng lại ở nhiều nơi đổi nội dung ngầm và giữ kết quả cũ truy hồi được.

Giao diện thay Quiz/Assignment/Flashcard hiển thị nơi tài nguyên gốc đang dùng trong Draft, Published hiện hành và từng allocation trong phạm vi quyền. Giáo viên có thể gắn bản sao vào một Draft attachment để thay ở lần Publish sau, hoặc thay **trực tiếp** asset của một attachment chung trên Published hiện hành. Thay trực tiếp là patch hẹp vào attachment được chọn; graph, attachment khác và Draft không đổi. API nhận expected Published/attachment state, kiểm tra quyền asset và quyền sửa roadmap, so sánh lại tại lúc ghi; nếu có người sửa đồng thời thì từ chối xung đột và yêu cầu xem lại. Giữ stable logical activity/attachment ID để gộp lịch sử trước/sau, nhưng asset ID đổi. Ghi old/new asset ID, actor, time, diff an toàn, event/outbox trong cùng giao dịch; chỉ gửi thông báo sau khi lưu thành công. Flashcard nhận thông báo thay đổi nhưng không có redo.

Thay Quiz/Assignment riêng cho lớp là patch vào placement hoặc override của allocation được chọn, sau khi kiểm tra quyền quản lý lớp và target hiện hành. Published chung, Draft và lớp khác không đổi. Nếu một lớp đang có override riêng trên attachment chung, preview thay Published phải cho thấy lớp đó có thực sự nhận bài mới hay vẫn dùng override cũ; chỉ lớp bị tác động mới nhận thông báo/lựa chọn redo. Không tự gỡ override. Patch Quiz/Assignment chung hoặc riêng đều cho chọn yêu cầu làm lại trước khi xác nhận; patch Flashcard chỉ thông báo.

Draft độc lập nên sau patch chung có thể vẫn chứa asset cũ tại cùng logical attachment. Lưu dấu mốc trạng thái Published mà Draft đã dựa vào và các patch event sau đó. Trước Publish Draft, so sánh attachment theo logical ID: nếu Draft chưa nhận patch mới hoặc đã tự đổi cùng vị trí, hiển thị bài Draft, bài Published hiện hành và thay đổi sau dấu mốc; bắt giáo viên chọn giữ bài Published mới trong lần Publish hoặc cố ý dùng bài Draft. Quyết định được ghi vào checkpoint/preview và kiểm tra lại khi xác nhận Publish. Không tự đồng bộ Draft và không âm thầm phục hồi bài cũ. Xử lý riêng từng attachment, nên thay đổi graph khác trong Draft vẫn có thể được Publish sau khi xung đột đã giải quyết.

### 4. Allocation và nội dung riêng lớp

Allocation tham chiếu roadmap, không ghim Published version. Mỗi lần đọc lớp lấy Published hiện hành và placements/overrides riêng allocation. Placement mới cho Quiz/Assignment có scope ROADMAP/NODE, stable target ID, asset ID và allocation; revision ID chỉ giữ khi đọc dữ liệu legacy. Placement không sửa Draft/Published. Node phải tồn tại trong Published hiện hành và teacher phải có quyền lớp.

Khi Publish thay đổi graph, so sánh placement node target của từng allocation: node còn stable ID thì giữ; node bị xóa/thay identity thì hiển thị danh sách cần rà soát cho giáo viên trước Publish, cho chọn chuyển sang node hợp lệ, chuyển lên cấp roadmap hoặc ngừng hiển thị. Không tự gắn nhầm bằng tên node. Placement ngừng hiển thị vẫn giữ trong lịch sử result. Nếu có nhiều lớp, quyết định áp dụng theo từng allocation. Ghi kết quả rà soát cùng publish event để learner không thấy placement mồ côi.

### 5. Kết quả cũ và làm lại

Attempt chụp asset ID và payload cần thiết lúc bắt đầu; submission chụp asset ID và payload của bài được giao lúc nộp hoặc lúc bắt đầu phiên làm theo hợp đồng cụ thể. Bản ghi giữ `roadmapId`, `allocationId`, logical activity/placement ID, asset ID và revision ID nếu là legacy, publish/change event ID nếu có, câu trả lời/bài nộp, điểm/trạng thái và thời gian. Không sửa attempt/submission cũ khi Published hoặc placement/override thay đổi. Lượt đang mở tiếp tục dùng snapshot của nó; UI cho biết đã có nội dung mới.

Ở Publish hoặc patch thay bài trực tiếp, giáo viên chọn riêng activity Quiz/Assignment đã thay đổi và allocations cần yêu cầu làm lại; mặc định không chọn. Ghi `redoRequirement` theo logical activity/allocation/change event, actor và lý do/tóm tắt; thông báo học sinh. Học sinh thấy “Đã làm trước cập nhật · Cần làm lại” cạnh kết quả cũ, xem nội dung đã đổi ở mức an toàn và bắt đầu lượt mới từ asset hiện hành. Nếu không yêu cầu làm lại, kết quả cũ vẫn hiện “Đã làm trước cập nhật”, không tự đánh dấu chưa hoàn thành. Teacher xem các lượt trước/sau cùng activity và class, lọc theo thời điểm cập nhật. Cần sửa unique index/attempt limit của Assignment/Quiz để cho round mới có chủ đích, không mở redo không giới hạn. Cách công nhận điểm/hoàn thành sau redo thuộc quyết định nghiệp vụ riêng, không tự chọn ở change này.

Thay tài nguyên trực tiếp cho một allocation cũng phải đi qua cùng bước chọn redo và thông báo cho allocation đó; không cần Publish roadmap.

### 6. Thông báo thay đổi

Publish và patch Published/placement phát sự kiện cho các allocations thực sự bị tác động; notification service gửi thông báo trong ứng dụng tới học sinh là thành viên hiện hành của các lớp đó sau khi thay đổi đã lưu thành công, với event ID chống trùng. Không mặc định email hoặc lịch nhắc. Nội dung nêu roadmap, thời gian, node/hoạt động thêm/sửa/xóa hoặc bài cũ được thay bằng bài mới, và redo nếu có; mỗi học sinh chỉ thấy dữ liệu lớp mình. UI có inbox/chỉ báo và lịch sử thay đổi trong class roadmap. Event tóm tắt được giữ sau khi Published cũ bị thay để xem lại thông báo; đó không phải snapshot full graph. Nếu học sinh thuộc hai lớp, sự kiện có hai ngữ cảnh allocation; gộp ở UI được phép nhưng không trộn quyền/kết quả. Quy tắc này cần được ghi thành quyết định D17 tại task 1.1.

### 7. API/UI và chuyển đổi

Hợp đồng dùng chung giữa các vùng A/B/C phải ghi DTO: `roadmapId`, draft checkpoint/base, current Published, `publishEventId`/patch event, expected attachment state, diff, old/new asset ID, logical attachment/placement ID, `allocationId`, redo round và result snapshot. Chủ change tự đối chiếu các bên cung cấp/tiêu thụ; không cần đồng nghiệp xác nhận. Không dựa vào `roadmapVersionId` cho dữ liệu mới; trường revision/version legacy được đọc tách biệt, không tạo version giả. Auth kiểm tra roadmap owner, class owner/membership và quyền asset ở server.

Roadmap list/detail có `Nhân bản`; Editor có Draft/Published hiện hành, thư viện, hành động `Thay nội dung ngay trên Published` cho Quiz/Assignment/Flashcard và Publish preview. Modal thay trực tiếp chỉ cho thấy attachment sẽ đổi, các allocations chịu tác động và thông báo; chọn redo chỉ xuất hiện với Quiz/Assignment, không hiển thị hoặc Publish các thay đổi Draft. Publish modal cho xem diff, placement cần xử lý, xung đột Draft/Published tại attachment, chọn redo theo Quiz/Assignment và allocation, xác nhận rồi hiển thị kết quả thông báo. Class view phân biệt chung/riêng lớp, lịch sử bài làm và thay đổi gần đây. Không có version picker. Tất cả màn hình tuân thủ `memap-frontend/.github/instructions/typography.instructions.md` và `color-palette.instructions.md`, pattern hiện hữu, trạng thái loading/empty/error/focus/disabled, bàn phím và responsive. `memap-frontend/DESIGN.md` hiện mô tả obello nên không dùng token của nó làm chuẩn Memap; tham khảo `memap-frontend/docs/palette.md`, `memap-frontend/.github/agents/ui-expert.agent.md`, `docs/guides/ROADMAP_EDITOR_DRAFT_PUBLISH.md` sau khi cập nhật mô hình mới. `memap-frontend/docs/learning/docs/UI_SCREENS.md` chỉ tham khảo bố cục demo.

## Risks / Trade-offs

- **[Không thể mở lại full Published cũ]** → Chỉ giữ diff/event và snapshot nội dung cần cho result; nêu rõ trên UI.
- **[Publish và thông báo lệch nhau]** → Transaction/outbox, idempotent delivery, retry và trạng thái gửi.
- **[Diff sai khi node đổi ID]** → Stable logical IDs, báo không xác định khi thiếu bằng chứng; migration legacy riêng.
- **[Placement riêng thành mồ côi]** → Rà soát trước Publish và ghi quyết định xử lý theo allocation.
- **[Patch Published bị Draft cũ ghi đè]** → Lưu base/event và bắt giải quyết xung đột ở đúng logical attachment trước Publish; không tự đồng bộ hai bản.
- **[Hai giáo viên thay bài đồng thời]** → Expected attachment state/cas, kiểm tra lại quyền và bản hiện hành trước khi ghi, trả xung đột rõ.
- **[Result/redo trộn các lần làm]** → Snapshot bất biến, redo round ID, UI lịch sử cùng activity, test attempt đang mở.
- **[D08/D09/D16 và code hiện tại mâu thuẫn]** → Cập nhật quyết định/hợp đồng, rehearsal migration trên fixture; không coi change này đã triển khai.
- **[Thông báo lộ đáp án/quyền lớp]** → Diff công khai được lọc, kiểm tra membership tại delivery/read.

## Migration Plan

1. Cập nhật D08/D09/D16/D17, yêu cầu F05 và ma trận nghiệm thu, Phase 1, hợp đồng version và reconcile các change A1/A1.2/C2 theo cùng mô hình. Chủ dự án tự thực hiện; nhãn A/B/C chỉ là vùng hệ thống cần đối chiếu. Chuẩn bị fixture hai lớp dùng cùng roadmap, Draft khác Published, result và version pin legacy; không seed DB thật.
2. Trên môi trường thử, bổ sung Published current pointer, attachment patch với expected state, event/diff/outbox, asset copy cho cả ba loại, placement/override Quiz/Assignment và result snapshot/redo round. Đối chiếu revision/version legacy, giữ khả năng đọc lịch sử result mà không dựng lại graph cũ.
3. Chuyển allocation mới sang `roadmapId`, bỏ version picker ở UI mới; đảm bảo rollout reader/writer có thứ tự và checkpoint D16 không bị mất. Kiểm tra patch khi Draft khác Published, xung đột Publish, hai giáo viên sửa đồng thời, thông báo retry, placement node bị xóa, attempt đang mở và redo.
4. Chỉ cutover production theo Phase 5 được phê duyệt. Rollback writer/UI nếu cần nhưng giữ event, asset và result mới; không xóa dữ liệu học để quay lại schema cũ.

## Manual UI acceptance

Các ca đòi mở giao diện và điều khiển trực tiếp máy của người dùng được mô tả trong [MANUAL-UI-TEST.md](MANUAL-UI-TEST.md). Theo yêu cầu chủ dự án, agent bỏ qua các ca manual, bàn giao file để chủ dự án tự chạy và ghi `NOT RUN` cho tới khi có bằng chứng. Manual UI không chặn task có thể xác minh độc lập bằng code/API/test; chức năng chưa có vẫn phải giữ task mở. Không suy ra E2E PASS từ build, mock data hoặc ảnh chụp UI.
