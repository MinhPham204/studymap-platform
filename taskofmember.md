# MeMap — Kế hoạch thực hiện cho 3 người

Cập nhật: 20/10/2026. Trạng thái: **Đề xuất phân công, chưa phải báo cáo đã triển khai**.

Tài liệu này thay bản đề xuất phân công trước đó. Mục tiêu: mỗi người biết bắt đầu ở đâu, làm tiếp việc gì, cần nhận gì từ đồng đội và khi nào được coi là xong.

Nguồn: [Nghiệp vụ F01–F08](../business/MEMAP_FEATURES_BUSINESS_REQUIREMENTS.md), [Phase 0–5](README.md), [quyết định cần chốt](DECISIONS.md), [nghiệm thu](ACCEPTANCE.md).

## 1. Chia người bằng một câu dễ nhớ

| Người | Việc chính | Sản phẩm chịu trách nhiệm |
| --- | --- | --- |
| **A** | Làm nơi giáo viên soạn bài và quản lý tài liệu | Lưu roadmap, xuất bản phiên bản, tài nguyên, video, so sánh/xuất báo cáo, chuyển dữ liệu cũ |
| **B** | Làm câu hỏi, việc học cá nhân và trao đổi | AI tạo câu hỏi, duyệt và làm bài, chấm/kết quả, ghi chú/bookmark, Community |
| **C** | Làm nơi giáo viên quản lý lớp và theo dõi học sinh | Lớp, học sinh, nhóm, giao bài, hạn học, tiến độ, dashboard và cảnh báo |

**Mỗi người làm cả giao diện, backend và kiểm thử cho việc mình nhận.** Khi có việc cần hai người, bảng bên dưới ghi rõ ai làm phần nào.

Community do **B** làm trong đề xuất này. Các file phase gốc đang ghi C phụ trách Community; khi tạo việc theo bản đề xuất này, dùng owner B. Phạm vi nghiệm thu F07 vẫn giữ nguyên.

## 2. Bắt đầu ngay từ đâu?

Trong Phase 0, cả nhóm làm ba việc sau trước khi xây tính năng:

1. **C chuẩn bị cách chạy chung:** ghi cách khởi động frontend/backend và các dịch vụ cần thiết trên môi trường thử. A kiểm tra editor/storage; B kiểm tra AI/quiz. Mỗi người chạy kiểm thử phần mình và ghi lỗi có sẵn.
2. **Mỗi người khảo sát một luồng hiện tại:** A sửa/lưu một roadmap; B tạo/làm một quiz; C kiểm tra đăng nhập, quyền và phần lớp có thể tái sử dụng. Ghi ngắn phần dùng được, phần cần sửa và phần còn thiếu.
3. **Cả nhóm thống nhất dữ liệu giao tiếp:** một bản roadmap được định danh ra sao, một lần giao bài cho lớp được định danh ra sao, kết quả bài làm gắn với ai và lần giao nào. Viết mẫu request/response để cả ba cùng dùng.

Sau đó bắt đầu **A1, B1, C1 song song**. Các checklist bên dưới được làm theo thứ tự từ trên xuống trong từng người.

Ví dụ dùng xuyên suốt để kiểm tra: roadmap “Java cơ bản”, lớp “Java A” và “Java B”, hai giáo viên riêng, một học sinh tham gia cả hai lớp. Dùng dữ liệu thử, không dùng dữ liệu thật làm seed.
## 3. Kế hoạch của người A — Soạn bài và tài liệu

**Thứ tự:** A1 → A2 → A3 → A4 → A5 → A6 → A7.

### A1. Sửa roadmap rồi tải lại vẫn còn nội dung — Phase 1

- [ ] Tạo/chỉnh API đọc và lưu bản nháp của cả roadmap; phát hiện khi lưu từ một bản dữ liệu đã cũ.
- [ ] Nối editor vào API đó; lưu đủ node, đường nối, nội dung, kiểu hiển thị và tham chiếu tài nguyên. Giữ thao tác undo/redo cần thiết.
- [ ] Hiển thị đang lưu, đã lưu hoặc lỗi lưu đúng kết quả thật.
- **Cần trước:** thống nhất dữ liệu Phase 0. Có thể làm độc lập B/C.
- **Xong khi:** thêm hai node, nối chúng, nhập bài học, lưu rồi tải lại vẫn đúng; lưu lỗi không báo thành công; người khác không sửa được bằng cách đổi ID.

### A2. Xuất bản bài học và giữ nguyên bản học sinh đang dùng — Phase 1

- [ ] Làm thao tác xuất bản, đọc bản đã xuất bản và danh sách lịch sử. Bản đã xuất bản giữ nguyên nội dung tại thời điểm công bố.
- [ ] Tách màn soạn nháp với màn học; sửa cache để không lấy nhầm bản.
- [ ] Cung cấp cho B/C dữ liệu đọc theo `roadmapId`, `versionId`, `nodeId`.
- **Cần trước:** A1; chốt cách chọn thời điểm xuất bản D09.
- **Xong khi:** xuất bản V1, sửa bản nháp, học sinh mở V1 vẫn thấy nội dung cũ. Có khả năng hẹn giờ nếu D09 chọn cơ chế đó; không tự coi thao tác bấm publish là đã đáp ứng mọi lựa chọn.

### A3. Đính kèm tài liệu vào bài học — Phase 2

- [ ] Làm thêm/sửa/bỏ PDF, DOCX, ảnh, video, link và tài liệu tham khảo; nhập loại, mục đích, bắt buộc/tham khảo và thứ tự.
- [ ] Làm danh sách tài liệu ở màn học; xem trước nếu hỗ trợ, nếu không thì thông báo và cho tải khi có quyền.
- [ ] Kiểm tra quyền tại API xem/tải/thông tin file; giữ file còn được phiên bản cũ hoặc bài nộp sử dụng.
- **Cần trước:** A2; nhận thông tin quyền lớp/lần giao từ C2 để hoàn tất quyền theo lớp.
- **Xong khi:** học sinh được giao bài xem đúng tài liệu; người ngoài không tải được file riêng; bỏ file ở bản nháp không làm mất file V1.

### A4. So sánh và lấy lại nội dung phiên bản cũ — Phase 2

- [ ] Làm màn chọn hai phiên bản để xem node, đường nối, bài học, tài liệu và câu hỏi đã đổi.
- [ ] Làm khôi phục nội dung cũ vào một bản nháp mới, lưu trữ phiên bản và thông báo có bản cập nhật.
- [ ] Cùng C nối thao tác giữ/chuyển bản đang giao cho lớp; không tự mang kết quả cũ sang bản mới.
- **Cần trước:** A3; B2 cung cấp bản câu hỏi cố định theo phiên bản; C2 và quyết định D08 cho phần chuyển bản.
- **Xong khi:** so V1/V2 thấy thay đổi, khôi phục được nội dung V1 mà lịch sử V2 vẫn còn; lớp đang học V1 không bị đổi ngầm.

### A5. Ghi nhận xem tài liệu và video — Phase 3

- [ ] Lưu riêng việc đã mở và đã hoàn thành tài liệu theo học sinh, lần giao và phiên bản.
- [ ] Làm player cho nguồn video đã chốt; ghi nhận thời lượng theo D04, đồng thời ghi thời gian hoạt động ở bài học theo D11.
- [ ] Cung cấp kiểm tra phía server: học sinh đã xem đủ 2/3 video liên quan hay chưa. B gọi kiểm tra này khi bắt đầu quiz.
- **Cần trước:** A3, C2; chốt D04/D05/D11 cho cách đo và công nhận hoàn thành.
- **Xong khi:** dưới/đúng/trên mốc 2/3 cho kết quả đúng qua cả UI/API; tua/xem lặp/tải lại xử lý theo quy tắc đã chốt; học cùng bài ở hai lớp không trộn trạng thái.

### A6. So sánh kết quả và tải báo cáo — Phase 4

- [ ] Làm API và giao diện so sánh hai lớp hoặc hai phiên bản; ghi rõ phạm vi, thời gian và tập học sinh.
- [ ] Làm tải CSV hoặc Excel với bộ lọc và quyền giống màn hình.
- [ ] Nhận số liệu điểm từ B4, tiến độ từ C4; nội dung đã đổi giữa hai phiên bản phải được thể hiện rõ khi so sánh.
- **Cần trước:** B4, C4 và quy tắc tổng hợp đã chốt.
- **Xong khi:** số trên màn hình và file xuất khớp cùng dữ liệu thử; giáo viên không xuất được báo cáo lớp ngoài quyền.

### A7. Chuyển dữ liệu cũ và hoàn tất bỏ realtime — Phase 5

- [ ] Viết và chạy thử chuyển roadmap/file cũ sang cấu trúc mới trên bản sao; giữ ID, quyền và liên kết. Dữ liệu thiếu lịch sử phải được ghi rõ, không suy đoán.
- [ ] Kiểm tra cập nhật realtime còn chờ lưu, chặn writer cũ ghi ngược và thử editor khi dừng Hocuspocus. Giữ Redis nếu chức năng khác vẫn cần.
- [ ] Đối chiếu nội dung/file/kết quả trước-sau; thử khôi phục bản sao lưu và cách giữ dữ liệu mới nếu cần quay lại.
- **Cần trước:** A1–A6 và các luồng B/C đã tích hợp; D08/D15 được chốt.
- **Xong khi:** dữ liệu thử chuyển đúng, chạy lại an toàn, editor lưu/tải lại được khi realtime dừng; có báo cáo đối chiếu và thử restore. Chuyển môi trường thật theo lịch/phê duyệt cụ thể trong Phase 5 gốc.

## 4. Kế hoạch của người B — Câu hỏi, học cá nhân và Community

**Thứ tự:** B1 → B2 → B3 → B4 → B5 → B6. B5 có thể bắt đầu sớm hơn khi đủ dữ liệu/quyền và còn thời gian.

### B1. Giáo viên tạo và sửa câu hỏi từ một bài học — Phase 1

- [ ] Thêm nút tạo câu hỏi ở node; chọn loại và độ khó, lấy nội dung bài học làm nguồn.
- [ ] AI trả về trắc nghiệm, đúng/sai, trả lời ngắn hoặc flashcard, kèm đáp án, giải thích và nguồn.
- [ ] Làm màn xem/sửa/xóa kết quả AI; báo rõ nguồn rỗng, nguồn thay đổi và lỗi AI. Nội dung mới tạo chỉ giáo viên có quyền xem được.
- **Cần trước:** thống nhất dữ liệu Phase 0; chốt D02 trước khi hoàn tất cấu trúc lưu câu hỏi. Dùng nội dung mẫu đúng hợp đồng khi A1 chưa xong; sau đó nối dữ liệu thật A1/A2.
- **Xong khi:** giáo viên tạo/sửa được cả bốn loại từ nội dung node; học sinh không thấy bản chưa duyệt; lỗi AI không được lưu như kết quả hợp lệ.

### B2. Duyệt, xuất bản, làm và chấm bài — Phase 2

- [ ] Hoàn thiện luồng Review → Edit → Approve → Publish; lưu người/thời điểm và cờ bắt buộc theo D02.
- [ ] Giữ bản câu hỏi/đáp án cố định trong phiên bản; dùng lại màn quiz/flashcard/assignment hiện hữu để học sinh làm, nộp và xem kết quả.
- [ ] Chấm Short Answer theo D03; nếu chấm tay thì có màn chấm và trạng thái chờ chấm. Kiểm tra quyền start/submit/result, tránh lộ đáp án.
- [ ] Lưu từng kết quả gắn với học sinh, phiên bản và lần giao từ C2; cung cấp điểm/trạng thái cho C3.
- **Cần trước:** B1, dữ liệu phiên bản A2 và lần giao C2; chốt D02/D03. B và C thống nhất mẫu dữ liệu trước để phát triển song song.
- **Xong khi:** cùng học sinh làm cùng bài ở hai lớp có hai kết quả riêng; sửa đề mới không đổi đề/kết quả cũ; chờ chấm không bị coi là điểm 0 hoặc đã đạt.

### B3. Làm trang My Learning và nối điều kiện video — Phase 3

- [ ] Làm bookmark node/tài liệu, đánh dấu cần ôn và ghi chú riêng; highlight/lưu đoạn trích trong phạm vi D06 đã chốt.
- [ ] Làm danh sách đã lưu, tìm kiếm, lọc chưa học/đang học/cần ôn/hoàn thành; sửa/xóa ghi chú và bỏ bookmark.
- [ ] Bảo vệ dữ liệu riêng tại API; nguồn bị xóa/đổi quyền phải hiện rõ. Giữ ghi chú roadmap cũ đúng cấp, không đoán chuyển sang node khác.
- [ ] Gọi kiểm tra 2/3 video của A5 tại mọi đường bắt đầu quiz, kể cả gọi API trực tiếp. Nối kết quả bài làm với C3.
- **Cần trước:** B2; A5 cho phần video, C3 cho bộ lọc tiến độ; chốt D06 trước khi hoàn tất highlight.
- **Xong khi:** giáo viên/chủ roadmap không đọc được ghi chú riêng của học sinh; cần ôn không xóa hoàn thành; quiz video không vượt điều kiện qua API.

### B4. Cung cấp số liệu điểm và câu hỏi sai nhiều — Phase 4
- [ ] Tổng hợp điểm quiz/assignment và trạng thái bài làm theo lớp/phiên bản/thời gian; dùng cách chọn lượt làm đã chốt trong D10.
- [ ] Tính tỷ lệ trả lời sai theo từng câu hỏi và phiên bản câu hỏi; ghi rõ số lượt được tính.
- [ ] Làm API và phần giao diện điểm/câu hỏi, bàn giao cho C ghép dashboard và A dùng báo cáo.
- **Cần trước:** B2/B3; D10 và dữ liệu phạm vi lớp từ C.
- **Xong khi:** số liệu khớp bộ bài làm thử có kết quả tính trước; không trộn câu hỏi đã thay đổi hoặc coi bài chưa chấm là điểm 0.

### B5. Làm Community theo chủ đề — Phase 4

- [ ] Làm danh sách/chi tiết chủ đề, chia sẻ roadmap public và tạo bài viết/câu hỏi độc lập, không bắt buộc chọn roadmap.
- [ ] Làm trả lời/bình luận cho cả giáo viên và học sinh; áp dụng quyền tác giả/quản lý/khách theo D13.
- [ ] Chỉ cho gắn nguồn public hợp lệ; nguồn chuyển private phải được xử lý cả ở preview. Không đưa lớp, điểm, bài nộp hoặc ghi chú riêng ra công khai.
- **Cần trước:** A2 và quyền nguồn public; D13 được chốt. Nhờ C review quyền và A review nguồn tài liệu.
- **Xong khi:** học sinh đăng câu hỏi trong “Trở thành Backend Engineer” mà không cần roadmap; giáo viên/học sinh trả lời được; nguồn private không lộ qua bài viết.

### B6. Kiểm tra toàn bộ luồng học và Community — Phase 5

- [ ] Chạy teacher tạo câu hỏi → duyệt/xuất bản → giao → student học/làm/nộp → chấm → lên tiến độ.
- [ ] Kiểm tra đủ loại câu hỏi, bắt buộc/tùy chọn, video, autosave/timeout, file nộp, flashcard, note/highlight và Community.
- **Cần trước:** B1–B5 và các phần A/C đã ghép.
- **Xong khi:** lưu bằng chứng pass/fail/not-run; lỗi mới được sửa và kiểm tra lại. C nhận kết quả để tổng hợp nghiệm thu.

## 5. Kế hoạch của người C — Lớp, giao học và tiến độ

**Thứ tự:** C1 → C2 → C3 → C4 → C5 → C6.

### C1. Giáo viên tạo lớp, học sinh tham gia — Phase 1

- [ ] Làm màn danh sách lớp, tạo/sửa lớp và danh sách học sinh.
- [ ] Làm lời mời, link và mã tham gia theo D07; phân biệt chưa tham gia/đã tham gia, quản lý việc rời hoặc gỡ thành viên.
- [ ] Kiểm tra quyền quản lý theo từng lớp ở backend; teacher khác không được quản lý chỉ nhờ có role giáo viên.
- **Cần trước:** định danh người dùng và thống nhất dữ liệu Phase 0; D07 cho cách tham gia. Phần chưa xong ở Phase 1 tiếp tục hoàn tất trong Phase 2.
- **Xong khi:** giáo viên tạo lớp, học sinh tham gia, danh sách hiện đúng; người ngoài không đọc/sửa lớp riêng bằng cách đổi ID.

### C2. Giao nội dung, chia nhóm và đặt hạn học — Phase 2

- [ ] Cho lớp nhận một hoặc nhiều roadmap đã xuất bản; chọn phiên bản, ngày bắt đầu, hạn và yêu cầu hoàn thành. Giao quiz/flashcard/assignment cho lớp và nhóm khi phù hợp.
- [ ] Làm tạo nhóm/thêm-bớt thành viên; đặt/đổi/bỏ hạn từng node, thống nhất với hạn làm/nộp bài.
- [ ] Làm thông báo lớp/nhóm và thao tác giữ/chuyển phiên bản cùng A theo D08. Hoàn tất các hình thức tham gia còn lại của C1.
- [ ] Cung cấp `classId`, `allocationId` (mã một lần giao nội dung), `versionId` và quyền người học cho A/B.
- **Cần trước:** C1, A2; B2 nối nội dung kiểm tra đã duyệt; D08/D14 cho phiên bản và deadline.
- **Xong khi:** Java A và Java B dùng cùng roadmap nhưng có danh sách/lịch/kết quả riêng; nhóm nhận đúng thông báo; đổi hạn hoặc bản giao không tác động ngầm lớp khác.

### C3. Tính hoàn thành từng bài và tiến độ — Phase 3

- [ ] Nhận trạng thái tài liệu/video từ A5 và kết quả bài làm từ B2/B3; tính hoàn thành theo D01/D02.
- [ ] Chỉ tính node học tập; xử lý rõ roadmap chưa có bài học. Chặn cả API “Done/mark all done” cũ nếu có thể vượt yêu cầu học.
- [ ] Làm màn tiến độ cá nhân và lớp, chỉ rõ việc còn thiếu; phân biệt đang làm, chờ chấm, hoàn thành, quá hạn và hoàn thành muộn.
- [ ] Thống nhất cách ghi hoạt động gần nhất và thời gian học theo D11 để A/B gửi dữ liệu đúng.
- **Cần trước:** C2, A5, B2; D01/D02/D11 và D14 cho diễn giải hạn. Có thể viết phần tính từ dữ liệu mẫu trước, nhưng phải ghép thật để nghiệm thu.
- **Xong khi:** tài liệu/bài tập tùy chọn không chặn hoàn thành; chờ chấm không tự đạt; node trang trí không tăng mẫu số; tiến độ hai lớp không trộn.

### C4. Làm dashboard cho giáo viên và học sinh — Phase 4

- [ ] Ghép tiến độ từng học sinh, trung bình lớp, thời gian theo node/chủ đề và điểm bài làm. Nối phần điểm/câu hỏi của B4 và màn so sánh/export của A6.
- [ ] Hiện node bỏ dở và học sinh không hoạt động theo D11; thể hiện phạm vi lớp/phiên bản/thời gian và tập học sinh được tính.
- [ ] Kiểm tra quyền: học sinh xem của mình, giáo viên xem đúng lớp được quản lý.
- **Cần trước:** C3, B4 và cách tính D10/D11. C4 cung cấp dữ liệu tiến độ để A hoàn tất A6; việc tích hợp hai màn có thể chạy song song sau khi thống nhất dữ liệu.
- **Xong khi:** dashboard khớp dữ liệu mẫu và giải thích được số liệu; người ngoài không xem kết quả qua API.

### C5. Gửi cảnh báo chậm tiến độ — Phase 4

- [ ] Xác định việc thiếu/trễ từ tiến độ và deadline, không tự chọn số ngày hoặc ngưỡng cảnh báo.
- [ ] Dùng notification hiện có, gửi đúng người/kênh/thời điểm theo D12; tránh gửi lặp cùng sự kiện và có đường mở bài liên quan.
- **Cần trước:** C3/C4; D11/D12/D14 được chốt.
- **Xong khi:** học sinh nhận thông báo nêu rõ bài còn thiếu hoặc mốc bị trễ, mở được đúng bài; đổi hạn được phản ánh đúng.

### C6. Kiểm tra lớp/báo cáo và tổng hợp bàn giao — Phase 5

- [ ] Kiểm tra hai lớp dùng cùng roadmap, một học sinh ở cả hai lớp, nhóm, tham gia/gỡ thành viên, đổi hạn và chuyển phiên bản.
- [ ] Cùng A/B đối chiếu dashboard, so sánh, export và notification; review quyền Community của B.
- [ ] Tổng hợp kết quả kiểm thử A/B/C theo ACCEPTANCE.md và hướng dẫn chạy/demo. Mỗi người viết hướng dẫn phần mình; C ghép lại.
- **Cần trước:** C1–C5 và bằng chứng kiểm thử của A/B.
- **Xong khi:** mọi F01–F08 có kết quả và bằng chứng rõ; lỗi hoặc quyết định còn mở được ghi nhận, không đánh dấu đạt khi chưa đủ điều kiện.

## 6. Khi nào ghép việc của ba người?

| Mốc | A bàn giao | B bàn giao | C bàn giao | Demo chung |
| --- | --- | --- | --- | --- |
| **Cuối Phase 0** | Mẫu dữ liệu roadmap/phiên bản/tài liệu | Mẫu câu hỏi/kết quả bài làm | Mẫu lớp/lần giao/quyền | Cùng hiểu một học sinh học cùng bài ở hai lớp được lưu thế nào |
| **Cuối Phase 1** | Lưu nháp và đọc bản xuất bản | Sinh/sửa câu hỏi AI | Tạo/tham gia lớp | Giáo viên chuẩn bị được nội dung và lớp |
| **Cuối Phase 2** | Tài liệu và phiên bản dùng được | Câu hỏi đã duyệt, làm/nộp/chấm đúng lần giao | Giao bài/nhóm/hạn | Học sinh mở đúng bài được giao và làm bài |
| **Cuối Phase 3** | Trạng thái tài liệu/video/thời gian học | My Learning, kết quả và kiểm tra video khi bắt đầu quiz | Hoàn thành node và tiến độ | Học sinh học, làm bài, lưu ghi chú; tiến độ thay đổi đúng |
| **Cuối Phase 4** | So sánh và xuất báo cáo | Chỉ số điểm/câu hỏi và Community | Dashboard và cảnh báo | Giáo viên đọc báo cáo; học sinh nhận cảnh báo và trao đổi |
| **Cuối Phase 5** | Chuyển dữ liệu, bỏ realtime và restore đã thử | Bằng chứng học tập/Community | Bằng chứng lớp/report và bộ bàn giao | Nghiệm thu F01–F08 trên môi trường thử |
**Điểm cần tránh hiểu nhầm:** B2 cần dữ liệu lần giao của C2, còn C2 cần bài đã duyệt của B2. Hai người thống nhất mẫu dữ liệu trước rồi làm song song; không chờ toàn bộ task của nhau mới bắt đầu. Quy tắc tương tự áp dụng C4/A6.

## 7. Những câu hỏi phải chốt trước khi làm phần liên quan

Các quyết định vẫn OPEN cho tới khi được xác nhận trong DECISIONS.md. Mỗi người chuẩn bị phương án cho phần mình, cả nhóm chốt với chủ dự án.

| Trước đầu việc | Cần chốt | Người chuẩn bị |
| --- | --- | --- |
| A2 | Publish bằng thao tác chủ động hay hẹn giờ? D09 | A |
| B1/B2 | Chốt bắt buộc theo câu hay bài trước khi hoàn tất cấu trúc câu hỏi B1 (D02); chốt Short Answer trước khi chấm bài B2 (D03) | B |
| C1/C2 | Cách tham gia lớp; giữ/chuyển phiên bản; deadline thuộc đâu, quá hạn làm gì? D07/D08/D14 | C, phối hợp A/B |
| A5/C3 | Khi nào hoàn thành tài liệu/node? Đo video và hoạt động ra sao? D01/D04/D05/D11 | A/C, B review kết quả bài làm |
| B3 | Highlight trên nội dung/định dạng nào? D06 | B |
| B4/C4 | Nhiều lần làm lấy điểm nào, trung bình lớp tính ai? D10 | B/C |
| B5 | Ai quản lý chủ đề, khách đọc gì, có duyệt bài không? D13 | B, C review quyền |
| C5 | Cảnh báo cho ai, lúc nào, kênh nào? D12 | C |
| A7 | Dữ liệu roadmap cũ chuyển sang bản nháp/xuất bản/lưu trữ thế nào? D15 | A |

Việc không phụ thuộc câu trả lời vẫn tiếp tục. Không tự chọn ngưỡng đậu, tự coi mở file là hoàn thành hoặc mặc định khóa sau deadline.

## 8. Cách chia issue và kiểm tra hoàn thành

1. Gán tên thật cho A/B/C. Mỗi người mở issue đầu tiên là A1, B1 hoặc C1 sau Phase 0; giữ các việc tiếp theo trong danh sách của mình.
2. Mỗi mục checkbox là một phần việc có thể đưa vào PR. Ví dụ A1 có thể tách thành PR lưu nháp ở backend, PR nối editor và PR xử lý lỗi lưu/kiểm tra tích hợp; tất cả vẫn do A chịu trách nhiệm.
3. Thứ tự làm một việc: xem phần đang có → sửa dữ liệu/API → nối màn hình → kiểm tra luồng chính và quyền → nhờ review → demo.
4. Review chính: C review A, A review B, B review C. Phần đổi dữ liệu dùng chung cần thêm người sử dụng dữ liệu review. A/B/C tự sửa lỗi thuộc phần mình.
5. Chỉ đánh dấu xong khi API/UI đã ghép, lưu và tải lại đúng, quyền đúng, có kết quả kiểm thử thực tế và quyết định liên quan đã chốt. Dùng ACCEPTANCE.md để không bỏ sót yêu cầu.
Lịch tham khảo giữ theo plan nền: Phase 0 tuần 1; Phase 1 tuần 2–3; Phase 2 tuần 4–5; Phase 3 tuần 6–7; Phase 4 tuần 8–9; Phase 5 tuần 10, dự phòng tuần 11–12. Đây là ước lượng cho ba người toàn thời gian, cần cập nhật sau khảo sát Phase 0. Cuối Phase 2 kiểm tra riêng tải Community của B; nếu thiếu thời gian thì điều chỉnh lịch hoặc chuyển một việc trọn gói có owner rõ.

Mã A1–A7/B1–B6/C1–C6 chỉ dùng trong bản phân công này. Khi cần chi tiết kỹ thuật và đối chiếu mã P0–P5, mở file phase tương ứng trong README.md; tiêu chí F01–F08 và dữ liệu cũ vẫn giữ theo ACCEPTANCE.md. Các phần tùy chọn ở mục 12 của tài liệu nghiệp vụ không được tự đưa vào việc bắt buộc.