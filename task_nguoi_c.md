# Kế hoạch công việc của Người C — Quản lý lớp, Giao học và Tiến độ (MeMap)

> **Cập nhật:** Trích xuất và hệ thống hóa từ `taskofmember.md` (Phiên bản: 20/10/2026).  
> **Trách nhiệm:** Làm toàn diện **Frontend, Backend và Kiểm thử (Testing)** cho các phân hệ được giao.

---

## 0. Tổng hợp Context & Task đã hoàn thành

### Kết quả rà soát ngày 22/10/2026

**Tổng hợp các task triển khai đã hoàn thành (đối chiếu OpenSpec và tài liệu kiểm thử):**

- [x] **C1 — Backend quản lý lớp:** Hoàn thành task triển khai API, lưu/tải dữ liệu và kiểm thử phân quyền; xem `ACCEPTANCE_C1.md`.
- [x] **C1 — Frontend quản lý lớp:** Hoàn thành task ghép UI/API danh sách, tạo/sửa lớp, roster và tham gia/rời lớp; xem `ACCEPTANCE_C1.md`.
- [x] **C1 — Tài liệu và bằng chứng kiểm thử:** Hoàn thành task ghi nhận kết quả test, hướng dẫn chạy và kịch bản nghiệm thu; xem `ACCEPTANCE_C1.md`.
- [x] **C2 — Task 1.1, API nhóm:** Hoàn thành tạo/sửa/xóa nhóm, quản lý thành viên và kiểm thử tích hợp; xem `ACCEPTANCE_C2.md`.
- [x] **C2 — Task 1.2, UI nhóm:** Hoàn thành ghép quản lý nhóm vào chi tiết lớp và kiểm thử UI; xem `ACCEPTANCE_C2.md`.
- [x] **C3 — Chặn tự khai hoàn thành:** Change `disable-legacy-bulk-completion` hoàn thành 3/3 task triển khai API guard, UI và bằng chứng kiểm thử; xem `ACCEPTANCE_C3_GUARD.md`. Chưa hoàn thành toàn bộ C3.
- [x] **Nghiệm thu trình duyệt C1:** Đã PASS các luồng tạo/sửa/reload, mã/link tham gia, vào/ra/gỡ thành viên, phân quyền và mobile qua Chrome/Keycloak/gateway thật; xem `ACCEPTANCE.md`, report `20261022091006833`.
- [ ] **Review C1:** Nhận review Người B trước khi đóng C1 tổng thể.
- [ ] **Hoàn tất C2:** Còn 9/11 task OpenSpec, gồm allocation, phiên bản, deadline và tích hợp; nghiệm thu trình duyệt và review vẫn mở.

Các checkbox tổng hợp trên nhắc lại các đầu việc triển khai đã đánh dấu ở phần chi tiết, không phải task mới hoặc xác nhận nghiệm thu toàn bộ C1/C2/C3. Lần cập nhật này chỉ đối chiếu trạng thái và bằng chứng đã có, không chạy lại test.

- Giữ nguyên 6 checkbox `[x]` của Phase 0 (3 mục tổng hợp và 3 mục chi tiết, tương ứng 3 đầu việc). Đây là trạng thái được ghi nhận từ trước; lần rà soát này đối chiếu mã nguồn và tài liệu, chưa chạy kiểm thử tích hợp hoặc xác nhận lại các thỏa thuận A/B/C.
- Có bằng chứng chuẩn bị môi trường tại `docker-compose.auth.yml`, thư mục `keycloak/`, `scripts/seed-learning-demo.ps1` và hướng dẫn `docs/LOCAL_LEARNING_DEMO.md`.
- Giữ nguyên 19 checkbox nghiệm thu `[ ]` thuộc C1–C6 vì chưa đủ bằng chứng hoàn thành theo Definition of Done ở mục 6. Riêng C1 đã hoàn thành 3 đầu việc triển khai, được đánh dấu riêng bên dưới; nghiệm thu trình duyệt đã PASS theo report 20261022091006833, review Người B còn mở.

| Phạm vi | Bằng chứng hiện có và phần còn thiếu |
| :--- | :--- |
| C1 | Đã triển khai module `roadmap-service/src/main/java/com/techmap/classes/` và UI `memap-frontend/src/pages/classes/`, có `classId`, tạo/sửa lớp, roster, mã/link tham gia, rời/gỡ thành viên và phân quyền. Kết quả kiểm thử được ghi trong `ACCEPTANCE_C1.md`; đã nghiệm thu trình duyệt theo ACCEPTANCE.md; còn review Người B. |
| C2 | Đã triển khai API/UI nhóm (task 1.1–1.2) và phần thông báo lớp/nhóm của task 4.1–4.2. Đã PASS Redis/MongoDB/PubSub/HTTP SSE thật, thêm test chuông và sửa lỗi SSE bị hộp thư cũ ghi đè/hiển thị sai sau đổi tài khoản; xem `ACCEPTANCE_C2.md`. Task 4.1–4.2 vẫn mở vì còn phiên bản/deadline, allocation navigation và review Người B; chuỗi class API/publisher/gateway/Keycloak/browser hiện có đã PASS theo ACCEPTANCE.md, đầu vào A2/B2 chưa có. |
| C3 | Đã chặn API bulk DONE (410/code 1036) và tự khai DONE từng node (403/code 1037), đồng thời khóa UI tự đánh dấu hoàn thành, trong change `disable-legacy-bulk-completion`. Bằng chứng: `ACCEPTANCE_C3_GUARD.md`. Tiến độ vẫn chưa tách theo lớp/lần giao; thuật toán, đếm node học tập, roadmap rỗng và tích hợp A/B còn mở. |
| C4 | `memap-frontend/src/pages/Dashboard.tsx` có danh sách roadmap sở hữu/được chia sẻ; chưa đủ bằng chứng dashboard tiến độ lớp, thời gian học, điểm và kiểm thử phân quyền theo yêu cầu C4. |
| C5 | Có dịch vụ `notification-serice/`, nhưng chưa tìm thấy bằng chứng luồng quét tiến độ/deadline theo lớp và chống gửi lặp đáp ứng C5. |
| C6 | Có hướng dẫn demo learning cục bộ; đã có `ACCEPTANCE.md`, runner và 13 check browser PASS của C; còn bằng chứng/review A/B để xác nhận bàn giao chung. |

**OpenSpec:** `openspec.cmd list --json` ghi nhận change `implement-c1-class-management` hoàn thành 3/3 task triển khai và `implement-c2-class-allocation` hoàn thành 2/11 task. Lần rà soát trước ghi nhận cả 4 artifact C1 đều `done` qua `openspec status --change implement-c1-class-management --json`. Trạng thái này không thay thế nghiệm thu C1/C2 tổng thể. Kết quả kiểm thử dưới đây dẫn từ `ACCEPTANCE_C1.md` và `ACCEPTANCE_C2.md`, không phải một lần chạy lại test trong lần cập nhật checklist này.

**OpenSpec bổ sung C3:** `openspec.cmd list --json` xác nhận `disable-legacy-bulk-completion` hoàn thành 3/3 task. Bằng chứng kiểm thử dẫn từ `ACCEPTANCE_C3_GUARD.md`; nghiệm thu browser guard đã PASS, review vẫn mở, chưa archive change.

### 📌 Trạng thái hiện tại & Context
- **Nhánh / Commit gần nhất:** `vutran` (`8414047` — feat: add keycloak docker-compose, realm configuration, ai-service env fixes, and learning seed script).
- **Phân hệ phụ trách:** Quản lý Lớp học (Classes), Học sinh (Students), Nhóm học tập (Groups), Giao nội dung/deadline (Allocation), Thuật toán tiến độ (Progress), Dashboard và Cảnh báo (Alerts). (Lưu ý: Community thuộc Người B).

### ✅ Các Task đã hoàn thành (Phase 0)
- [x] **Chuẩn bị cách chạy chung & Môi trường:** Đã cấu hình Keycloak Docker Compose, realm configuration, biến môi trường ai-service, script seed dữ liệu learning.
- [x] **Khảo sát luồng hiện tại:** Đã kiểm tra cơ chế đăng nhập (Auth), phân quyền (RBAC/Permissions) và các dịch vụ nền tảng.
- [x] **Thống nhất cấu trúc dữ liệu giao tiếp chung:** Đã chốt các định danh cốt lõi (`classId`, `allocationId`, `versionId`) và quy chuẩn kết nối giữa Người A, B, C.

---

## 1. Vai trò cốt lõi & Sản phẩm chịu trách nhiệm
* **Mục tiêu:** Xây dựng nơi giáo viên quản lý lớp học và theo dõi toàn diện tiến độ của học sinh.
* **Sản phẩm chịu trách nhiệm:**
  * Quản lý Lớp học (Classes), Học sinh (Students), Nhóm học tập (Groups).
  * Giao nội dung học / bài tập (Allocation), Đặt thời hạn (Deadlines).
  * Thuật toán tính toán tiến độ & trạng thái hoàn thành (Progress & Completion).
  * Dashboard thống kê cho Giáo viên & Học sinh.
  * Hệ thống Cảnh báo chậm tiến độ (Alerts / Notifications).
* **Lưu ý quan trọng về phạm vi:**
  * Phân hệ **Community** đã được chuyển giao cho **Người B** phụ trách (không thuộc trách nhiệm của C).

---

## 2. Giai đoạn chuẩn bị (Phase 0) — Đã hoàn thành
Trước khi triển khai tính năng, Người C đã hoàn thành 3 đầu việc phối hợp:

- [x] **1. Chuẩn bị cách chạy chung:**
   * Viết tài liệu/script hướng dẫn cách khởi động Frontend, Backend và các dịch vụ phụ trợ (database, keycloak, v.v.) trên môi trường thử nghiệm.
- [x] **2. Khảo sát luồng hiện tại:**
   * Kiểm tra đăng nhập (Auth), cơ chế phân quyền (RBAC/Permissions).
   * Khảo sát các chức năng quản lý lớp hiện có: ghi chú ngắn phần tái sử dụng được, phần cần sửa đổi và phần còn thiếu.
- [x] **3. Thống nhất cấu trúc dữ liệu giao tiếp chung:**
   * Cùng A và B chốt mẫu Request/Response dùng chung:
     * Định danh lớp học (`classId`), lần giao nội dung (`allocationId`), phiên bản roadmap (`versionId`).
     * Quy chuẩn gắn kết quả bài làm với học sinh và lần giao cụ thể.

---

## 3. Checklist công việc chi tiết theo từng Phase (C1 ➔ C6)

### 🔹 C1. Giáo viên tạo lớp, học sinh tham gia — Phase 1
> **Triển khai 22/10/2026:** Đã thêm API/UI và kiểm thử tự động cho C1 trong change `implement-c1-class-management`. D07: mã tham gia + link mời, học sinh xác nhận trước khi vào lớp (chủ dự án đã đồng ý). Bằng chứng và các bước nghiệm thu còn lại: [ACCEPTANCE_C1.md](ACCEPTANCE_C1.md). Trình duyệt đã PASS theo ACCEPTANCE.md; giữ checkbox tổng thể mở đến khi có review chéo.

**Các đầu việc triển khai đã làm (3/3 task OpenSpec):**

- [x] **API C1:** Tạo/danh sách/chi tiết/sửa lớp, lưu MongoDB, tham gia/rời/gỡ thành viên, xem trước lời mời, phân quyền chủ lớp và bảo vệ mã mời. Tài liệu nghiệm thu ghi nhận 9 test controller, 8 test service tích hợp và 1 test API tích hợp đều PASS.
- [x] **UI C1:** Ghép API cho danh sách/tạo/sửa lớp, roster, mã/link và xác nhận tham gia, rời lớp/gỡ thành viên, navigation desktop/mobile. Tài liệu nghiệm thu ghi nhận 12 test UI, build và ESLint phần C1 PASS; kiểm tra TypeScript theo baseline không phát sinh lỗi mới, toàn ứng dụng còn 82 lỗi ngoài C1.
- [x] **Bằng chứng triển khai:** Có hướng dẫn chạy lại test, kịch bản hai giáo viên/hai học sinh, kết quả thực tế và các bước nghiệm thu chưa chạy trong [ACCEPTANCE_C1.md](ACCEPTANCE_C1.md); OpenSpec validate strict được ghi nhận PASS.

**Checklist nghiệm thu tổng thể (trình duyệt đã PASS; còn review Người B):**

- [ ] Xây dựng màn hình danh sách lớp, tạo mới / chỉnh sửa lớp học và danh sách học sinh trong lớp.
- [ ] Xây dựng cơ chế tham gia lớp: lời mời, đường link hoặc mã tham gia (join code) theo quyết định `D07`. Phân biệt trạng thái: chưa tham gia / đã tham gia; cho phép học sinh rời lớp hoặc giáo viên gỡ thành viên.
- [ ] Kiểm soát phân quyền quản lý lớp ở Backend: giáo viên chỉ có quyền quản trị các lớp mình sở hữu, không được xem/sửa lớp của giáo viên khác qua đổi ID.
- **Cần trước:** Định danh người dùng và thống nhất dữ liệu Phase 0; chốt quyết định `D07`.
- **Nghiệm thu (Xong khi):** Giáo viên tạo lớp, học sinh tham gia thành công, danh sách hiển thị đúng; người ngoài không thể đọc hoặc chỉnh sửa lớp riêng tư bằng cách thay đổi ID.

---

### 🔹 C2. Giao nội dung, chia nhóm và đặt hạn học — Phase 2
> **Triển khai độc lập 22/10/2026:** Change `implement-c2-class-allocation` hoàn thành **2/11 task** (1.1–1.2): API/UI tạo/sửa/xóa nhóm và chọn thành viên từ roster C1. Chủ dự án đã chốt **D08**: giữ phiên bản đang giao, giáo viên chủ động chuyển sang bản xuất bản mới; **D14**: deadline cấp lớp/nhóm, cho phép nộp muộn và ghi nhận muộn. Các phần allocation/phiên bản/bài làm còn chờ A2/B2. Bằng chứng: [ACCEPTANCE_C2.md](ACCEPTANCE_C2.md). Giữ các checkbox nghiệm thu tổng thể mở vì deadline/tích hợp, browser thật và review còn thiếu.

**Các đầu việc độc lập đã triển khai:**

**Tiến độ bổ sung task 4.1–4.2 (chưa đóng task):** Có API/UI đăng/đọc thông báo lớp/nhóm, quyền theo enrollment, lưu trước khi gửi và retry. Ngoài bằng chứng API trước đó, đã chạy PASS **2 test Redis/MongoDB/PubSub/HTTP SSE thật + 1 test consumer**, **5 test chuông** (điều hướng, đúng người, chống trùng và hai lỗi tải hộp thư/đổi tài khoản). Đã sửa hai lỗi này; toàn bộ hồi quy UI lần mới nhất 39/39 PASS, build/ESLint PASS, TypeScript giữ baseline 82 lỗi. Chưa có thông báo đổi phiên bản/deadline và allocation navigation. Luồng thông báo hiện có đã PASS class API/publisher/gateway/Keycloak/browser xuyên suốt theo ACCEPTANCE.md. Xem [ACCEPTANCE_C2.md](ACCEPTANCE_C2.md).

**Checklist phần thông báo đã triển khai (các phần nhỏ của 4.1–4.2):**

- [x] **API thông báo lớp/nhóm:** Đăng/đọc thông báo, lưu MongoDB, kiểm tra quyền và người nhận theo lần tham gia hiện tại; 6 test API tích hợp PASS theo `ACCEPTANCE_C2.md`.
- [x] **Xử lý gửi lại và chống trùng trong mã nguồn:** Lưu nội dung khi transport lỗi, giáo viên chủ động retry, consumer dùng định danh sự kiện chống trùng và notification chứa nội dung chung; 1 test consumer mock và 2 test transport Redis/MongoDB/HTTP SSE thật PASS. Đã xác nhận luồng thông báo hiện có qua class API/publisher/gateway/browser trong report 20261022091006833.
- [x] **UI thông báo lớp/nhóm:** Soạn/đọc thông báo, chọn nhóm, quyền học sinh, retry và giữ bản nháp khi lỗi; 6 test UI PASS theo `ACCEPTANCE_C2.md`.
- [x] **Kiểm thử transport thông báo thật:** Redis Stream → consumer → MongoDB → Pub/Sub → HTTP SSE, đúng người nhận, chống trùng, hộp thư HTTP và quyền đọc; `ClassAnnouncementLiveTransportTest` 2/2 PASS, không skip theo `ACCEPTANCE_C2.md`. Phạm vi bắt đầu từ payload Redis Stream, chưa bao gồm class API/publisher hoặc Keycloak/gateway/trình duyệt.
- [x] **Chuông thông báo và sửa lỗi phản hồi cũ:** Điều hướng đúng lớp, bỏ sự kiện người khác, chống trùng, giữ sự kiện SSE khi REST đang tải và loại phản hồi hộp thư cũ sau đổi tài khoản; `Notification.test.tsx` 5/5 PASS, hồi quy UI mới nhất 39/39 PASS theo `ACCEPTANCE_C2.md`.
- [ ] **Phần còn lại của 4.1–4.2:** Thông báo đổi phiên bản/deadline và điều hướng allocation sau khi có tích hợp A2/B2.
- [x] **Nghiệm thu thông báo xuyên suốt hiện có:** Đăng từ UI → class API/publisher → Redis/consumer/SSE → Chrome qua Keycloak/gateway, mở nội dung đúng quyền từ chuông; thông báo nhóm/toàn lớp, Redis gián đoạn và retry không nhân đôi đã PASS trong report `20261022091006833`. Không bao gồm version/deadline.
- [x] **Nghiệm thu nhóm trên trình duyệt:** Tạo/sửa/reload/xóa có xác nhận, giữ roster, rời/vào lại không phục hồi quyền nhóm/thông báo cũ; PASS trong cùng report.
- [ ] **Review nhóm/thông báo C2:** Nhận review Người B; task OpenSpec 4.1–4.2 vẫn còn phần version/deadline/allocation.

Các dấu `[x]` trên chỉ xác nhận phạm vi triển khai và kiểm thử đã ghi nhận, không đóng task OpenSpec 4.1–4.2 hoặc nghiệm thu C2. Bằng chứng transport thật và kiểm thử UI chuông mới nhất được ghi tại `ACCEPTANCE_C2.md`; các phần chưa chạy vẫn để mở.

- [x] **API nhóm (1.1):** Tạo/đổi tên/thay danh sách thành viên/xóa, lưu MongoDB, phân quyền chủ lớp, học sinh chỉ thấy nhóm của mình; rời/vào lại lớp không tự khôi phục tư cách nhóm cũ. 10 test API tích hợp mới và 18 test hồi quy C1 PASS.
- [x] **UI nhóm (1.2):** Ghép quản lý nhóm vào chi tiết lớp, chọn thành viên hiện tại, xác nhận xóa, lỗi/retry và khóa thao tác khi chờ. 12 test nhóm mới và 12 test UI C1 PASS; build/ESLint PASS, không thêm lỗi TypeScript so với baseline 82 lỗi ngoài classes.

- [ ] **Giao nội dung cho lớp:** Cho phép lớp nhận một hoặc nhiều roadmap đã xuất bản (chọn đúng phiên bản, ngày bắt đầu, hạn chót và yêu cầu hoàn thành). Hỗ trợ giao quiz, flashcard, assignment cho cả lớp hoặc từng nhóm.
- [ ] **Chia nhóm & Deadline chi tiết:** Tạo nhóm học sinh, thêm/bớt thành viên; đặt / sửa / bỏ hạn (deadline) cho từng node bài học, đồng bộ với hạn làm và nộp bài.
- [ ] **Quản lý phiên bản:** Xây dựng thông báo cho lớp/nhóm và cơ chế giữ nguyên hoặc chuyển đổi phiên bản roadmap đang giao cho lớp (phối hợp cùng A theo `D08`). Hoàn thiện các hình thức tham gia lớp còn lại của C1.
- [ ] **Cung cấp dữ liệu:** Cung cấp các định danh `classId`, `allocationId`, `versionId` và quyền người học cho A và B tích hợp.
- **Cần trước:** C1, A2; nhận nội dung kiểm tra đã duyệt từ B2; chốt quyết định `D08` và `D14`. *(Lưu ý: B và C thống nhất mẫu dữ liệu trước để phát triển song song, không chờ đợi nhau).*
- **Nghiệm thu (Xong khi):** Hai lớp học cùng 1 roadmap (ví dụ: Java A và Java B) có danh sách, lịch trình và kết quả bài làm hoàn toàn độc lập; nhóm nhận đúng thông báo; thay đổi hạn hoặc phiên bản ở lớp này không ảnh hưởng ngầm sang lớp khác.

---

### 🔹 C3. Tính hoàn thành từng bài và tiến độ — Phase 3
> **Triển khai độc lập 22/10/2026:** Change `disable-legacy-bulk-completion` hoàn thành 3/3 task triển khai guard, UI và bằng chứng. API bulk bị chặn ở cả controller/service; PATCH tự khai `DONE` cũng bị chặn để không thay thế bulk bằng vòng lặp. Không đổi dữ liệu DONE cũ, đọc/reset và các trạng thái không hoàn thành. 8 test guard + 34 test hồi quy backend PASS, 4 test dropdown + 30 test hồi quy UI PASS; build/ESLint đạt (ViewRoadmapPage còn 1 warning dependency ngoài phần sửa), TypeScript giữ baseline 82 lỗi. Xem [ACCEPTANCE_C3_GUARD.md](ACCEPTANCE_C3_GUARD.md). Browser guard đã PASS theo ACCEPTANCE.md; còn review và chưa có thuật toán hoàn thành thật; các checkbox tổng thể dưới đây giữ mở.

**Các task độc lập đã hoàn thành (3/3 task OpenSpec của change guard):**

- [x] **API guard (1.1):** Chặn bulk DONE tại controller/service (410/code 1036) và PATCH tự khai DONE từng node (403/code 1037), kiểm tra input và không gọi persistence khi từ chối. 8 test guard PASS theo `ACCEPTANCE_C3_GUARD.md`.
- [x] **UI guard (2.1):** Bỏ thao tác tự đánh dấu hoàn thành ở outline, khóa lựa chọn DONE nhưng vẫn hiển thị trạng thái đã lưu và giải thích; 4 test dropdown PASS, build và kiểm tra hồi quy TypeScript đạt theo tài liệu.
- [x] **Bằng chứng và hồi quy (3.1):** Ghi nhận 42/42 test backend, 34/34 test UI PASS và OpenSpec strict PASS; có hợp đồng API, hướng dẫn chạy lại và kịch bản nghiệm thu trong `ACCEPTANCE_C3_GUARD.md`.
- [x] **Nghiệm thu guard qua Chrome/Keycloak/gateway:** API trả 410/403/400/401 đúng trường hợp, yêu cầu bị chặn không tạo tiến độ; outline dùng chỉ báo và DONE bị khóa. PASS trong report `20261022091006833`; reset/chuyển trạng thái khác chưa kiểm tra trong lượt browser này.
- [ ] **Review guard:** Nhận review chéo trước khi archive.

**Checklist C3 tổng thể (chưa hoàn thành):**

- [ ] Nhận trạng thái đọc tài liệu / xem video từ A5 và kết quả bài làm từ B2/B3; triển khai thuật toán tính hoàn thành theo quyết định `D01/D02`.
- [ ] Chỉ tính toán các node học tập thực tế; xử lý đúng với roadmap chưa có bài học. Chặn triệt để API cũ (như “Done / mark all done”) nếu có thể bị lợi dụng để vượt qua yêu cầu học.
- [ ] Xây dựng màn hình hiển thị tiến độ (cá nhân học sinh và tổng thể lớp), chỉ rõ nội dung còn thiếu. Phân biệt các trạng thái: *Đang làm, Chờ chấm, Hoàn thành, Quá hạn, Hoàn thành muộn*.
- [ ] Thống nhất chuẩn ghi nhận hoạt động gần nhất và thời gian học theo quyết định `D11` để A/B truyền dữ liệu chính xác.
- **Cần trước:** C2, A5, B2; các quyết định `D01`, `D02`, `D11`, `D14`.
- **Nghiệm thu (Xong khi):** Tài liệu/bài tập tùy chọn không chặn tiến độ hoàn thành; bài chờ chấm không tự động tính là đạt; node trang trí không làm tăng tổng số bài; tiến độ học của cùng 1 học sinh ở hai lớp không bị ghi đè/trộn lẫn.

---

### 🔹 C4. Làm dashboard cho giáo viên và học sinh — Phase 4
- [ ] Ghép thông tin tiến độ từng học sinh, trung bình lớp, thời gian học theo node/chủ đề và kết quả điểm bài làm. Nối số liệu điểm/câu hỏi từ B4 và kết nối màn hình so sánh/xuất báo cáo của A6.
- [ ] Thống kê các node học sinh hay bỏ dở và danh sách học sinh ngừng hoạt động (dựa trên mốc thời gian `D11`); thể hiện rõ phạm vi lớp, phiên bản, thời gian và tập học sinh được tính.
- [ ] Kiểm soát phân quyền: học sinh chỉ xem dashboard của chính mình, giáo viên xem đúng các lớp mình phụ trách.
- **Cần trước:** C3, B4 và công thức tính theo `D10`, `D11`. Cung cấp dữ liệu tiến độ cho A hoàn tất A6.
- **Nghiệm thu (Xong khi):** Dashboard hiển thị khớp với dữ liệu thực tế, giải thích được các chỉ số; người ngoài không thể xem trộm kết quả qua API.

---

### 🔹 C5. Gửi cảnh báo chậm tiến độ — Phase 4
- [ ] Quét và xác định các đầu việc bị thiếu / trễ hạn dựa trên tiến độ và deadline thực tế (không tự ý đặt ra số ngày hoặc ngưỡng cảnh báo).
- [ ] Sử dụng hệ thống Notification hiện có, gửi thông báo đúng người, đúng kênh, đúng thời điểm theo quyết định `D12`; tránh gửi lặp cùng một sự kiện và có đường link mở trực tiếp bài học liên quan.
- **Cần trước:** C3, C4; các quyết định `D11`, `D12`, `D14` được chốt.
- **Nghiệm thu (Xong khi):** Học sinh nhận được thông báo nêu rõ bài còn thiếu hoặc mốc bị trễ, bấm vào chuyển ngay tới đúng bài; khi giáo viên đổi hạn thì cảnh báo được cập nhật lại đúng.

---

### 🔹 C6. Kiểm tra lớp/báo cáo và tổng hợp bàn giao — Phase 5
- [x] **Tổng hợp bằng chứng riêng Người C:** Đã có `ACCEPTANCE.md`, runner và hướng dẫn `scripts/c-acceptance/README.md`, report 13 PASS/0 FAIL và 7 screenshot tại `target/c-acceptance/evidence/`. Chưa có bộ nghiệm thu chung A/B/C.
- [ ] Kiểm thử toàn diện các luồng: hai lớp dùng chung roadmap, một học sinh tham gia cả hai lớp, chia nhóm, vào/ra lớp, đổi hạn và chuyển phiên bản roadmap.
- [ ] Phối hợp cùng A/B đối chiếu số liệu dashboard, màn so sánh, export và notification; thực hiện review phân quyền Community cho Người B.
- [ ] **Đầu mối tổng hợp:** Gom kết quả kiểm thử của A, B, C theo file `ACCEPTANCE.md` và hướng dẫn chạy/demo. Mỗi người viết tài liệu phần mình, C là người ghép và tổng hợp lại bộ bàn giao.
- **Cần trước:** C1–C5 và bằng chứng kiểm thử từ Người A và Người B.
- **Nghiệm thu (Xong khi):** Mọi tính năng F01–F08 có kết quả và bằng chứng rõ ràng; các lỗi hoặc quyết định còn mở được ghi nhận đầy đủ, không đánh dấu đạt khi chưa đủ điều kiện.

---

## 4. Các quyết định cần chủ động chuẩn bị & chốt (Decisions)

| Quyết định | Nội dung cần chốt | Cần chốt trước | Vai trò của C |
| :--- | :--- | :--- | :--- |
| **D07** | Cơ chế tham gia lớp (dùng link, mã mời hay add trực tiếp?) | C1 | C chủ trì chuẩn bị, phối hợp A/B |
| **D08** | Cơ chế giữ nguyên hay chuyển đổi phiên bản roadmap đang giao khi có bản cập nhật mới | C2 | C chủ trì chuẩn bị, phối hợp A |
| **D14** | Deadline thuộc cấp nào (lớp/nhóm/học sinh), quy tắc xử lý khi quá hạn | C2 | C chủ trì chuẩn bị |
| **D01, D05, D11** | Điều kiện hoàn thành một node? Cách đo thời gian học và ghi nhận hoạt động gần nhất | C3 | C phối hợp A chuẩn bị, B review |
| **D10** | Học sinh làm bài nhiều lần lấy điểm nào? Điểm trung bình lớp tính trên tập đối tượng nào? | C4 | C và B cùng chuẩn bị |
| **D12** | Cảnh báo chậm tiến độ: gửi cho ai, lúc nào, qua kênh nào? | C5 | C chủ trì chuẩn bị |
| **D13** | Phân quyền Community: ai quản lý chủ đề, khách xem gì, cơ chế duyệt bài | B5 | B chủ trì, C review phân quyền |

---

## 5. Mốc bàn giao và Phối hợp giữa các thành viên

| Mốc | Bàn giao của C | Bàn giao của A | Bàn giao của B | Mục tiêu Demo chung |
| :--- | :--- | :--- | :--- | :--- |
| **Cuối Phase 0** | Mẫu lớp / lần giao / quyền | Mẫu roadmap / phiên bản / tài liệu | Mẫu câu hỏi / kết quả bài làm | Thống nhất cách lưu trữ khi 1 học sinh học cùng bài ở 2 lớp |
| **Cuối Phase 1** | Tạo / tham gia lớp | Lưu nháp và đọc bản xuất bản | Sinh / sửa câu hỏi bằng AI | Giáo viên chuẩn bị được nội dung bài học và lớp học |
| **Cuối Phase 2** | Giao bài / nhóm / hạn học | Tài liệu và phiên bản dùng được | Câu hỏi đã duyệt, làm/nộp/chấm bài | Học sinh mở đúng bài được giao và làm bài |
| **Cuối Phase 3** | Hoàn thành node và tiến độ | Trạng thái tài liệu/video/thời gian | My Learning, kết quả và kiểm tra 2/3 video | Học sinh học, làm bài, lưu ghi chú; tiến độ cập nhật đúng |
| **Cuối Phase 4** | Dashboard và cảnh báo | So sánh và xuất báo cáo | Chỉ số điểm/câu hỏi và Community | Giáo viên xem dashboard; học sinh nhận cảnh báo trễ hạn |
| **Cuối Phase 5** | Bằng chứng lớp/report & bộ bàn giao | Chuyển dữ liệu cũ, bỏ realtime | Bằng chứng học tập/Community | Nghiệm thu toàn diện F01–F08 trên môi trường test |

---

## 6. Quy tắc thực hiện & Review chéo
1. **Phân tách PR:** Mỗi mục checkbox trong checklist có thể tách thành các PR nhỏ (ví dụ: PR API Backend, PR UI Frontend, PR kiểm thử tích hợp).
2. **Review chéo:**
   * **C review code cho Người A**.
   * **Người B review code cho Người C**.
   * Các phần thay đổi cấu trúc dữ liệu dùng chung cần có sự review của người tiêu thụ dữ liệu đó.
3. **Tiêu chí Hoàn thành (Definition of Done):** Chỉ đánh dấu hoàn thành khi API/UI đã ghép nối thông suốt, dữ liệu lưu và tải lại chuẩn xác, phân quyền đúng, có kết quả kiểm thử thực tế và các quyết định liên quan đã được chốt. Dùng `ACCEPTANCE.md` để đối chiếu nghiệm thu.
## Cập nhật phần làm độc lập — 22/10/2026

- Đã nghiệm thu C1, nhóm/thông báo C2 hiện có và API guard C3 bằng Chrome/Keycloak/gateway/Mongo/Redis thật. Có kiểm tra Redis gián đoạn + retry, thu hồi quyền và hai lớp độc lập; không suy diễn thành nghiệm thu shared-roadmap/version/deadline.
- Đã tạo [ACCEPTANCE.md](ACCEPTANCE.md), [hướng dẫn chạy lại](scripts/c-acceptance/README.md) và [đề xuất D11/D12 chưa chốt](docs/DECISIONS_C_PENDING.md).
- Bằng chứng máy đọc/screenshot nằm trong `target/c-acceptance/evidence/`; chỉ các check PASS trong report được tính đạt. Không kèm tài khoản/mật khẩu fixture khi bàn giao.
- C1 còn review B; C2 còn allocation/version/deadline và tích hợp A2/B2; C3 đầy đủ còn A5/B2 và quyết định; C4/C5 còn dữ liệu/quy tắc; C6 còn bằng chứng/review A/B. Giữ checkbox tổng thể mở, OpenSpec C2 vẫn 2/11.

