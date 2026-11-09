# Proposal

## Why

Node chatbot đọc bản sao roadmap_ai nên node mới không tồn tại trả 500. RAG dùng câu hỏi mới nhất không làm rõ câu nối tiếp; history hiển thị không bảo đảm retrieval đúng chủ đề.

## What Changes

- Owner B, reviewer A nguồn/CT-01 và C quyền; bugfix hỗ trợ node learning/B1, không đóng B1 hoặc F03. Người dùng cho phép tạo artifacts và triển khai sửa, không gọi provider thật/ghi DB/commit/push.
- Bổ sung read-only node chat source API roadmap-service, JWT và quyền đọc legacy hiện hữu; không dùng endpoint detail vốn có tracking writes.
- CHAT dùng source API thay Mongo AI, kiểm tra owner/node/scope/active của session trước các tác vụ. Giữ GENERATE/summary/ingest legacy ngoài phạm vi.
- Conversational RAG dùng recent memory viết lại follow-up trước vector search, giới hạn đúng roadmap/node/revision. Vector thiếu revision hoặc chưa có được thay bằng các đoạn nguồn API hiện hành, không copy/reindex DB trong task.
- Cô lập memory theo user/roadmap/node/session/revision, kiểm tra lại nguồn trước lưu trả kết quả, không persist prompt lỗi sớm. Không auto nhập history legacy thiếu binding sang memory mới.
- Unit/controller/HTTP/model/vector stubs, kiểm chứng chuỗi hai câu hỏi và từ chối ngoài nguồn; docs cấu hình/giới hạn.

## Capabilities

### New Capabilities

- `node-conversational-chat`: nguồn hiện hành được cấp quyền và truy xuất câu hỏi nối tiếp bằng lịch sử.

### Modified Capabilities

Không đổi main spec hiện hữu hoặc lifecycle B1/Published.

## Impact

roadmap-service, roadmap-ai-service, memap-frontend (timeout NODE+CHAT riêng), docs, OpenSpec root. Không dependency/migration/DB write/provider thật/deploy hoặc thay frontend API schema hiện tại. Không thay Dxx/ngưỡng completion hoặc cấp quyền đọc Draft theo lớp tương lai; endpoint theo quyền đọc roadmap legacy hiện có. Không tự xóa bản sao Mongo hay thay các writer/ingest khác.
