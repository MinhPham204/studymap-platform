# Dữ liệu mẫu local cho teacher-test và student-test

Bộ mẫu `local-accounts-v1` được thêm vào MongoDB `roadmap_service` trong
`memap-mongo`, cùng hai profile trong PostgreSQL `profile_service` của
`memap-org-all-repo-profile-db-1`. ID tài khoản được tra từ Keycloak local realm
`tech_map`; không dùng UUID của máy khác và không đổi mật khẩu/role Keycloak.

Phạm vi là fixture môi trường local, không triển khai tính năng mới. Roadmap thuộc
vùng A (review C), nội dung quiz/flashcard/assignment/Community thuộc vùng B
(review A), thiết lập môi trường Phase 0 / P0-C2 do C điều phối. Chưa gắn với
OpenSpec change tính năng hay xác nhận review của các owner.

## Nội dung

| Dữ liệu | Số lượng |
| --- | ---: |
| Danh mục demo riêng | 3 |
| Roadmap | 5 |
| Node / edge | 40 / 35 |
| Node bài học / node giới thiệu, tổng kết | 30 / 10 |
| Quiz / câu hỏi | 8 / 32 |
| Bộ flashcard / thẻ | 4 / 32 |
| Assignment: nộp văn bản / nộp file | 4 / 4 |
| Thuật ngữ Glossary | 32 |

Roadmap gồm Web căn bản, Java Backend, SQL/PostgreSQL, một thử thách Portfolio Web
public cho Community và một bản soạn Java riêng cho giáo viên. Mỗi roadmap có
6 node bài học HTML, mục tiêu, thực hành, tự kiểm tra, link tài liệu tham khảo;
thêm node giới thiệu/tổng kết và sơ đồ nối các bước học.

Teacher sở hữu cả 5 roadmap; student có VIEW trên 4 roadmap đầu và không có quyền
vào bản soạn riêng. Bản soạn riêng chưa có quiz/flashcard/assignment.

Community hiện là danh sách roadmap public; fixture không giả lập topic/post/reply
của chức năng chưa có backend. Tài liệu dùng URL tham khảo, không tạo fileId hoặc
video giả. Không gọi AI/provider bên ngoài. Không seed điểm, lượt làm bài, bài nộp,
trạng thái DONE hoặc lịch sử học giả; chúng được tạo khi sử dụng ứng dụng.

## Mở dữ liệu

Đăng nhập frontend `http://localhost:5173` bằng teacher-test hoặc student-test.
Teacher xem danh sách roadmap của mình; student xem roadmap được chia sẻ.
Tìm tên có tiền tố `[DEMO LOCAL]`, mở node để đọc bài, sau đó dùng các màn hình
Quiz/Flashcard/Assignment/Glossary. Community ở `/community`.

Trên máy hiện tại, roadmap Web có ID:
`local-accounts-v1-d32b463f-course-1`; bản public có ID
`local-accounts-v1-d32b463f-community-web`.

## Chạy lại an toàn

```powershell
# Chỉ kiểm tra kế hoạch
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/seed-local-accounts-demo.ps1
# Chỉ chèn phần chưa có, giữ nội dung đã sửa và lịch sử học
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/seed-local-accounts-demo.ps1 -Apply
```

Yêu cầu schema profile đã tồn tại và CLI kcadm đã đăng nhập Keycloak local. Nếu
phiên CLI hết hạn, đăng nhập lại bằng credential bootstrap của container, không
in password/token:

```powershell
docker exec memap-keycloak sh -c '/opt/keycloak/bin/kcadm.sh config credentials --server http://localhost:8080 --realm master --user "$KC_BOOTSTRAP_ADMIN_USERNAME" --password "$KC_BOOTSTRAP_ADMIN_PASSWORD"'
```

Script chỉ chấp nhận Docker Desktop local named pipe, kiểm tra project container,
username, UUID và role. Mongo ghi bằng transaction và `$setOnInsert`; profile
ghi bằng transaction và `ON CONFLICT DO NOTHING`. Hai DB không có transaction
phân tán; nếu lỗi giữa chừng, sửa nguyên nhân rồi chạy lại, không xóa dữ liệu.

DB profile trên máy này ban đầu trống. Schema được khởi tạo một lần bằng Hibernate
`update` trong container bootstrap tạm; container đó đã dừng và xóa. Cấu hình
profile thường vẫn giữ `ddl-auto=none`. Không xóa volume, seed DB production hoặc
thay đổi dữ liệu ngoài fixture. Cấu hình local gateway được sửa để dùng issuer
`http://localhost:8080/realms/tech_map` thay cho production.

## Kết quả kiểm tra trên máy local — 31/10/2026

- PASS: `node --check scripts/seed-local-accounts-demo.js`, parser PowerShell
  qua thực thi dry-run/apply, `docker compose ... config --quiet`, `git diff --check`.
- PASS: apply đầu tạo 2 profile và 92 Mongo document; apply lần hai thêm 0 profile,
  0 Mongo document và giữ nguyên 92 document.
- PASS: API qua gateway với phiên OAuth local của đúng teacher-test/student-test:
  profile có đúng role; teacher thấy 5 roadmap, student thấy 4; roadmap Web trả
  8 node, 8 thuật ngữ, 1 tài liệu, 2 assignment; student thấy 8 quiz và 4 bộ
  flashcard; Community có 1 roadmap public. Các API đọc này trả HTTP 200.
- PASS: student đọc bản soạn riêng của teacher nhận HTTP 403.
- PASS: toàn bộ 15 service của Compose local ở trạng thái Healthy sau thay đổi.
- NOT RUN: E2E giao diện, nộp/chấm bài, upload file, AI generation, video tracking.
  Không coi kiểm tra API đọc/health là nghiệm thu những luồng này.

Kiểm tra API dùng phiên impersonation ngắn hạn của Keycloak local và OAuth
Authorization Code/PKCE; không đổi mật khẩu hoặc thêm quyền cho hai account.

## Nạp embedding cho bộ demo — 31/10/2026

Sau khi người dùng đồng ý gửi nội dung node tới OpenAI, đã nạp qua consumer
RabbitMQ ingest hiện hữu. Bản sao AI Mongo gồm 5 RoadMap và 3 RoadMapCategory,
kiểm tra khớp nguồn. Roadmap gốc và Hocuspocus không bị sửa trong bước này.

Các lệnh đã chạy:

```powershell
pwsh -NoProfile -File scripts/backfill-ai-vectors.ps1 -Apply -Limit 1
pwsh -NoProfile -File scripts/backfill-ai-vectors.ps1 -Apply -Limit 39
pwsh -NoProfile -File scripts/backfill-ai-vectors.ps1
```

- PASS: 40/40 node đã có vector, không còn node thiếu; 100 chunk trong
  `roadmap_ai.ai.vector_store`, thuộc 5 roadmap và 40 node khác nhau.
- PASS: không có embedding NULL hoặc chunk có content rỗng; queue ingest hết
  message, có 1 consumer.
- Embedding dùng OpenAI API thật và có thể phát sinh phí; không ghi key vào file.
- NOT RUN: E2E chat hoặc kiểm chứng chất lượng câu trả lời model. Ingestion legacy
  chỉ ghi roadmapId/nodeId, chưa ghi sourceRevision. Bản CHAT mới trong code có
  kiểm tra revision và có thể dùng nguồn API fallback theo
  `docs/codex/NODE_CHAT_RAG.md`; hoàn tất nạp vector không tự chứng minh chat E2E đạt.

## Bản Published bổ sung — 06/11/2026

Bộ `local-accounts-v1` ban đầu chỉ có `RoadMap` và `RoadmapDraft`, không có bản Published, nên bấm roadmap ở Dashboard hiện "Roadmap has not been published yet" (trang xem chỉ đọc Published, không có phương án dự phòng). Đã chèn bản Published nền cho **4 roadmap**: `course-1`, `course-2`, `course-3`, `community-web` (mỗi roadmap một `RoadmapPublishedCurrent` và một `RoadmapPublishEvent`).

- **Cố ý để `teacher-draft` chưa Publish**: đây là roadmap dành để thử editor và luồng Publish lần đầu.
- Hình dạng bám theo `RoadmapLegacyDataMigration` của A: `migrationId = local-demo-published-v1`, sự kiện `LEGACY_MIGRATION_BASELINE` trạng thái `SENT` (không kích hoạt tác vụ gửi nền), `attachments` rỗng như migration đó, nội dung node/cạnh/danh mục sao từ `RoadMap`. Không sửa `RoadMap`, `RoadmapDraft` hay dữ liệu quiz/flashcard/assignment.
- Chưa kiểm: tab Quizzes/Flashcards/Assignments của node có liệt kê bài đã seed hay không (vì `attachments` rỗng), và góc nhìn `student-test`.

**Bắt buộc sau khi chèn Published:** `RoadmapDraft` phải ghi `basePublishEventId` bằng `publishEventId` của `RoadmapPublishedCurrent` cùng roadmap. Thiếu trường này thì Publish/xem xung đột đính kèm trả mã 1040 (`DRAFT_PUBLISHED_CONFLICT`), giao diện hiện "Published changed while this Draft was open". Lỗi này đã gặp ở `course-1`, `course-2` (sửa ngày 03/12/2026; `course-3` và `community-web` đã đúng). Draft chưa từng Publish (như `teacher-draft` nếu chưa Publish) không cần trường này.

```js
const d = db.getSiblingDB("roadmap_service");
d.RoadmapPublishedCurrent.find({ migrationId: "local-demo-published-v1" }, { publishEventId: 1 }).forEach(p =>
  d.RoadmapDraft.updateOne({ _id: p._id, basePublishEventId: { $in: [null, ""] } },
    { $set: { basePublishEventId: p.publishEventId } }));
```

Hoàn tác (chỉ xóa đúng phần đã thêm):

```js
db.RoadmapPublishedCurrent.deleteMany({ migrationId: "local-demo-published-v1" });
db.RoadmapPublishEvent.deleteMany({ migrationId: "local-demo-published-v1" });
// Nếu đã chạy bước basePublishEventId ở trên, bỏ trường đó khỏi các Draft tương ứng:
db.RoadmapDraft.updateMany({ basePublishEventId: /^legacy-baseline:local-demo-published-v1:/ },
  { $unset: { basePublishEventId: "" } });
```
