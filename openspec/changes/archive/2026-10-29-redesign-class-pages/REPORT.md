# Báo cáo apply — redesign-class-pages

## Phạm vi

- Repo triển khai: `memap-frontend`; tài liệu bàn giao nằm trong OpenSpec root.
- Thiết kế lại danh sách lớp và trang chi tiết lớp, không đổi API hay chính sách quyền.
- Owner chính là chủ dự án theo change; không yêu cầu A/C review.

## Đã hoàn thành

- `/classes`: tiêu đề và hành động theo role, tìm trong lớp đã tải theo tên/mô tả, card lớp, empty/loading/error/retry/no-results.
- `/classes/:classId`: phần đầu gọn và điều hướng Roadmaps, Students & groups, Announcements, Settings bằng URL `?section=...`; deep link section được test.
- Allocation có tóm tắt, mở/đóng details theo allocation, mở roadmap và assignment với `classId`/`allocationId`, chi tiết placement/history/redo chỉ mount khi mở và theo audience hiện tại.
- Form, links, buttons và inputs dùng token màu Memap, focus-visible rõ, trạng thái disabled; đường dẫn roadmap là link semantic. Các khu vực nội dung không còn `tabpanel` semantics không khớp với navigation links.
- Giữ các thao tác hiện có về tạo/sửa lớp, invite, nhóm, announcements, remove student và leave class. Bổ sung checklist UI thủ công để chủ dự án chạy trên trình duyệt.

## Quy tắc giao diện

Áp dụng Nunito cho UI, palette/token Memap và quy tắc focus/keyboard từ các instruction chuyên biệt trong frontend. `memap-frontend/DESIGN.md` hiện mô tả giao diện Obello (Matter/palette riêng), không khớp sản phẩm Memap; change ưu tiên rule Memap chuyên biệt và token đang dùng, không sửa nội dung DESIGN.md ngoài phạm vi.

## Kiểm chứng

| Kiểm tra | Kết quả |
|---|---|
| `npm test -- --run src/pages/classes/Classes.test.tsx --reporter=dot` | PASS — 18 tests |
| `npm test -- --run` | PASS — 19 files, 90 tests |
| `npm run type-check` | PASS |
| `npx eslint src/pages/classes/ClassesPage.tsx src/pages/classes/ClassDetailPage.tsx src/pages/classes/Classes.test.tsx src/features/classes/ClassForm.tsx` | PASS |
| `npm run build` | PASS; có warning sẵn về `/img/keycloak-logo-text.png` runtime path và bundle chunks lớn |
| UI bằng trình duyệt/viewport thực tế | NOT RUN — giao cho chủ dự án theo `MANUAL-UI-TEST.md` (các breakpoint 320/375/640/768/1024/1280px) |

Test khi mở allocation details có React `act(...)` warnings từ các panel async; test vẫn PASS. Không xác nhận responsive thực tế, màu/contrast bằng mắt hoặc thao tác bàn phím trên browser trước khi checklist manual được chạy.

## File thay đổi

- `memap-frontend/src/pages/classes/ClassesPage.tsx`
- `memap-frontend/src/pages/classes/ClassDetailPage.tsx`
- `memap-frontend/src/features/classes/ClassForm.tsx`
- `memap-frontend/src/pages/classes/Classes.test.tsx`
- `openspec/changes/redesign-class-pages/MANUAL-UI-TEST.md`
- OpenSpec task checklist của change

## Bàn giao

Chủ dự án chạy các bước `UI-01` đến `UI-11` trong `MANUAL-UI-TEST.md`, ghi PASS/FAIL và ghi chú thực tế. Các kiểm tra cần quan sát browser không được báo PASS trước khi chạy.
