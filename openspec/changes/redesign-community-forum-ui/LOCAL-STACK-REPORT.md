# Kiểm thử stack Community — 08/11/2026

Owner B; A/C chưa review. Kết quả API/storage/Mongo PASS, browser7.4 NOT RUN. Không suy HTTP200/health thành E2E. Không đổi backend runtime ở lượt này nên không rebuild lại image; service healthy trước test, tất cả request dùng gateway local8090.

Prefix: community-forum-test-1794082313920. Check PASS 125/125.

## Bằng chứng

- LOCAL-STACK-RESULTS.json: feed mọi topic/filter/type/recent/replies/size500/pages/tie trên fixture riêng, deleted/missing topic404, postdeleted,401/403, metadata;4index thật và explain cóhint cho index sort replies.
- XSS create/edit9 payload đọc trực tiếp Mongo body/body_format; PLAIN giữ nguyên, depth bị400; URL UUID/query/fragment/traversal/host/data bị loại;5img được lưu,6img400. Reply literal HTML vẫn text.
-3reply tạo dưới bài đầu, xóa1; Mongo reply_count2 trước và sau editTitle.
-PNG/JPG/WEBP thật upload FormData chỉ file, không roadmapId; fileId24hex, public access đúng MIME và byte-for-byte; bài ảnh create/edit giữ relative src trong Mongo. Retry/remove/URL editor và copy/drop/paste có test component; không gọi đó là browser E2E.
- CommunityLegacyMongoIT: Mongo/repository/service thật với body_format thiếu trong DB biệt lập community_forum_test_1794082608002, giữ PLAIN/HTML literal và không ghi bù;1test PASS.
- Sourcefixture local local-accounts-v1-d32b463f-teacher-draft: GROUP→PUBLIC→GROUP bằng API trong try/finally, đã khôi phục. Chỉ kiểm metadata; không sửa nội dung roadmap, không đụng b4-test.
- Tie timestamps chỉ điều chỉnh2post chính prefix này, Topic deleted chỉ fixture mới; inventory ởJSON. Không seed/migration hoặc sửa record khác.

## Inventory bản ghi đã tạo (giữ lại, không tự dọn)

| Database | Collection | ID |
| --- | --- | --- |
| roadmap_service | CommunityTopic | 6aef860ab86c160ec8aea0d2 |
| roadmap_service | CommunityTopic | 6aef860ab86c160ec8aea0d3 |
| roadmap_service | CommunityPost | 6aef860ab86c160ec8aea0d4 |
| roadmap_service | CommunityPost | 6aef860ab86c160ec8aea0d5 |
| roadmap_service | CommunityPost | 6aef860ab86c160ec8aea0d6 |
| roadmap_service | CommunityReply | 6aef860ab86c160ec8aea0d7 |
| roadmap_service | CommunityReply | 6aef860ab86c160ec8aea0d8 |
| roadmap_service | CommunityReply | 6aef860ab86c160ec8aea0d9 |
| roadmap_service | CommunityPost | 6aef860cb86c160ec8aea0da |
| roadmap_service | CommunityPost | 6aef860eb86c160ec8aea0db |
| roadmap_service | CommunityPost | 6aef860fb86c160ec8aea0dc |
| roadmap_service | CommunityPost | 6aef8610b86c160ec8aea0dd |
| roadmap_service | CommunityPost | 6aef8611b86c160ec8aea0de |
| roadmap_service | CommunityPost | 6aef8612b86c160ec8aea0df |
| roadmap_service | CommunityPost | 6aef8613b86c160ec8aea0e0 |
| roadmap_service | CommunityPost | 6aef8614b86c160ec8aea0e1 |
| roadmap_service | CommunityPost | 6aef8615b86c160ec8aea0e2 |
| roadmap_service | CommunityPost | 6aef8615b86c160ec8aea0e3 |
| roadmap_service | file_metadata | 6aef861702b495ed44bf824c |
| roadmap_service | file_metadata | 6aef861702b495ed44bf824d |
| roadmap_service | file_metadata | 6aef861702b495ed44bf824e |
| roadmap_service | CommunityPost | 6aef8617b86c160ec8aea0e4 |
| roadmap_service | CommunityPost | 6aef86a8b86c160ec8aea0e5 |
| roadmap_service | CommunityTopic | 6aef86a8b86c160ec8aea0e6 |
| roadmap_service | CommunityPost | 6aef86a8b86c160ec8aea0e7 |
| roadmap_service | CommunityPost | 6aef86a8b86c160ec8aea0e8 |
| roadmap_service | CommunityPost | 6aef8780b86c160ec8aea0e9 |
| roadmap_service | CommunityPost | 6aef8781b86c160ec8aea0ea |
| roadmap_service | CommunityReply | 6aef8785b86c160ec8aea0eb |
| community_forum_test_1794082608002 | CommunityTopic | 6aef873043b01dd8e21d373c |
| community_forum_test_1794082608002 | CommunityPost | 6aef873043b01dd8e21d373d |

Tổng 31 record/file. Một post và một reply của fixture chính đã xóa mềm, một topic fixture bị đánh deleted để thử404. File không tự xóa;3file hiện có tham chiếu trong bài ảnh/giới hạn. Không tạo dữ liệu qua browser.

## Lệnh

node openspec/changes/redesign-community-forum-ui/local-forum-stack.cjs; local-forum-extra.cjs; local-forum-limits.cjs: PASS (helper login cần phiên kcadm local còn hạn; token chỉ RAM).
roadmap-service: ./mvnw.cmd -Dtest=CommunityLegacyMongoIT test: PASS1 test. Fulllearning:341test,0failure/error,3skipped. Frontend full:356test/352PASS/4FAIL nền AuthBootstrap; Community110PASS.

Lỗi helper đã sửa: cached admin token hết hạn (làm mới local không in secret), response401 không JSON (helper đọc text trướcparse). Hai lượt helper lỗi chưa tạo record. Python alias không có; PNG/JPEG fixture tạo bằngSystem.Drawing, WebP nhỏ hợp lệ đã mở kiểm tra. Không sửa app/storage để vượt test.
