# Community 4.1 — kiểm thử stack local 07/11/2026

Owner B; reviewer A/C chưa thực hiện. Change add-community-topics-and-posts. Người dùng đã cho phép stack local và impersonation teacher-test/student-test; OAuth/PKCE, token chỉ trong bộ nhớ. Không đổi mật khẩu/role; không seed/migration, không sửa nhóm 5, không dọn fixture b4-test-.

## Kết quả

PASS các kịch bản Community 4.1 qua gateway localhost:8090: teacher tạo topic Trở thành Backend Engineer; student hỏi không roadmap; teacher trả lời; replyCount=1; student tạo topic 403; teacher xóa bài student 403; POST không token 401; nguồn private 400; nguồn public AVAILABLE; chuyển private trả UNAVAILABLE không name/description.

Rebuild roadmap-service PASS (community-local-rebuild.log tại repo tổng). Container healthy sau khi Claude bổ sung package repository trong MongoConfig.java; giữ nguyên thay đổi đó. Frontend Vite chạy tại 127.0.0.1:5173, GET /community HTTP 200. **NOT RUN: browser UI E2E**; không coi HTTP 200 frontend là nghiệm thu thao tác giao diện.

## Từng lời gọi (lượt chính và phần kiểm nguồn tiếp nối)

| Lời gọi | HTTP | Kiểm tra |
| --- | --- | --- |
| POST /learning/api/v1/community/topics | 401 | No token POST rejected |
| POST /learning/api/v1/community/topics | 200 | Teacher creates topic |
| POST /learning/api/v1/community/topics | 403 | Student cannot create topic |
| POST /learning/api/v1/community/topics/6aeedd31611368f4bf7c2daa/posts | 200 | Student question without roadmap |
| POST /learning/api/v1/community/posts/6aeedd31611368f4bf7c2dab/replies | 200 | Teacher replies |
| GET /learning/api/v1/community/posts/6aeedd31611368f4bf7c2dab | 200 | Reply count reflects teacher reply |
| DELETE /learning/api/v1/community/posts/6aeedd31611368f4bf7c2dab | 403 | Teacher cannot delete student post |
| GET /api/roadmap-category | 200 | Read existing roadmap categories |
| POST /api/roadmap | 402 | Create dedicated private test roadmap |
| GET /api/roadmap/my-roadmap?page=1&size=100 | 200 | Read local teacher test roadmaps |
| POST /learning/api/v1/community/topics/6aeedd31611368f4bf7c2daa/posts | 400 | Private roadmap source rejected |
| PATCH /api/roadmap/local-accounts-v1-d32b463f-teacher-draft/scope?scope=PUBLIC | 200 | Temporarily make local draft fixture public |
| POST /learning/api/v1/community/topics/6aeedd31611368f4bf7c2daa/posts | 200 | Attach public roadmap |
| PATCH /api/roadmap/local-accounts-v1-d32b463f-teacher-draft/scope?scope=GROUP | 200 | Restore local fixture private scope |
| GET /learning/api/v1/community/posts/6aeedd69611368f4bf7c2dad | 200 | Read source after becoming private |

POST tạo roadmap thử mới bị 400/code1010 ở lượt đầu (thiếu category); sau bổ sung category hợp lệ bị 402/code1025 do quota. Hai lỗi chuẩn bị này không phải lỗi API Community, không sửa quota. Vì vậy dùng fixture local teacher-draft để thử chuyển scope; không sửa nội dung và đã khôi phục GROUP. Không chạy lại kịch bản tạo topic sau phần kiểm nguồn.

Nguồn fixture: local-accounts-v1-d32b463f-teacher-draft, scope gốc GROUP; chuyển PUBLIC rồi trả GROUP bằng API. Preview AVAILABLE chỉ có roadmapId/status/name/description; UNAVAILABLE chỉ có roadmapId/status.

## Dữ liệu thử đã tạo, còn giữ

| Collection | ID |
| --- | --- |
| CommunityTopic | 6aeedd0b611368f4bf7c2da7 |
| CommunityPost | 6aeedd0b611368f4bf7c2da8 |
| CommunityReply | 6aeedd0b611368f4bf7c2da9 |
| CommunityTopic | 6aeedd31611368f4bf7c2daa |
| CommunityPost | 6aeedd31611368f4bf7c2dab |
| CommunityReply | 6aeedd31611368f4bf7c2dac |
| CommunityPost | 6aeedd69611368f4bf7c2dad |

Lượt đầu tạo một topic/post/reply trước khi bị thiếu category; lượt tiếp tạo một topic/post/reply và một post có nguồn. Tổng cộng 2 topic, 3 post, 2 reply. Không có roadmap mới được tạo thành công. Không tự xóa dữ liệu; topic chưa có API xóa trong phạm vi design.

## Lệnh

- PASS: docker compose --env-file .env.local-runtime -f docker-compose.yml -f docker-compose.local.yml up -d --no-deps --build roadmap-service (đã chạy ở lượt trước).
- PASS: npm.cmd run dev -- --host 127.0.0.1; frontend HTTP 200 ở lượt này.
- PASS các kịch bản Community: node openspec/changes/add-community-topics-and-posts/local-community-check.cjs (phần Community đầu), tiếp node openspec/changes/add-community-topics-and-posts/local-community-source-check.cjs (nguồn); xem JSON evidence. Script tạo roadmap riêng kết thúc FAIL ở bước chuẩn bị quota; không gọi đó là một lệnh toàn phần PASS.
- Helper local-community-auth.cjs cần phiên kcadm local còn hạn; không lưu token vào artifact. Các script ghi dữ liệu local: không tự chạy lại hoặc chạy trên môi trường khác.

Giới hạn: chưa kiểm E2E trình duyệt, khách đọc thuộc nhóm 5; chưa có review A/C. Lỗi nền frontend không được sửa trong task này.