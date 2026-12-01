# Báo cáo kiểm tra tích hợp local — add-ai-credit-metering (6.1, 6.2)

Ngày chạy: 2026-11-24. Môi trường: stack Docker local của máy này (không phải môi trường thật).
Kết luận ngắn: luồng trừ credit, hoàn credit, từ chối khi thiếu credit, chặn dùng lại khóa và xử lý payment ngừng
**đã chạy đúng trên service thật ở mức API**. Phần giao diện, đăng nhập thật, luồng sinh lộ trình, chat tới 429 và
đường qua roadmap-service **chưa chạy** (xem mục "Chưa chạy").

## Cách chạy

- Build lại 3 service từ cây làm việc hiện tại: `payment-service`, `roadmap-ai-service`, `roadmap-service`. Ảnh cũ đã được
  tag `:backup-before-credit` để quay lại.
  - `payment-service`: dùng đúng 5 file compose cũ (local, internal-key, stripe, prices) nên Stripe và giá hiện có không đổi.
  - `roadmap-ai-service`: dùng `docker-compose.yml` + file mới `docker-compose.ai-credit.yml` (chỉ thêm
    `INTERNAL_API_KEY`, `PAYMENT_REST_URL`). Cấu hình DB cũ của container này được giữ nguyên.
  - `roadmap-service`: chỉ `docker-compose.yml`, giống cách container hiện có được tạo.
- Gọi trực tiếp `roadmap-ai-service` (`:8085`) bằng JWT **tự tạo** cho người dùng giả `zz-credit-test-*`. Service này tin JWT do
  gateway chuyển tiếp (`TrustedGatewayJwtDecoder` không kiểm chữ ký), và cổng 8085 đang mở ra máy host. Tài khoản demo
  `teacher-test`/`student-test` **không bị đụng tới**.
- Trạng thái đọc thẳng từ Mongo (`payment.tbl_credit_*`, `roadmap_ai.ai_credit_charges`).
- Script: `scratchpad/credit-e2e.mjs` (ngoài repo).
- Giá/hạn mức đang dùng là **giá tạm** (roadmap 10, node 2, tóm tắt 1, knowledge check 3, quiz 3; chat 20/100 mỗi ngày).

## Kết quả

| # | Luồng | Kết quả |
| --- | --- | --- |
| 1 | `GET /ai/credits/costs`, `GET /ai/chat/quota` | PASS. Bảng giá đúng cấu hình; quota học sinh 20, giáo viên 100, đặt lại 00:00 giờ Việt Nam (`17:00Z`) |
| 2 | Sinh knowledge check, tác vụ lỗi sau khi trừ (bài học rỗng → `SOURCE_EMPTY` 400) | PASS. Sổ cái: `BONUS +50` (credit FREE tháng), `USAGE −3`, `REFUND +3`; số dư 50, `lifetime_spent` 0; bản ghi `REFUNDED` |
| 3 | Sinh knowledge check thành công (1 lần gọi nhà cung cấp LLM thật, 1 câu) | PASS. 200, 1 mục; số dư 50 → 47, `lifetime_spent` 3; bản ghi `SETTLED`; không có hoàn credit |
| 4 | Thiếu credit (rút còn 1 credit rồi sinh) | PASS. 402, mã 4020; số dư giữ 1; không có bản ghi nào cho lần bị từ chối; LLM không được gọi |
| 5 | Dùng lại `Idempotency-Key` | PASS **sau khi sửa lỗi** (xem dưới): lần 2 trả 409, mã 4022, chỉ một bản ghi |
| 6 | 6.2: tắt `payment-service`, rồi sinh knowledge check | PASS. 503, mã 4021, `message` "Credit service is temporarily unavailable"; LLM không chạy (nếu chạy sẽ trả 200); bản ghi `REFUND_PENDING` |
| 7 | 6.2: scheduler khi payment còn tắt | PASS. Sau một chu kỳ: `refundAttempts = 1`, `nextRefundAt` lùi ra sau |
| 8 | 6.2: bật lại payment-service | PASS. Bản ghi chuyển `REFUNDED`; payment trả 404 (chưa từng trừ) nên được coi là xong; sổ cái của người dùng đó rỗng |
| 9 | Sinh lộ trình thành công (3 nút, nhà cung cấp LLM thật) | PASS. `POST /ai/ai` trả 202; credit bị trừ **trước** khi job chạy (50 → 40); job `COMPLETED` sau khoảng 30 giây; số dư giữ 40; bản ghi `SETTLED`; không có hoàn |
| 10 | Job sinh lộ trình bị gián đoạn (dừng container ai-service giữa chừng, bật lại) | PASS. Job kẹt `PROCESSING`; sau khoảng 5 phút watchdog đánh dấu `FAILED` (`CALLBACK_TIMEOUT`); credit được hoàn: `USAGE −10` rồi `REFUND +10`, số dư 50, bản ghi `REFUNDED`, `refundAttempts` 0 |
| 11 | Retry job đã FAILED | PASS. 202; trừ một lần chạy mới bằng reference mới (`creditReference` của job đổi, 50 → 40) trước khi chạy lại; job `COMPLETED`, bản ghi mới `SETTLED`, bản ghi cũ vẫn `REFUNDED`; tổng chỉ bị trừ một lần cho lần chạy thành công |

### Lỗi tìm thấy và đã sửa trong lúc chạy

Luồng 5 lần đầu **thất bại**: cùng `Idempotency-Key` được chấp nhận hai lần và `ai_credit_charges` có hai bản ghi cùng
`referenceId`. Nguyên nhân: service này không bật tạo index tự động (`roadmap-ai-db.js` đã ghi chú), nên index unique khai
báo trên entity chưa từng tồn tại; chỉ có `_id_`. Hệ quả nếu để nguyên: gửi lại một yêu cầu đã lỗi và đã hoàn credit sẽ được
payment trả kết quả cũ (idempotent), tức **chạy miễn phí**. Sửa: thêm `AiCreditChargeIndexInitializer` tạo index khi khởi
động và dừng khởi động nếu không tạo được; có test; ghi chú trong `roadmap-ai-db.js`. Kiểm lại sau khi build lại:
index `referenceId_1` (unique) có trên DB và luồng 5 đạt.

## Giao diện (2026-11-27, ảnh trong `evidence-ui/`)

Tài khoản demo `teacher-test` (chủ máy tự đăng nhập trong khung Browser). Tài khoản này là PRO nhưng **số dư 0 và không có grant
credit nào**, nên luồng thiếu credit xảy ra tự nhiên, không phải sửa dữ liệu. Số dư trước và sau toàn bộ phần này: 0 → 0.

| # | Luồng | Kết quả |
| --- | --- | --- |
| 12 | Giá trên modal sinh lộ trình (10), trình soạn node (2), knowledge check (3) | PASS. Ảnh 01, 03, 04 |
| 13 | Sinh lộ trình khi thiếu credit | PASS (402). Thông báo + link mua thêm, chủ đề giữ nguyên; không tạo job. Ảnh 02 |
| 14 | Knowledge check khi thiếu credit, qua gateway → roadmap-service | PASS. `POST /roadmap/api/v1/knowledge-check/drafts` trả 402; thông báo hiện, cấu hình giữ nguyên. Ảnh 05 |
| 15 | Chat: số lượt còn lại và một câu trả lời thật | PASS. 100/100 → 99/100; số dư credit không đổi. Ảnh 06, 07 |
| 16 | Chat hết lượt (429) | PASS với **bộ đếm giả lập**: đặt khóa Redis của tài khoản lên 100 (giữ TTL), hỏi → 429, khóa ô nhập, hiện giờ đặt lại, giữ lịch sử, trả câu hỏi về ô nhập; câu bị từ chối không bị tính (bộ đếm vẫn 100). Sau đó trả bộ đếm về 1. Tài khoản dùng là **giáo viên**, chưa dùng học sinh. Ảnh 08 |
| 17 | payment tắt, sinh lộ trình trên UI | PASS. 503 mã 4021, thông báo tạm thời; bật lại thì bản ghi `REFUNDED`. Ảnh 09 |
| 18 | payment tắt, sinh **nội dung node** (API, JWT tự tạo, roadmap trong DB AI) | PASS. 503 mã 4021; log chỉ có dòng "Generating content node" ghi trước bước trừ, không có "Generated result" nên LLM không chạy; bản ghi `REFUND_PENDING` rồi `REFUNDED` sau khi bật lại |

| 19 | Nút **Generate Draft** khi thiếu credit (sau khi sửa lỗi dưới) | PASS. Đúng một request, 402, thông báo kèm link mua thêm; nội dung bài giữ nguyên. Ảnh 10 |
| 20 | **6.2**: payment tắt, bấm Generate Draft trên giao diện | PASS. 503, thông báo tạm thời; log ai-service không có "Generated result for content node"; bản ghi `REFUND_PENDING` → `REFUNDED` sau khi bật lại; số dư giữ 0; mã băm nội dung bản soạn demo không đổi so với trước khi bấm, không có nội dung giả. Ảnh 11 |

| 21 | **Học sinh** (`student-test`, đăng nhập bởi chủ máy) chat một câu thật | PASS. 20/20 → 19/20; không có tài khoản ví, không có bản ghi trừ credit. Ảnh 12, 13 |
| 22 | Học sinh hết lượt (429), bộ đếm Redis giả lập lên 20 | PASS. 429, khóa ô nhập, giờ đặt lại, giữ lịch sử, trả câu hỏi về ô nhập; câu bị từ chối không bị tính (bộ đếm vẫn 20); sang bài khác vẫn khóa. Trả bộ đếm về 1 thì panel hiện lại 19/20. Số dư credit không đổi. Ảnh 14, 15 |

Ghi nhận (hành vi có sẵn của panel, không sửa): chữ đang gõ trong ô chat được giữ khi chuyển sang bài khác.

| 23 | Sinh nội dung node với credit (grant thử 10 credit thêm vào `teacher-test`, mã `zz-test-ui-grant-20261127`, người dùng đồng ý) | **FAIL** do hai lỗi có sẵn (dưới). Credit: `USAGE −2` rồi `REFUND +2`, số dư giữ 10, bản ghi `REFUNDED`; nội dung bản soạn không đổi |

| 24 | Sinh nội dung node với credit, **sau khi sửa** hai lỗi dưới | PASS trên giao diện. 200 sau khoảng 10 giây, nội dung mới hiện trong trình soạn và được lưu; số dư **10 → 8**; sổ cái thêm `USAGE −2`; bản ghi `SETTLED`. Ảnh 16 |

Sau luồng 24 đã khôi phục: Undo trong trình soạn đưa lại nội dung hiển thị, nhưng bản lưu còn khác (trình soạn chuẩn hóa HTML thêm
`<p>` trong danh sách, và ghi đè `style` của node từ dạng dữ liệu mẫu sang dạng của editor). Đã ghi lại đúng `content` và `style`
của node từ bản sao lưu (mã băm nội dung trở về `8110e80a7d8a07ac`; `updatedAt`/checkpoint của bản soạn vẫn mới hơn). Đã xóa 8 đoạn
chỉ mục chat sinh từ nội dung AI (trước đó node này không có đoạn nào) và grant thử; số dư `teacher-test` về 0, các dòng sổ cái giữ lại.

**Ghi nhận cần A/B xem:** sinh nội dung node nạp chỉ mục RAG **ngay khi sinh**, trước khi giáo viên chấp nhận hay lưu. Undo hoặc bỏ
bản nháp không gỡ các đoạn đó. Hành vi có từ trước change.

### Hai lỗi có sẵn khiến sinh nội dung node không dùng được (đã sửa 2026-11-27, người dùng đồng ý)

1. `NodeScopeHandler` gọi `executeForEntity(..., String.class)`. Mô hình trả về một đối tượng JSON nên parse thành `String` thất bại cả
   3 lần; request lỗi sau khoảng 30 giây. Dòng này có từ trước change.
2. Frontend: `AIService.process` chỉ cho chat 120 giây, các chế độ khác dùng mặc định 15 giây (`api-config.ts`). Trình duyệt hủy
   request (`ERR_ABORTED`) trong khi server vẫn chạy và không báo gì rõ cho người dùng. Nếu server thành công sau 15 giây thì
   người dùng **bị trừ credit mà không nhận được nội dung**.

Cách sửa: thêm `AIChatExecutor.executeForText` (trả văn bản nguyên vẹn, chỉ gỡ rào markdown bao toàn bộ, câu trả lời rỗng thì lỗi để
hoàn credit) và dùng cho sinh nội dung node; `AIService.process` cho `NODE/GENERATE` chờ 120 giây như chat. Test:
`AIChatExecutorTextTest` (4), cập nhật `AiCreditMeteredTasksTest` và `ai.service.test.ts`. Suite ai-service 163 test, chỉ `contextLoads`
lỗi baseline; test frontend liên quan 8 file PASS; build PASS.

Còn lại: nếu một lần sinh vượt 120 giây, trình duyệt vẫn bỏ cuộc trong khi credit đã trừ.

### Lỗi nút Generate Draft (có sẵn trong `ContentEdit.tsx`, đã sửa)

`onClick` của nút là một đoạn giả lập cũ: chờ 2 giây rồi ghi nội dung giả "automatically generated by AI" vào node; lời gọi AI
thật chỉ nằm trên thẻ `div` bên trong. Test viết trước khi sửa đã tái hiện: bấm vào viền nút thì không gọi AI mà lưu nội dung giả;
khi AI từ chối vì thiếu credit, bài của giáo viên vẫn bị nội dung giả ghi đè. Sửa: bỏ đoạn giả lập, gắn `handleGenerateDraft`
vào nút. Test `ContentEdit.draft.test.tsx` (3 ca) PASS; 7 file test của phần này PASS; build PASS; type-check không thêm lỗi.
File thuộc phần editor của A nên cần A review.

### Lỗi giao diện tìm thấy và đã sửa

- Trang AI Generations: thông báo thiếu credit nằm cuối vùng cuộn, bấm xong không thấy gì. Đưa ra ngoài vùng cuộn.
- Panel knowledge check: tương tự (kể cả các lỗi cũ). Thông báo tự cuộn vào giữa vùng nhìn.
- Trình soạn node: giá rơi xuống dưới nút "Import file". Căn về phía "Generate Draft".
- Câu "Nothing was charged" đổi thành "You will not be charged for this attempt" vì khi timeout credit có thể bị trừ tạm rồi mới hoàn.

Sau các sửa: test frontend liên quan PASS (17 file), build PASS, type-check vẫn 47 lỗi baseline.

## Chưa chạy (NOT RUN)

- **Hết lượt chat bằng cách hỏi đủ số câu thật, và đặt hạn mức nhỏ qua cấu hình**: thay bằng đặt bộ đếm Redis lên đúng hạn mức
  (luồng 16, 22); việc đếm từng câu đã kiểm bằng câu hỏi thật.
- **Hoàn khi job FAILED qua đường hàng đợi đầy hoặc lỗi LLM của pipeline**, **retry khi thiếu credit**, **hoàn thất bại ngay sau khi trừ**:
  mới có unit test.
- **Tóm tắt node và quiz cấp lộ trình**: không màn hình nào gọi; mới có unit test.

## Sửa sau review (2026-11-27)

| # | Lỗi | Kiểm chứng trên stack local |
| --- | --- | --- |
| 1 | Không có unique index thật trên sổ cái; **mapper còn không ghi `refund_of_transaction_id`** (18 dòng REFUND cũ trên DB local không có liên kết) | Hai index tồn tại. Hai lần trừ trên cùng grant, hoàn lần đầu hai khóa khác nhau: lần hai 409/7002. Bốn lệnh song song khác khóa: một 200, ba 409. Cùng khóa: bốn 200, một dòng REFUND. Bốn consume song song cùng reference: một dòng USAGE |
| 1b | Request thua cuộc nhận 500 do Mongo WriteConflict | Sau khi thêm retry: không còn 500 |
| 2 | Bản ghi CHARGING/CHARGED treo không bao giờ được hoàn | Bản ghi giả lập cũ 1 giờ được bộ quét hoàn, số dư 48 → 50 |
| 3 | Retry không khóa job; trang tiến trình không hiện giá và nuốt lỗi 402/503 | Bốn retry song song: một 202, ba 409, một lần trừ, job COMPLETED. Giao diện mới có test, **chưa xem trên trình duyệt** |
| 4 | Compose gốc thiếu `PAYMENT_REST_URL`, `INTERNAL_API_KEY` cho ai-service | `config --quiet` PASS; container dựng từ compose + overlay internal-key trừ credit được. File tạm `docker-compose.ai-credit.yml` đã xóa; các mục phía trên nhắc tới file đó là cách chạy cũ |
| 5 | Mọi 404/409 đều bị coi là đã hoàn | Test client; trên stack giao dịch không tồn tại trả 404/7004 |

Test: payment-service 289 (2 lỗi baseline: `CurrentPlanLimitsTest` bind placeholder, `PaymentServiceApplicationTests` thiếu RabbitMQ);
roadmap-ai-service chỉ lỗi `contextLoads` (Postgres local); frontend 36/39 file trong phạm vi chạy PASS, 3 file lỗi baseline
(`CreateRoadmapForm`, `ResourceNode`, `ResourceProperties`); build PASS; type-check 47 lỗi như trước.

Phát hiện có sẵn, chưa sửa: code hết hạn grant có thể ghi hai dòng `EXPIRATION` cùng reference (vì vậy unique index chỉ áp cho
USAGE/REFUND); `grant_key` của grant cũng không có index thật.

Dữ liệu thử thêm: người dùng `zz-fix-*` trong `payment`, bản ghi `ai_credit_charges` và một job `zz-fix-retry-*` trong `roadmap_ai`.
Ảnh để quay lại: `*:backup-before-review-fix`.

## Cần lưu ý khi triển khai

Tài khoản PRO đang ACTIVE nhưng không có grant credit nào (như `teacher-test` trên máy này) sẽ bị 402 ở mọi tác vụ AI. Trước khi
bật `ai.credit.enabled` cần kiểm các tài khoản trả phí có grant, hoặc cấp bù.

## Dữ liệu thử còn lại trong DB local

Người dùng giả (không phải tài khoản thật), tạo qua API bình thường:

- `payment.tbl_credit_accounts`: `zz-credit-test-a1` (số dư 1), `zz-credit-test-b2` (50), `zz-credit-test-c3` (50), `zz-credit-test-e5` (40), `zz-credit-test-f6` (40), cùng các dòng
  sổ cái và grant tương ứng. `zz-credit-test-d4` không có tài khoản.
- `roadmap_ai.ai_credit_charges`: các bản ghi của a1, c3, d4, e5, f6 (b2 đã xóa vì là bản ghi trùng do lỗi trên).
- `roadmap_ai.roadmap_generation_jobs`: 2 job (`job_d918d70b-dbb`, `job_ac53955e-744`) và các `job_steps`; chưa lưu thành roadmap thật nên không có roadmap mới.
- Chi phí nhà cung cấp LLM: 1 lần sinh 1 câu hỏi (luồng 3) và 3 lần chạy pipeline sinh lộ trình 3 nút (luồng 9, một lần bị ngắt giữa chừng ở luồng 10, và lần retry ở luồng 11). Mỗi lần gồm tìm kiếm Tavily, bước cấu trúc, bố cục và mở rộng nội dung từng nút.

Ngoài ra còn bản ghi `zz-credit-test-g7` (luồng 18, không có tài khoản) và một bản ghi `REFUNDED` của `teacher-test` (luồng 17), cùng một câu hỏi/trả lời trong phiên chat của tài khoản đó (luồng 15) và một câu hỏi/trả lời của `student-test` (luồng 21).

Có thể xóa theo tiền tố `zz-credit-test-` khi không cần giữ làm bằng chứng.

## Thay đổi hạ tầng local

- Thêm `docker-compose.ai-credit.yml` (chưa commit, chỉ cho máy local). Cần quyết định có theo dõi file này trong git hay không.
- Ảnh `*:backup-before-credit` của 3 service để quay lại: gắn lại tag cũ rồi `up -d --no-deps` service đó.
- Cổng 8085 của `roadmap-ai-service` tin JWT không kiểm chữ ký và đang mở ra host. Đây là thiết kế sẵn có (dựa vào gateway),
  nhưng nên giữ nó ngoài mạng ngoài máy dev.
