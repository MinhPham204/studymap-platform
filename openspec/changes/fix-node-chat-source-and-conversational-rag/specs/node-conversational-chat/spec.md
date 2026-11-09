# Spec Delta

## Purpose

Chatbot node dùng nguồn có quyền từ roadmap-service và lịch sử đúng hội thoại để truy xuất nội dung liên quan cho câu hỏi nối tiếp, không phụ thuộc bản sao Mongo AI hoặc ghi nhận lỗi như câu trả lời hợp lệ.

## ADDED Requirements

### Requirement: Authoritative authorized source
Chat SHALL lấy nguồn qua read-only API bằng JWT, bảo vệ legacy owner/VIEW/EDIT/PUBLIC và deleted; không mở quyền vì TEACHER hoặc fallback Mongo AI. Session SHALL thuộc người gọi, active, đúng node/scope trước model/ghi messages.

#### Scenario: Newly created node
- **WHEN** node chỉ tồn tại trong roadmap-service và người gọi có quyền đọc
- **THEN** chatbot lấy đúng nội dung API, không cần copy vào roadmap_ai

#### Scenario: Forbidden source or session
- **WHEN** session người khác, node khác hoặc roadmap private ngoài quyền
- **THEN** từ chối trước model và ghi prompt/answer, không trả nguồn riêng tư

### Requirement: Conversational retrieval
Chat SHALL dùng recent history đúng session/user/roadmap/node/revision để viết câu nối tiếp thành standalone query trước retrieval; original question SHALL được giữ. History SHALL không tự trở thành chứng cứ ngoài nguồn.

#### Scenario: Follow-up question
- **WHEN** user hỏi HashMap rồi hỏi cho ví dụ về cái đó
- **THEN** query truy xuất có chủ đề HashMap từ history và câu trả lời dùng tài liệu đúng nguồn, không từ chối chỉ do query mơ hồ ban đầu

#### Scenario: Different context
- **WHEN** user, roadmap, node, session hoặc revision đổi
- **THEN** không dùng memory của context khác, không tự backfill history legacy thiếu binding

### Requirement: Current bounded retrieval
Vector retrieval SHALL lọc roadmap/node/revision và từ chối metadata không khớp. Không có vector hiện hành SHALL fallback chunks từ source API đã cấp quyền với budget, không ghi/reindex DB trong request.

#### Scenario: Missing stale or failed vector index
- **WHEN** index thiếu, legacy thiếu revision hoặc store lỗi
- **THEN** chỉ dùng tài liệu API hiện hành, không dùng stale/foreign chunks hoặc generic knowledge để giả grounded answer

#### Scenario: Empty or outside source
- **WHEN** source rỗng hoặc câu hỏi không được nội dung nguồn hỗ trợ
- **THEN** rỗng không gọi provider; ngoài nguồn giữ chính sách không bịa câu trả lời

### Requirement: Safe failures and source recheck
Chat SHALL recheck source/quyền trước persist/return sau generation, map errors an toàn. Provider/source/rewrite failure SHALL không được lưu như chat answer thành công.

#### Scenario: Source changes during generation
- **WHEN** revision đổi hoặc quyền mất trong lúc model chạy
- **THEN** báo lỗi, không persist pair hoặc trả câu trả lời như nguồn hiện hành

#### Scenario: Provider or API unavailable
- **WHEN** API timeout/schema sai hoặc model/rewrite lỗi
- **THEN** HTTP error có mã an toàn, không raw secret/prompt/body upstream và không ghi prompt lỗi sớm
