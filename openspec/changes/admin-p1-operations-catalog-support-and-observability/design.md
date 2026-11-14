# Design

## Context

Xem `proposal.md` và các delta specs. `payment-service` hiện đọc catalog từ `PlanCatalogProperties`/adapter, đã lưu snapshot vào order và có `REVIEW_REQUIRED`, ledger theo nguồn. Profile P0 có audit account riêng. Admin dashboard hiện gọi count teacher/student. Roadmap và Storage sở hữu dữ liệu/quyền tương ứng; `learning-file-access` đã xác định quyền file theo tham chiếu. PayOS change 32/32 task nhưng chưa có bằng chứng go-live; không coi checkbox là hợp đồng production đã ổn định.

## Goals / Non-Goals

**Goals:** API admin có phân trang, quyền backend và DTO hạn chế; catalog versioned không đổi order cũ; các nguồn dữ liệu vận hành truy vết được; dashboard suy ra từ nguồn sở hữu; UI cùng design system.

**Non-Goals:** đổi workflow refund, can thiệp payment fulfillment thủ công, quyền private content mặc định, xóa file tự động, truy cập database chéo hoặc tạo microservice vận hành mới.

## Decisions

1. **Catalog do Payment sở hữu.** Đối chiếu `PlanCatalogProperties`, public catalog DTO, order snapshot và unique/index hiện có trước khi viết API mutation. Lưu phiên bản catalog trong Mongo của Payment, có active flag, validation và optimistic concurrency; phiên bản có hiệu lực ngay khi admin công bố theo quyết định 07/11/2026. Giữ cấu hình làm fallback chỉ trong giai đoạn chuyển đổi được kiểm soát. Public GET và create-order cùng đọc phiên bản hiệu lực. Order giữ snapshot, không tham chiếu lại giá hiện tại khi reconcile. Phương án sửa file cấu hình thủ công không đáp ứng lịch sử/actor và bật tắt tức thời.
2. **Support case tách khỏi giao dịch tài chính.** Payment cung cấp read APIs cho order/payment/subscription/credit ledger và case assignment/note/outcome. Theo quyết định 07/11/2026, case không sửa payment status, grant hoặc balance. Mọi hành động tài chính cần contract riêng. Tránh cấp quyền write rộng cho admin UI.
3. **Metadata roadmap do Roadmap sở hữu.** Roadmap cung cấp API admin liệt kê metadata với filter owner/visibility/Draft/Published/updatedAt, không gửi node/file private theo quyết định 07/11/2026. Quyền mở nội dung private cần change/chính sách riêng. Frontend role chỉ điều khiển affordance, backend quyết định truy cập. Quyền file tiếp tục theo Roadmap/Storage `learning-file-access`.
4. **Giám sát storage qua service sở hữu.** Storage trả usage/quota đúng phép tính đang được quota enforcement dùng, tình trạng metadata/file và mốc quét; phần theo roadmap chỉ là phân bổ tham khảo nếu file dùng chung. Roadmap cung cấp tham chiếu Draft/Published/evidence qua hợp đồng nội bộ được quyền. Candidate mồ côi chỉ khi cả ba nguồn không còn tham chiếu; nếu nguồn không xác minh được thì trả `UNKNOWN`, không gọi là mồ côi. Quét read-only theo cursor/batch, không xóa.
5. **Dashboard tổng hợp theo nguồn.** Profile, Payment, Roadmap, Storage và nguồn background jobs có dữ liệu bền vững công bố endpoint metrics admin dạng count/asOf/status. Nếu job chưa có nguồn bền vững, khối lỗi hiện `UNAVAILABLE` thay vì số 0 giả. Admin frontend tải các khối độc lập; chỉ số và drill-down dùng cùng filter contract. Không lấy dữ liệu từ trang đầu của list.
6. **Audit do writer sở hữu, tra cứu qua projection.** Mỗi service ghi audit trong cùng transaction hoặc outbox đáng tin cậy với mutation. Một read projection trong Profile mở rộng P0 audit nhận event idempotent để tra cứu thống nhất; không đọc DB service khác. Schema gồm eventId, actor, target, action, before/after allowlist, outcome, occurredAt, correlationId. Projection có thể trễ; UI hiển thị `asOf` và nguồn. P1 không tự xóa audit; chính sách retention/purge cần change vận hành riêng. Phương án ghi audit trực tiếp từ frontend không đáng tin cậy.
7. **Giao diện admin thống nhất.** Dùng token, typography, spacing, component và pattern tương tác đang có của MeMap; tổ chức thông tin dễ quét, ưu tiên hover rõ trên bảng/card/action, đồng thời giữ hành động quan trọng hiển thị và truy cập bằng focus/keyboard. Mỗi màn có loading/empty/error/disabled, responsive và contrast hợp lý. Review code/design theo rule hiện có, dùng typecheck/lint/build; không chạy UI/browser/screenshot test theo quyết định chủ dự án.

## Risks / Trade-offs

- [Catalog config và DB có thể lệch] → đối chiếu ở môi trường thử, cutover đọc một nguồn hiệu lực, giữ rollback version trước; không sửa order snapshots.
- [Case xử lý bị hiểu là đã hoàn tiền/đã cấp quyền] → tên outcome rõ là hỗ trợ, màn hình tách trạng thái tài chính khỏi case state.
- [Rò nội dung private qua metadata/file] → allowlist DTO, deny-by-default, kiểm tra backend và audit truy cập được duyệt.
- [Quét file tốn tài nguyên hoặc báo mồ côi giả] → batch/cursor, đối chiếu Draft/Published/evidence, không xóa trong change này.
- [Chỉ số và audit projection trễ] → hiển thị `asOf`, trạng thái nguồn, idempotent replay và kiểm tra lệch trên môi trường thử.

## Migration Plan

1. Xác nhận hợp đồng payOS/catalog thực tế và quyết định OPEN với chủ dự án/owner service. Chụp baseline catalog/config và index trên môi trường thử, không chạy vào DB thật.
2. Bổ sung schema/index/API read và audit/outbox, kiểm tra quyền/DTO; sau đó chuyển catalog sang nguồn versioned với rollback về phiên bản trước và so snapshot order mẫu.
3. Bổ sung roadmap/storage support APIs, metrics và projection. Dữ liệu audit P0 hiện có được giữ; backfill read projection chỉ bằng job có idempotency trên môi trường thử.
4. Nối frontend theo từng khối, kiểm chứng API/permission/pagination, typecheck/lint/build và review rule giao diện; không chạy UI/browser test. Rollout UI sau backend. Khi rollback UI/catalog, order đã tạo vẫn dùng snapshot riêng.

## Open Questions

- SLO độ trễ mục tiêu cho các chỉ số và audit projection sẽ được đo/chốt trước khi triển khai production; `asOf` và trạng thái nguồn luôn hiển thị dù SLO chưa chốt.
