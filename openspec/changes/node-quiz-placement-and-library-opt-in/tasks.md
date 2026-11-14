# Tasks

Owner triển khai A / A4 tiếp nối / F04–F05, Phase 2. Giữ tương thích hợp đồng asset/assessment/submission của B và allocation/placement của C; C phụ trách ngưỡng đạt và tiến độ ở C3 sau change này. Theo quyết định chủ dự án, **không cần B/C review, không chờ B/C review để hoàn thành change**. Repo dự kiến `roadmap-service`, `memap-frontend`, `storage-service` nếu cần, `docs` và OpenSpec root. Phụ thuộc A1/A2/A4, B2/C2; đối chiếu change `refresh-content-library-ui` trước khi sửa cùng file. Gate, công thức tiến độ, deadline và AI không thuộc nghiệm thu change này. **Không yêu cầu test giao diện bằng điều khiển màn hình**; vẫn kiểm tra API/logic/build phù hợp. Không sửa dữ liệu thật, không tự archive.

## 1. Ba loại activity có node đích rõ

- [x] 1.1 [A/A4] Audit mọi entry point tạo/gắn Quiz/Assignment/Flashcard tại `ViewRoadmapPage`, editor, Content Library, class panel và API; ghi ma trận hiện trạng → hành vi đích, legacy scope `ROADMAP` và hợp đồng quyền B/C liên quan. Kiểm chứng bằng request/response thực tế.
- [x] 1.2 [A/A4] Siết API tạo/gắn cả ba loại vào Draft: chỉ `NODE` thuộc Draft đã lưu, giữ asset ID/logical activity ID, không ghi Published trước Publish. Test node hợp lệ, node chưa checkpoint, scope `ROADMAP`, quyền editor, retry và reload Draft; cập nhật contract Draft.
- [x] 1.3 [A/A4, C contract] Cho class placement của cả ba loại, gồm Flashcard, chỉ ở node thuộc Published và allocation giáo viên quản lý; tạo asset + placement bền vững/idempotent, bỏ toggle `Quiz.visible` toàn cục. Test lỗi giữa tạo/gắn, retry, node cũ, quyền lớp, hai lớp và quyền đọc Flashcard; cập nhật contract placement.
- [x] 1.4 [A/A4] Giữ đọc record cấp roadmap legacy theo identity thật, gắn nhãn legacy/unplaced và cung cấp thao tác chọn node mới mà không sửa evidence. Kiểm chứng bằng fixture cũ và API đọc/đính kèm; ghi hướng dẫn tương thích.

## 2. Thư viện là danh mục chọn lưu

- [x] 2.1 [A/A4, B contract] Bổ sung metadata `libraryListed` độc lập với `visible` cho ba loại và API đổi trạng thái owner-only; tạo từ thư viện được liệt kê, tạo tại nơi gắn mặc định chưa liệt kê, record cũ thiếu field vẫn hiện. Test create/toggle/legacy/forbidden và attachment/placement/evidence không đổi.
- [x] 2.2 [A/A4, B contract] Cung cấp search/pagination server theo owner, loại và tên cho picker; chỉ trả asset có quyền và đã lưu, không trả đáp án ở list. Test item thứ 101, chưa opt-in, owner khác và filter; ghi query/response contract.
- [x] 2.3 [A/A4] Tạo/gắn thủ công commit trước bước hỏi lưu thư viện; Có đổi catalog flag mà giữ ID, Không/đóng giữ asset tại nơi gắn và có đường thêm sau. Test lỗi/tải lại giữa hai bước, retry và bỏ khỏi thư viện khi asset đang dùng.

## 3. Assignment văn bản và file

- [x] 3.1 [A/A4, B contract] Đối chiếu `TEXT_SUBMISSION`/`FILE_UPLOAD`, file ID và snapshot hiện có; chốt allowlist extension/MIME và giới hạn dung lượng phù hợp DOCX, XLSX, mã nguồn, gói project theo cấu hình server/storage, không thực thi file. Test loại hợp lệ, giả MIME, quá cỡ và upload retry; cập nhật API contract.
- [x] 3.2 [A/A4, B/C contract] Kiểm tra quyền upload/đọc/tải file theo học sinh nộp, giáo viên phụ trách và placement/Published; lưu file ID/metadata trong submission. Test học sinh khác/lớp khác không lấy được file, bài văn bản không đòi file và evidence cũ vẫn đọc được.

## 4. Luồng giáo viên và giao diện

- [x] 4.1 [A/A4] Thêm khu hoạt động Quiz/Assignment/Flashcard trong editor topic node, tách khỏi tài liệu: xem bài đã gắn, tìm chọn từ thư viện, tạo thủ công, chờ node checkpoint và hỏi lưu thư viện sau gắn. Kiểm tra logic/API liên quan bằng test phù hợp; cập nhật hướng dẫn editor. Không yêu cầu test giao diện bằng điều khiển màn hình.
- [x] 4.2 [A/A4, C contract] Sửa class panel chọn allocation và Published node trước khi tìm/gắn hoặc tạo cả ba loại, preview rõ lớp bị tác động. Test API hai lớp, người ngoài, node không còn, retry và Flashcard; cập nhật hướng dẫn lớp. Không yêu cầu test giao diện bằng điều khiển màn hình.
- [x] 4.3 [A/A4] Sửa Content Library thành nơi tạo/xem/tìm và chọn đích sau tạo; ba loại chỉ cho chọn Draft node hoặc class allocation + Published node. Kiểm tra search/permission bằng test API phù hợp; đối chiếu diff với `refresh-content-library-ui`. Không yêu cầu test giao diện bằng điều khiển màn hình.
- [x] 4.4 [A/A4] Chuyển mọi lối tạo activity trong `ViewRoadmapPage` sang chọn node/editor; không báo đã gắn chỉ vì tạo asset có `roadmapId`. Kiểm tra logic không sinh asset mồ côi qua đường cũ và cập nhật user manual; không yêu cầu test giao diện bằng điều khiển màn hình.
- [x] 4.5 [A/A4] Bắt buộc tuân thủ rule giao diện đã soạn và hệ component của dự án; tạo bố cục đẹp mắt, cân đối, phân cấp rõ, dễ đọc và nhất quán toàn project. Ưu tiên hover có chủ đích; bảo đảm responsive, focus-visible, loading/error/disabled và chữ không tràn. Kiểm chứng bằng rà soát code/CSS và build; không yêu cầu walkthrough/test giao diện qua màn hình.

## 5. Hợp đồng C3, tích hợp và bàn giao

- [x] 5.1 [A/A4, bàn giao C3] Ghi hợp đồng C3: Quiz có thể là gate để đi tiếp khi đạt ngưỡng; Assignment không là gate; Quiz chưa hoàn thành hoặc Assignment chưa nộp khiến node/roadmap chưa đầy đủ; Flashcard không tác động tiến độ. Ghi rõ C chịu trách nhiệm ngưỡng đạt/công thức ở C3, chưa triển khai gate/percent trong change này; trạng thái chờ chấm và nhiều Quiz cần làm rõ ở C3. Đối chiếu với D01/D02/D03/D14 và API placement, không tạo toggle chưa hoạt động.
- [x] 5.2 [A/A4] Trên môi trường thử, đối chiếu ba loại từ Draft → Published và riêng lớp A/B, asset chưa/có trong thư viện, quyền file, notification sau commit, submission/attempt snapshot cũ và retry bằng test API/tích hợp phù hợp. Ghi PASS/FAIL/NOT RUN; không dùng DB thật. Không yêu cầu test giao diện bằng điều khiển màn hình.
- [x] 5.3 [A/A4] Cập nhật business requirements, API contract và user manual cho node-only ba loại, catalog opt-in và Assignment văn bản/file; giữ delta nhất quán với main spec trước sync/archive. Kiểm chứng `openspec validate node-quiz-placement-and-library-opt-in --strict` và diff tài liệu.
- [x] 5.4 [A/A4] **Bắt buộc tạo file báo cáo sau khi hoàn thành toàn bộ task**, ghi repo/file, kiểm tra PASS/FAIL/NOT RUN, giới hạn và quyết định OPEN; nêu rõ B/C review và test giao diện bằng điều khiển màn hình được chủ dự án miễn. Chỉ đánh dấu task khi có bằng chứng; archive chỉ khi chủ dự án yêu cầu.

## Workflow follow-up

- Sau khi chủ dự án yêu cầu apply, thực hiện checkbox đúng owner/hợp đồng được giao; proposal này không cho phép triển khai trong lượt cập nhật change.
- Archive chỉ khi chủ dự án yêu cầu và đã đối chiếu thứ tự sync với A4 và `refresh-content-library-ui`.
