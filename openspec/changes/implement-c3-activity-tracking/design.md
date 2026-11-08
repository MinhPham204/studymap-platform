# Design

> **Đối chiếu 07/11/2026:** Phần evidence tài liệu/video của change này phản ánh mã C3 trên `origin/vutran`, chưa hiện diện trong checkout `TuanKit`. D05 đã được chủ dự án chốt lại tại `docs/implementation-plan/DECISIONS.md`: PDF/reader cần `reachedEndAt` và thao tác xác nhận; DOCX/link ngoài tự xác nhận với loại bằng chứng riêng; học nhiều session và khôi phục vị trí. D04 cũng chỉ cho nguồn HTML5 đo được làm Video Gate, không dùng YouTube/iframe. Change `a5-activity-tracking-video-quiz-gate` chịu trách nhiệm tích hợp hợp đồng mới với Published hiện hành. Các mô tả 30 giây/YouTube/version-bound bên dưới là bối cảnh thiết kế C3 cũ, không còn là tiêu chí nghiệm thu A5.

## Context

Xem proposal và hợp đồng C2 trong `docs/roadmap-service/API.md`. C2 có snapshot typed và LearningScope, engine quiz/flashcard/assignment, lịch và enrollment checks. Chưa có resource state hoặc heartbeat theo scope. C3 dùng D01/D02/D04/D05/D11 do người dùng chốt trong phiên 29/10/2026; mô tả phase cũ về assignment chờ chấm không hoàn thành đã bị quyết định mới thay thế.

## Goals / Non-Goals

Một kết quả: tiến độ và dữ kiện học có thể kiểm chứng theo allocation/version. C4 tổng hợp nhiều học sinh và C5 scheduler là change riêng sau đó. Không triển khai Community, không nhận DONE tự khai hoặc migrate kết quả ngoài lớp.

## Decisions

- Kế hoạch Activity riêng theo allocation/version, chủ lớp cấu hình bắt buộc và gắn assignment vào node thật. Định danh nguồn lấy từ snapshot; không nhận URL/nội dung tùy ý qua learner APIs. Kế hoạch chưa cấu hình hiển thị chưa sẵn sàng, không tự gán mọi Activity là bắt buộc.
- Quiz/assignment/flashcard dùng collection và engine đang có. Thêm REJECTED cho assignment. Giữ PENDING riêng với hoàn thành hoạt động; reject thu hồi trạng thái hoàn thành, nộp lại trở về PENDING. Completion dùng score >=50 và highest, không nhận trạng thái pass từ client.
- Cờ requiredBeforeSubmit trên câu hỏi được snapshot và kiểm tra server khi submit; yêu cầu cấp node chỉ nằm trên Activity.
- Dữ kiện mở/xác nhận được giữ riêng. API xác nhận tài liệu yêu cầu >=30 giây đọc hợp lệ được backend ghi nhận; UI phải chờ kết quả server.
- Heartbeat dùng timestamp server, eventId chống trùng, cursor tuần tự theo người học để khoảng giữa hai context không được cộng vào cả hai. Không nhận duration tự khai. Khoảng không tương tác quá 2 phút không tính. Không coi heartbeat là bằng chứng hiểu bài.
- Video giữ hợp các đoạn phát trong phiên bản; đo bằng player của nội dung. Backend giới hạn bước tiến theo thời gian đã trôi và tốc độ phát, bước seek không được cộng. Các quiz liên quan phải kiểm tra gate cả trên API lớp lẫn đường legacy truy cập scoped attempt.
- Giữ guard 410/403 cho bulk/manual DONE. Tiến độ chỉ đếm node học có Activity; NO_TOPIC_NODE/edge không tham gia. Mẫu số 0 trả EMPTY/0, không chứng nhận hoàn thành.

## Risks / Trade-offs

- Client giả tương tác: server không tin duration hoặc DONE, chỉ chấp nhận khoảng trong giới hạn thời gian thực; đo thời gian không chứng minh hiểu bài.
- Nhiều tab/đổi lớp: cursor người học cấp toàn cục, eventId unique và thứ tự server; không cộng thời gian khoảng chuyển context.
- Nguồn không có player đo được: hiển thị chưa hỗ trợ/chưa đủ bằng chứng, không bỏ qua gate. Không tự đổi quyết định nguồn video ngoài phạm vi hiện hữu.
- Writer lỗi giữa các bước: giữ event identity để tránh cộng đôi; không ưu tiên tăng thời gian khi chưa có bằng chứng đầy đủ.

## Migration Plan

Collections mới không backfill DONE cũ. Backend và UI dùng cùng hợp đồng trong service/frontend hiện hữu. Test ghi DB chỉ dùng database kiểm thử đã xác định của nhóm; không dựng stack/container/realm riêng cho C. Nghiệm thu luồng chung dùng nội dung tạo qua editor/learning hiện hữu, không seed DB thay luồng A/B. Không chạy migration dữ liệu thật.
