# Sửa lỗi review Community trong task 4.1 — 07/11/2026

Phạm vi: chỉ CommunityService/test, PostComposer/trang sửa/test và artifacts của change add-community-topics-and-posts. Giữ nguyên dòng com.techmap.learning.community trong MongoConfig.java do Claude thêm. Không commit, không sửa bảo mật nhóm5 hoặc dữ liệu b4-test-.

## Thay đổi

- editPost/deletePost dùng updateFirst theo ID và deleted=false; chỉ set các trường cần đổi, tuyệt đối không ghi reply_count. editPost đọc lại bài sau update để trả bộ đếm hiện tại.
- createPost luôn kiểm nguồn public; editPost chỉ kiểm khi ID nguồn mới khác ID đang lưu. Giữ nguồn đã private vẫn sửa được tiêu đề/nội dung.
- PUT sourceRoadmapId vắng hoặc null giữ nguyên; chuỗi rỗng gỡ; ID khác đổi nguồn sau kiểm public. Composer và trang sửa bỏ trường khi không đổi, gửi chuỗi rỗng khi chọn No roadmap hoặc bấm Remove source.
- Design D4/D6 và spec được cập nhật theo quyết định người dùng; không đổi quyết định khác.

## Kiểm chứng đã chạy

| Lệnh / kiểm tra | Kết quả |
| --- | --- |
| mvnw.cmd -Dtest=CommunityServiceTest,CommunityControllerTest test | PASS 31 test: service23, controller8 |
| Đột biến tạm thay cả hai partial update bằng posts.save(p), chạy hai test captor | FAIL đúng kỳ vọng: 2 test, 2 failure Wanted but not invoked, 0 error; khôi phục chính xác bytes file trong finally |
| mvnw.cmd -Dtest=com/techmap/learning/**/*Test test sau khôi phục | PASS 266 test, 0 failure/error, 3 skipped |
| Vitest CommunityComponents, CommunityPages, community.service | PASS 18 test (7 component, 8 trang, 3 client) |
| ESLint riêng bốn file frontend sửa | PASS 0 lỗi |
| npm.cmd run build | PASS |
| npm.cmd run type-check | FAIL nền: 104 lỗi ngoài Community, 0 lỗi Community |
| openspec.cmd validate add-community-topics-and-posts --strict --no-interactive | PASS |

Lần unit đầu có hai lỗi assertion do gọi BSON toJson trên LocalDateTime; đã sửa cách kiểm Update, chạy lại PASS. Lần validate đầu cảnh báo requirement quá dài; đã tách requirement đúng nội dung và validate lại PASS. Không sửa baseline contextLoads/EmbeddingPendingStreamRecoveryTest/AuthBootstrap hoặc lỗi type-check ngoài change.

## Giới hạn giữ nguyên

Mỗi bài có nguồn trong danh sách tra roadmap một lần: tối đa 50 truy vấn roadmap/trang, chưa tối ưu theo yêu cầu. Không tính truy vấn topic và danh sách bài vào con số này. Browser UI E2E và review A/C chưa thực hiện trong lượt này.
## Kiểm chứng stack 4.1 sau rebuild

PASS: rebuild riêng roadmap-service bằng Compose local, container healthy. Không ghi đè MongoConfig.java. Qua gateway localhost:8090 với student-test: tạo một bài thử, đăng 3 reply, xóa mềm 1. Đọc lại API replyCount=2; đối chiếu Mongo trực tiếp (findOne/countDocuments, không ghi DB):

| Thời điểm | Mongo reply_count | Reply deleted=false |
| --- | --- | --- |
| after delete | 2 | 2 |
| after title edit | 2 | 2 |

Sau sửa tiêu đề API vẫn replyCount=2 và Mongo vẫn2. Kiểm thử ID/reply_count trên Mongo thật đã đạt, không chỉ mock.

PUT bài test có nguồn đã private: bỏ sourceRoadmapId PASS; gửi null PASS; gửi cùng ID private PASS (giữ nguồn, trả UNAVAILABLE). Đổi sang nguồn private khác HTTP400/code1001. Gửi chuỗi rỗng PASS và nguồn bị gỡ. Bài test có sẵn đã sửa: 6aeedd69611368f4bf7c2dad. Không đổi scope/nội dung roadmap fixture trong lượt review này.

Helper đầu đọc BSON Long như JavaScript number nên kiểm so sánh bị FAIL dù Mongo đã có low=2/high=0. Helper tiếp nối chỉ GET/PUT chuyển Long qua Number(value.toString()), đọc lại dữ liệu cũ và sửa bài, không tạo/xóa thêm reply. Cả hai mốc Mongo và API đã PASS. Evidence: local-community-review-results.json. Lệnh tiếp nối: node openspec/changes/add-community-topics-and-posts/local-community-review-resume.cjs (PASS). Không tự chạy lại các script ghi dữ liệu; cần môi trường local/tài khoản test đã được cho phép.

Dữ liệu thử mới còn giữ (một reply đã xóa mềm, hai reply hoạt động):

| Collection | ID |
| --- | --- |
| CommunityPost | 6aeee846920bdae7bb9b9262 |
| CommunityReply | 6aeee846920bdae7bb9b9263 |
| CommunityReply | 6aeee846920bdae7bb9b9264 |
| CommunityReply | 6aeee846920bdae7bb9b9265 |

Không xóa dữ liệu khác, không seed/migration. Giới hạn50 truy vấn roadmap/trang giữ nguyên. Nhóm5/bảo mật và browser UI E2E vẫn ngoài lượt này; chưa có review A/C.