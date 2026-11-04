# Design

## Context

Xem `proposal.md`. `ContentLibraryPage.duplicate` hiện gọi ngay API duplicate theo loại, nhận asset ID mới, tải usage của asset nguồn và mở khu `Copy and replace`. `openAsset` điều hướng Quiz/Assignment/Flashcard vào các workspace có chức năng chỉnh sửa. Các service đã có API đọc asset và CRUD theo loại, nhưng editor hiện ghi trực tiếp vào asset đã có ID. Trình duyệt chỉ hỗ trợ thông báo native cho `beforeunload`, không cho dialog tùy biến hay request async đáng tin cậy khi tab đóng.

## Goals / Non-Goals

**Goals:** Tách rõ preview read-only, working copy chưa lưu, materialize copy và Replace; bảo vệ thay đổi dirty ở điều hướng trong ứng dụng; hỗ trợ phục hồi sau tab/browser close; giữ UI nhất quán và dễ hiểu.

**Non-Goals:** Sửa asset nguồn qua Open, tự Replace sau Save, thay đổi evidence/result, chọn công thức điểm/redo, hoặc cam kết dialog tùy biến khi trình duyệt đang đóng.

## Decisions

1. **Open dùng read-only mode riêng.** Route preview nhận `assetType` và `assetId`, đọc payload qua API hiện hữu và render component theo loại với mọi control mutating bị loại bỏ. Không chỉ disable CSS trên editor hiện tại vì handler/keyboard shortcut vẫn có nguy cơ ghi nguồn. Preview có nút Copy riêng và Back về library.

2. **Copy khởi tạo working copy ở client, chưa gọi duplicate writer.** Frontend đọc snapshot đầy đủ của Quiz cùng questions, Assignment hoặc Flashcard cùng cards, gán `sourceAssetId`, `assetType`, `draftKey`, `baseSnapshot` và `workingPayload`. Dữ liệu dirty được lưu trong IndexedDB để chứa cấu trúc lớn hơn localStorage và phục hồi sau reload/browser close. Working copy không phải catalog asset và không có attachment/placement.

3. **Save copy materialize một lần và idempotent.** `roadmap-service` bổ sung writer theo cấu trúc controller/service hiện hữu để nhận source identity, type-specific edited payload và `requestId`, kiểm tra quyền, validation và tạo toàn bộ asset copy trong transaction/phạm vi atomic phù hợp. Writer trả asset ID mới, không sao chép attachment, placement, visibility chia sẻ, attempts/submissions/results. Retry cùng request ID không tạo nhiều bản. Các duplicate endpoint cũ vẫn tương thích cho consumer khác nhưng Content Library không gọi chúng lúc bắt đầu Copy.

4. **Editor copy dùng adapter theo loại.** Tái sử dụng các form/component trình bày và validation hiện hữu, nhưng mọi thay đổi ghi vào working state. Quiz questions và Flashcard cards chỉ gửi lên server khi Save copy; Assignment giữ submission format và metadata phù hợp. Sau Save thành công, xóa draft IndexedDB, hiển thị asset đã lưu và hành động Open/Back to library; không tải usage hoặc mở Replace.

5. **Replace là hành động riêng trên asset đã lưu.** Card hoặc trang preview của bản copy có action `Replace usage…`. Chỉ action này mới tải usage của asset nguồn liên quan và mở bước chọn Draft/Published/class placement. Cần giữ `sourceAssetId` trong response/session điều hướng sau Save hoặc yêu cầu giáo viên chọn asset nguồn; không suy đoán target từ title.

6. **Hai lớp bảo vệ rời trang.** Với điều hướng React Router, dùng navigation blocker và dialog theo design system: Save copy, Discard, Continue editing. Với reload/tab/browser close, đăng ký `beforeunload` khi dirty để trình duyệt hiện cảnh báo native; IndexedDB được cập nhật khi state đổi, không chờ sự kiện đóng để ghi hoặc gọi API. Khi mở lại Copy/editor, recovery panel cho Resume hoặc Discard.

7. **Quy chuẩn giao diện bắt buộc.** Preview, copy editor, dirty dialog và recovery panel dùng token màu, typography, spacing, radius, hover/focus-visible/disabled/loading và responsive patterns hiện có của Memap. Hover làm rõ phần tử tương tác nhưng không là tín hiệu duy nhất. Không đưa chi tiết kỹ thuật IndexedDB/request ID vào copy cho người dùng.

## Risks / Trade-offs

- **Payload Quiz/Flashcard lớn vượt storage quota** → kiểm tra quota/error, báo working copy chưa được bảo vệ cục bộ và không tuyên bố có thể phục hồi; giữ cảnh báo rời trang.
- **Media mới tạo trong working copy có thể sinh file tạm** → dùng upload scope tạm và cleanup khi Discard/hết hạn, hoặc hoãn upload đến Save nếu API file hiện hữu cho phép; không xóa media nguồn đang được tham chiếu.
- **Source thay đổi sau khi mở Copy** → Save dùng snapshot đã mở và tạo asset độc lập; preview nêu nguồn snapshot, không merge ngầm thay đổi mới.
- **Browser không cho dialog tùy biến khi đóng** → dùng native `beforeunload` và recovery cục bộ như giới hạn đã được chủ dự án chấp nhận.
- **Ba editor hiện ghi trực tiếp server** → tách adapter working-state trước khi tái sử dụng UI; không truyền asset nguồn vào mutation handler.

## Migration Plan

Không migration asset hiện hữu. Triển khai API materialize copy trước, sau đó preview/copy editor và đổi action Content Library. Giữ duplicate endpoint cũ cho consumer ngoài change. Rollback frontend quay về hành vi cũ; local working drafts có namespace/version và có thể bỏ an toàn, không ảnh hưởng asset server.
