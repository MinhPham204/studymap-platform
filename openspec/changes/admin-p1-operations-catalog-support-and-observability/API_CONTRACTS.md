# Hợp đồng metrics và audit vận hành Admin

Ngày đối chiếu: 07/11/2026. Gateway giữ nguyên prefix service; route Roadmap được rewrite từ `/roadmap` sang `/road-map`.

## Metrics

| Gateway path | Owner | Dữ liệu và giới hạn |
| --- | --- | --- |
| `GET /profile/admin/operations/metrics` | Profile | `activeUsers`, `removedUsers`, `bannedUsers`, `pendingInvitations`, `expiredInvitations`, `backgroundJobErrors`, `asOf`, `status`. Invitation hết hạn gồm trạng thái `EXPIRED` đã lưu và `PENDING` có `expiresAt <= now`; pending chỉ đếm invitation còn hạn. Lỗi email lấy từ delivery bền vững có `lastError`. |
| `GET /roadmap/api/admin/operations/metrics` | Roadmap | `publicRoadmaps`, `privateRoadmaps`, `failedBackgroundJobs`, `asOf`, `status`; đếm roadmap không xóa và job import có `FAILED`. |
| `GET /storage/file/admin/operations/metrics` | Storage | `usedBytes`, `quotaBytes`, `fileCount`, `quotaUnknownRoadmaps`, `failedBackgroundJobs`, `backgroundJobsStatus`, `asOf`, `status`. Usage/quota lấy từ counter `roadmap_storage`; chưa có job ledger thì trả `failedBackgroundJobs: null`, `backgroundJobsStatus: UNAVAILABLE`. |
| `GET /payment/api/v1/admin/operations/metrics` | Payment | `pendingOrders`, `reviewRequiredOrders`, `failedBackgroundJobs`, `backgroundJobsStatus`, `asOf`, `status`. Đơn lấy theo trạng thái order; chưa có job ledger thì số lỗi là `null` và status là `UNAVAILABLE`. |
| `GET /profile/admin/operations/metrics/failed-email-deliveries?page=0&size=20` | Profile | Trang email delivery có lỗi đã lưu, chỉ metadata/event ID, attempt, mã lỗi, mốc retry/gửi; không email người nhận hoặc raw exception. |
| `GET /roadmap/api/admin/operations/metrics/failed-jobs?page=0&size=20` | Roadmap | Trang metadata job import thất bại; không trả exception payload. |

Các API dùng envelope của service (`result` hoặc `data`), có `asOf` và phân quyền backend ADMIN. Frontend tải từng nguồn độc lập; lỗi một nguồn không xóa dữ liệu nguồn khác. Metric không được suy ra từ trang đầu của list API. Drill-down dùng filter tương ứng; nguồn job chưa có ledger hiển thị `UNAVAILABLE`, không đổi thành số 0.

## Audit projection

Profile đọc trang audit qua:

```http
GET /profile/admin/operations/audit?actor=&targetType=&target=&action=&outcome=&from=&to=&page=0&size=20
Authorization: Bearer <admin-token>
```

Response có `content`, `totalElements`, `page`, `size`, `totalPages`, `asOf`. Thứ tự ổn định `occurredAt DESC, id DESC`. Filter actor/target/action/outcome so khớp chính xác; thời gian nhận ISO-8601. `beforeJson`/`afterJson` chỉ chứa scalar từ allowlist; object lồng, token, secret, ghi chú case và raw payment payload bị bỏ.

Projection `public.admin_audit_events` khử trùng lặp theo `event_id`. Profile nhận event từ queue bền vững `profile-admin-audit-events`, bind trên exchange `payment.events` với `admin.audit.#`. Các event Payment/Roadmap dùng outbox bền vững; publisher gửi persistent message và giữ retry nếu broker không confirm hoặc message không route được. Projection giữ được event đến trễ; UI sắp theo thời điểm sự kiện, không theo thứ tự nhận.

Action allowlist hiện tại:

- Profile: `ACCOUNT_DEACTIVATE`, `INVITATION_CREATE`, `INVITATION_RESEND`, `INVITATION_REVOKE`.
- Payment: `CATALOG_PUBLISH`, `CATALOG_VISIBILITY`, `SUPPORT_CASE_CLAIM`, `SUPPORT_CASE_NOTE`, `SUPPORT_CASE_OUTCOME`.
- Roadmap: `ROADMAP_CATEGORY_CREATE`, `ROADMAP_CATEGORY_UPDATE`, `ROADMAP_CATEGORY_DELETE`.

Payload mẫu sau allowlist:

```json
{
  "eventId": "payment.case.83001.note.5639bfc7763dfcf0687e3926",
  "correlationId": "payment.case.83001.note.5639bfc7763dfcf0687e3926",
  "source": "PAYMENT",
  "actorId": "admin-subject",
  "targetType": "ORDER",
  "targetId": "83001",
  "action": "SUPPORT_CASE_NOTE",
  "before": { "assignedTo": "admin-subject", "outcome": "OPEN" },
  "after": { "assignedTo": "admin-subject", "outcome": "OPEN" },
  "outcome": "SUCCESS",
  "occurredAt": "2026-11-07T09:00:00Z"
}
```

`V20261107_02__admin_audit_projection.sql` tạo schema/index và idempotently seed bản ghi P0 `admin_account_audit` đang có. Đây là migration cần triển khai có kiểm soát; không chạy migration vào database live trong task này.
