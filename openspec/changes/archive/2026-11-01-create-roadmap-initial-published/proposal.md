# Proposal

## Why

`Create New Roadmap` hiện chỉ ghi `RoadMap`; editor tạo Draft khi đọc, còn `GET /published` trả 1039. Luồng Publish trên frontend lại đọc Published trước khi gửi POST, nên roadmap mới không thể xuất bản lần đầu. Chủ dự án đã chọn cho phép roadmap trống là Published ban đầu để mở lại được ngay sau Create.

## What Changes

- Create thủ công ghi `RoadMap`, `RoadmapPublishedCurrent` ban đầu và `RoadmapDraft` trong cùng giao dịch MongoDB, cùng `roadmapId`; chỉ trả thành công khi cả ba đã ghi.
- Published ban đầu là snapshot rỗng về graph nhưng giữ metadata/category và publish identity nhất quán; Draft có baseline trỏ tới snapshot đó.
- Publish tiếp theo vẫn là thao tác chủ động từ checkpoint bền vững; frontend mở lại và preflight Publish dùng Published vừa tạo.
- Thất bại ở bất kỳ bước ghi nào phải rollback, không phát thông báo chia sẻ trước khi commit; kiểm tra cả trường hợp lỗi sau commit ở kênh thông báo.

## Capabilities

### New Capabilities

Không có.

### Modified Capabilities

- `roadmap-versioned-publishing`: bổ sung trạng thái Published khởi tạo cùng roadmap và Draft trong giao dịch Create; Publish thủ công vẫn áp dụng cho mọi cập nhật về sau.

## Impact

Owner chính A, nhóm A1/F05; reviewer C và consumer B/C khi hợp đồng Published ảnh hưởng luồng học/lớp. Repo dự kiến: `roadmap-service`, `memap-frontend`; OpenSpec ở repo tổng. Tái sử dụng `RoadmapPublishedCurrent`, `RoadmapDraft`, MongoTransactionManager và API Published hiện có. Sửa create flow và Publish preflight; bổ sung kiểm chứng transaction, identity, quyền, reload. Phụ thuộc hợp đồng F05 và change `a1-realtime-draft-publish` đã archive. D09 hiện ghi Publish thủ công: quyết định mới của chủ dự án chỉ miễn trừ snapshot Published trống khi Create, cần cập nhật quyết định/hợp đồng trước apply. D15 legacy migration vẫn OPEN, ngoài phạm vi change này.
