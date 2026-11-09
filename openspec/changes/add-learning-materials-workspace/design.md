# Design

## Context
Owner B, reviewer A/C chưa review. Đọc frontend AGENTS/DESIGN/SKILL; dùng theme semantic/font/primitives hiện hữu. API B1 tạo một family mỗi lần generate; regenerate thay đúng family, latest chỉ một bộ nên cần list theo source.

## Goals / Non-Goals
Trang Học liệu rộng, nguồn xác thực server, hai luồng tạo tách biệt; quản lý tất cả ACTIVE draft của nguồn hiện tại. Không tổng hợp mọi roadmap tự động, không lịch sử superseded, không thay schema, B2 hay policy OPEN.

## Decisions
GET /drafts?roadmapId&nodeId&versionId tùy chọn: require teacher/owner qua source, store lọc owner + exact source/status ACTIVE, sort createdAt giảm dần. Không DB chéo hay writer mới. Danh sách theo node/phiên bản đang chọn, không gọi AI khi mở. Source revision đổi phải tải lại, không tự hợp thức bản stale.
Frontend chọn roadmap từ getMyRoadmap có phân trang, node từ getRoadmapById; chỉ lấy content server trên workspace. Link node mở tab mới sau ensureNodePersisted, không chuyển nội dung bài qua URL/storage. Query roadmapId/nodeId được xác thực server; không tin quyền từ URL. Giao diện workspace và node dùng component riêng để tránh editor inline. Tạo mới quiz chỉ MCQ/TF/SA, flashcard chỉ FLASHCARD. Bản mixed cũ sửa đầy đủ, regenerate theo nhóm gốc để không mất loại; loại của bản rỗng không suy đoán. Khi rời phần đang sửa hỏi xác nhận, beforeunload khi dirty/busy. Các thao tác async bỏ response cũ sau unmount/context đổi.

## Risks / Verification
Danh sách chỉ nguồn hiện tại, không nhận thư viện toàn hệ thống. DB/provider/E2E NOT RUN; test mocked API/React/store/MockMvc; type-check phân biệt baseline82. Không seed/migration hay gọi provider khi kiểm thử.
