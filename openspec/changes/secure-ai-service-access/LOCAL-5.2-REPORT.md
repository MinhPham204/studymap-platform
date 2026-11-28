# Smoke test 5.2 trên stack local — 28/11/2026

Người chạy: Claude theo yêu cầu của B. Không phải nghiệm thu E2E giao diện; A và C chưa review.

## Môi trường

- Build image `roadmap-service` và `roadmap-ai-service` từ working tree (nhánh `b/ai-credit-metering`, chưa commit); image `roadmap-service` mới cũng gồm các commit sau lần build trước đó (24/11).
- Tạo lại hai container bằng `--no-deps`, đúng bộ Compose đang dùng: `roadmap-service` với `docker-compose.yml`; AI thêm `docker-compose.internal-key.yml`. So theo tên biến, AI chỉ thêm `KEYCLOAK_ISSUER_URI`, `KEYCLOAK_JWK_SET_URI`; `roadmap-service` không đổi biến.
- Lần khởi động đầu của AI báo cổng `127.0.0.1:8085` đang bị chiếm; `docker start` lại thì được.
- Khởi động lại `api-gateway` (đã thoát khi Docker khởi động).
- Rollback: image cũ được gắn nhãn `memap-org-all-repo-roadmap-service:pre-secure-ai` và `memap-org-all-repo-roadmap-ai-service:pre-secure-ai`.
- Token: tài khoản `teacher-test`, `student-test` qua `add-community-topics-and-posts/local-community-auth.cjs` (B cho phép; B đăng nhập lại phiên admin Keycloak local). Mật khẩu trong file seed realm không còn đăng nhập được. Không in token hay secret.

## Kết quả

| Nhóm kiểm tra | Kết quả |
| --- | --- |
| 8085 nối được qua loopback, bị từ chối qua địa chỉ LAN của host (8083 nối được để đối chứng) | PASS |
| AI container lấy được JWKS của realm | PASS |
| Không token, token tự ký mang `sub` giáo viên, `alg=none`, payload bị sửa: 401 ở `:8085` và qua gateway | PASS |
| `?token=` giả trên stream, token giả trên internal knowledge check: 401 | PASS |
| Token thật: gọi trực tiếp và qua gateway 200 | PASS |
| `authoring-context`: owner 200 chỉ có nhãn; chỉ xem và người ngoài 403; người ngoài không dò được node; node lạ 404 | PASS |
| Người ngoài: tóm tắt POST/GET, sinh node, chat 403; người chỉ xem sinh node 403; thiếu `nodeId` 400; node lạ 404 | PASS |
| `/ai/test/ingest-node`, `/ai/test/grpc/roadmap/{id}`: 404 | PASS |
| Các request bị từ chối không đổi số dư | PASS |
| Người chỉ xem tóm tắt: 200, `originalContent` văn bản thuần, trừ 1 credit (50 → 49) | PASS |
| Node chat của người xem và của owner: 200 có câu trả lời | PASS |
| Owner không còn credit sinh node: qua được kiểm quyền, dừng ở 402 | PASS |
| Knowledge check: nguồn 200; token giáo viên chuyển tiếp được AI chấp nhận, dừng ở credit gate (402) | PASS |
| Stream của job đã xong với `?token=` hợp lệ qua gateway: 200 | PASS |
| Không có sự kiện ingest trong các luồng trên | PASS |
| Roadmap tạm, `student-test` có `EDIT` (không có role `TEACHER`): sinh node 200, trừ 2 credit (49 → 47), không phát ingest | PASS (lượt 2) |
| Node thêm qua máy chủ cộng tác: 404 ngay sau khi thêm, dùng được sau 2244 ms, rồi sinh thành công | PASS (lượt 2) |
| Roadmap tạm sau khi xóa mềm: `authoring-context` 404 | PASS (lượt 2) |
| Truy cập 8085 từ một máy khác thật | NOT RUN (chỉ thử địa chỉ LAN từ chính host) |
| Sinh knowledge check thành công (tài khoản giáo viên có 0 credit); tạo job sinh roadmap mới | NOT RUN |

"Node thêm trong editor" được mô phỏng bằng `HocuspocusProvider` ghi vào cùng tài liệu Yjs, chưa thao tác trên giao diện.

## Lượt 2

Lượt đầu không tạo được roadmap tạm: `503` (code 1033) vì `payment-service` trả 401 khi `roadmap-service` hỏi hạn mức gói. Container khi đó chỉ dùng `docker-compose.yml` nên thiếu `APP_PAYMENT_SERVICE_INTERNAL_API_KEY`; cấu hình có từ trước change. Được B cho phép, đã tạo lại `roadmap-service` thêm `docker-compose.internal-key.yml` (so theo tên biến chỉ thêm hai biến internal API key) rồi chạy: 7/7 PASS.

## Phát hiện

1. **Lỗi thiết kế D2, đã sửa:** Hocuspocus chỉ phát `DRAFT_CHECKPOINT`, và `roadmap-service` chỉ ghi sự kiện này vào `RoadmapDraft`. Bản đầu của `authoring-context` ưu tiên roadmap hiện tại nên node đổi tên trong editor trả tên cũ (suy ra từ code, chưa tái hiện trước khi sửa). Đã đổi sang ưu tiên Draft; xem lượt 3.
2. Bấm sinh trong khoảng 2 giây sau khi thêm node sẽ nhận 404 và không mất credit (debounce của Hocuspocus 2000 ms, tối đa 10000 ms khi sửa liên tục).
3. Node chỉ có trong Draft: `chat-source` trả 404, nên chat và tóm tắt chưa dùng được cho node đó.

## Lượt 3 — sau khi sửa D2

Build lại `roadmap-service`, tạo lại container với cùng hai file Compose. Roadmap tạm có một node: trước khi sửa dùng tên hiện tại; editor tải node từ Draft; đổi tên qua máy chủ cộng tác thì `authoring-context` trả tên mới sau 2154 ms; xóa mềm roadmap. 4/4 PASS, không gọi model.

Trong cùng lượt, `chat-source` vẫn trả **tên cũ**: endpoint này (có từ trước change) đọc roadmap hiện tại, nơi editor không ghi. Theo code, publish ghi `RoadmapPublishedCurrent` chứ không ghi lại `RoadMap`. Vì vậy node chat và tóm tắt có thể trả lời theo nội dung cũ; mới quan sát với tên node, chưa kiểm với nội dung bài. Ngoài phạm vi change này.

## Dữ liệu đã thay đổi

3 credit của `student-test` (50 → 47); hai lượt chat của `student-test` và `teacher-test`; các phiên chat rỗng tạo khi kiểm tra từ chối; hai roadmap `[SMOKE secure-ai] Throwaway` và `[SMOKE secure-ai] Rename` đã xóa mềm. `roadmap-service` hiện chạy bản đã sửa D2, kèm override internal key.
