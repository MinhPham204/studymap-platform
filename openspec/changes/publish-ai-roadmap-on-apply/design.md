# Design

## Context

`POST /api/roadmap/ai-generated` hiện tạo một `RoadMap` với nodes/edges AI, seed tracking của chủ sở hữu và trả `roadmapId`; frontend `Apply & Edit` dùng ID đó để mở editor. Đường Create thủ công đã khởi tạo `RoadmapPublishedCurrent` và `RoadmapDraft` cùng identity, nhưng Published của nó là graph rỗng. Capability và các entity cần thiết đã tồn tại; phần thiếu là khởi tạo hai snapshot có graph AI trong nhánh import AI.

## Goals / Non-Goals

**Goals:**

- Sau thao tác `Apply & Edit`, Published và Draft có cùng metadata/graph AI và cùng `roadmapId`.
- Chỉ trả thành công khi trạng thái cần cho trang Published và editor đã được tạo.
- Giữ quyền riêng tư và các quyền thành viên như trước; không bật public scope.
- Giữ quy tắc Publish checkpoint cho mọi thay đổi xảy ra sau khi mở editor.

**Non-Goals:**

- Không thay đổi `isPublic`/scope, quyền truy cập, API đọc Published, allocation hoặc danh mục roadmap công khai.
- Không tự Publish từng lần autosave, không thay đổi luồng Create thủ công hay migrate roadmap cũ.
- Không đổi endpoint/response import AI hoặc tạo service mới.

## Decisions

1. **Khởi tạo snapshot ngay trong nhánh import AI hiện tại.** Sau khi lưu `RoadMap`, tạo một `publishEventId` và dùng chung identity đó làm Published ban đầu và baseline của Draft. Cả hai nhận metadata/category đã chuẩn hóa cùng nodes/edges đã lưu; `PublishedCurrent` ghi `publishedBy`, `publishedAt`, checkpoint ban đầu và marker `INITIAL_BASELINE`, theo quy ước baseline nội bộ của Create thủ công. Draft bắt đầu từ cùng graph AI để editor mở ra không lệch với Published.
2. **Không đổi hợp đồng API.** Frontend vẫn gọi cùng thao tác lưu và chỉ điều hướng sau khi nhận response thành công; lỗi tạo snapshot được xử lý như lỗi Apply & Edit hiện tại và không mở editor vào roadmap chưa sẵn sàng.
3. **Giữ nguyên quyền công khai.** Published là trạng thái nội dung learner-facing, không phải công tắc public. Không thay scope/visibility hoặc permission của `RoadMap`; các endpoint đọc Published vẫn áp dụng quyền hiện hữu.
4. **Giữ riêng sự kiện khởi tạo và Publish về sau.** Baseline AI không giả làm một lần Publish Draft sau chỉnh sửa. Thay đổi sau khi editor mở chỉ đi qua Draft/checkpoint và Publish rõ ràng theo D09/D16. Khi apply, ghi ngoại lệ tạo baseline AI cùng xác nhận mới vào DECISIONS nếu file nguồn có trong checkout.
5. **Duy trì ghi nhất quán.** Tận dụng transaction boundary hiện có cho thao tác tạo và xác minh rollback bao phủ `RoadMap`, Published và Draft trong cấu hình Mongo thử. Nếu ghi bất kỳ snapshot nào thất bại, không trả Create thành công và không để lại roadmap thiếu trạng thái; tiếp tục giữ đúng xử lý quota hiện có.

## Risks / Trade-offs

- `RoadmapDraft` còn được dùng làm đầu vào khởi tạo phiên realtime; cần kiểm tra editor/Hocuspocus đọc Draft vừa tạo thay vì ghi đè bằng graph cũ từ `RoadMap`.
- Mongo transaction phụ thuộc cấu hình replica set và transaction manager. Xác minh rollback trên môi trường thử; không dùng dữ liệu production để kiểm chứng.
- Tạo Published baseline có thể làm roadmap đọc được với những người đã được cấp quyền trong request. Đây là hệ quả của quyền hiện tại, không phải công khai; scenario phải xác nhận quyền không được mở rộng.
- Nếu transaction hiện tại không bao phủ mọi thao tác trong import AI, cần điều chỉnh ranh giới/compensation trước khi báo thành công; không đưa ra response thành công với Published hoặc Draft thiếu.
