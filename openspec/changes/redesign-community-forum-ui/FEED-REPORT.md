# Nhóm 3 — đối chiếu dữ liệu và giới hạn

CommunityFeed dùng GET topics thật cho chips/Topic selector; GET /posts sort=recent,page,size20 với topicId/type được chọn cho danh sách. Filter reset page1, một pager; route topic cũ khởi tạo bộ lọc tương ứng. TopicList của tab Discussions dùng cùng component, tab Roadmaps giữ nguyên.

Most replied gọi riêng GET /posts?sort=replies&page=1&size=5 toàn Community, không mang topic/type bộ lọc chính. Mỗi vùng có loading/empty/error/Retry; effect cleanup bỏ response cũ. Tạo bài thành công refresh danh sách và sidebar. Guidelines là text tĩnh English, không link quy chế giả. Không có dữ liệu Stitch trong runtime.

Hàng danh sách chỉ render title/author/topic/time/source chip/replyCount bằng text và Link. Không render body hoặc gọi CommunityBody/HTML sanitizer cho hàng feed. Nguồn UNAVAILABLE không render name/description kể cả payload có chúng. Avatar một tint semantic, title clamp2, chữ phụ foreground-muted, layout một cột ở viewport nhỏ. Không sửa Navbar/footer.

Giới hạn nguồn giữ nguyên: tối đa50 truy vấn roadmap/trang chính; sidebar5 thêm tối đa5 truy vấn nguồn. Không có tối ưu N+1 nguồn trong nhóm3. Chưa kiểm index/query performance Mongo thật.

Nút New post hiện mở composer text hiện có để giữ luồng API; modal rich text720px thuộc5.1 chưa làm. Không coi nhóm3 là đã hoàn thành form thiết kế. Browser visual/a11y/theme smoke NOT RUN, unit/build không là nghiệm thu giao diện thật.

Kiểm chứng: client6 test; feed10 test (text-only/role/filter/page/reset/global top5/sidebar error/retry/stale/source privacy/create topic/create post refresh); component/renderer/topic/page cũ39 test. Tổng55 test PASS. Lint0 lỗi/14 cảnh báo nền; build PASS. Type-check104 lỗi nền ngoài Community,0 lỗi Community ở lần kiểm cuối (community-group3-types-final.log).

Cập nhật sau5.1/R2: New post đã mở modal TipTap720px, Image/Images ẩn; tab URL/UTC helper/header và nhãn được cập nhật, xem HANDOFF. Mô tả composer text ở trên là checkpoint nhóm3 cũ.
