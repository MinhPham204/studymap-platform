# Proposal

## Why

`payment-service` đã có ví credit, sổ giao dịch, cấp credit FREE hằng tháng, mua thêm credit và API nội bộ `POST /api/v1/internal/credits/consume`. Tuy vậy chưa luồng AI nào gọi API này. Sinh lộ trình, sinh nội dung node và sinh knowledge check đều chạy LLM mà không kiểm tra hay trừ credit. Chatbot node cũng không có hạn mức nào. Nhóm đã bán gói và credit nhưng chưa thu phí, còn chi phí LLM thì không có giới hạn.

## What Changes

- Tác vụ AI **tạo nội dung** do giáo viên khởi chạy sẽ **trừ credit trước khi gọi LLM** và hoàn lại khi tác vụ thất bại. Các tác vụ gồm: sinh lộ trình, sinh nội dung node, sinh knowledge check, cùng tóm tắt node và quiz cấp lộ trình (hai endpoint cũ, hiện chưa màn hình nào gọi).
- `payment-service` bổ sung API nội bộ **hoàn credit**, idempotent, trả credit về đúng các grant đã bị trừ.
- **Chatbot node không trừ credit.** Mỗi người dùng có **hạn mức lượt hỏi theo ngày**, cấu hình theo vai trò (STUDENT, TEACHER). Lượt hỏi thất bại không bị tính.
- Frontend hiển thị chi phí credit trước khi chạy tác vụ, xử lý lỗi thiếu credit (402) và hết lượt hỏi (429), đồng thời hiển thị số lượt còn lại.
- Sự kiện `roadmap.generation.completed` **không** được dùng để trừ credit. Hạn mức `ROADMAP`/`UPLOAD` theo gói giữ nguyên.

Giả định ghi nhận (có thể đổi bằng cấu hình, không đổi spec):
- Bảng giá credit theo tác vụ và hạn mức lượt hỏi theo ngày là **cấu hình**, giá trị cụ thể **chưa chốt** (xem "Quyết định còn OPEN").
- Giáo viên dùng chatbot cũng chỉ bị giới hạn lượt theo ngày, không bị trừ credit.
- Tác vụ thất bại được hoàn 100% credit đã trừ.

## Capabilities

### New Capabilities
- `ai-credit-metering`: quy tắc tính, trừ và hoàn credit cho các tác vụ AI tạo nội dung. Bao gồm API hoàn credit nội bộ và hành vi khi thiếu credit hoặc payment-service không phản hồi.
- `ai-chat-daily-limit`: hạn mức lượt hỏi chatbot node theo người dùng, theo ngày và theo vai trò; cách đếm, đặt lại và báo số lượt còn lại.

### Modified Capabilities
Không có. Main specs chưa có capability về credit hay chatbot. Spec `credit-entitlement-ledger` của change `payos-payment-integration` (chưa archive) có yêu cầu "AI chỉ bị giới hạn bởi credit". Change này **giữ nguyên** yêu cầu đó cho tác vụ tạo nội dung. Chatbot không trừ credit nên hạn mức lượt hỏi không mâu thuẫn với yêu cầu "không áp quota `aiGenerationsPerMonth` theo gói". Khi archive hai change cần đối chiếu lại câu chữ.

## Impact

- **Task nhóm:** không thuộc A1–C6, là hạ tầng payment/AI. Liên quan B1 (sinh knowledge check) và chatbot node trong My Learning. Owner chính: **B**. Reviewer: **A** (theo vai trò A review B; luồng sinh lộ trình và nội dung node nằm trong editor của A). C không bị ảnh hưởng.
- **Repo bị tác động:**
  - `payment-service`: thêm endpoint hoàn credit nội bộ và test.
  - `roadmap-ai-service`: thêm client gọi payment, bộ chặn credit cho các tác vụ tạo nội dung, hoàn credit khi job thất bại, hạn mức chat bằng Redis, mã lỗi mới.
  - `roadmap-service`: ánh xạ lỗi thiếu credit từ AI service sang response knowledge check.
  - `memap-frontend`: hiển thị chi phí, xử lý 402/429, hiển thị lượt chat còn lại.
- **Tái sử dụng:** API consume (đã idempotent theo `referenceId`, trả 402 `INSUFFICIENT_CREDITS`), bảng allocation theo grant, `TransactionType.REFUND`, Redis sẵn có trong ai-service, JWT giáo viên đã được chuyển tiếp sang `/internal/knowledge-check/generate`, cách xử lý 402 có sẵn ở `CreateRoadmapForm`.
- **Hợp đồng nội bộ mới:** `POST /api/v1/internal/credits/refund` (payment ← ai-service). ai-service cần biến cấu hình URL payment và internal key (chỉ ghi tên biến).
- **Phụ thuộc:** các change payment đã xong (`payos-payment-integration`, `integrate-stripe-sandbox-subscription`), `limit-ai-generation-counts` (số mục mỗi lần sinh knowledge check).
- **Quyết định còn OPEN (chủ dự án chốt, không chặn phần code):** giá credit của từng tác vụ; hạn mức lượt hỏi/ngày cho STUDENT và TEACHER; giá knowledge check có tính theo số câu hay không. Code đọc các giá trị này từ cấu hình. Giá trị mặc định khi demo chỉ là tạm thời và phải ghi rõ như vậy.
- **Ngoài phạm vi:** hạn mức chat theo gói hoặc theo lớp, bán gói cho học sinh, trang thống kê dùng AI, đổi luồng mua credit, xử lý credit cho dữ liệu đã sinh trước change này.
