# Chạy Docker trên máy local

Cấu hình `docker-compose.local.yml` dùng cùng project và các volume DB của
`docker-compose.yml`. Không ghép thêm `docker-compose.auth.yml` khi dùng cấu hình này.

```powershell
docker compose --env-file .env.local-runtime -f docker-compose.yml -f docker-compose.local.yml up -d --wait --wait-timeout 300
docker compose --env-file .env.local-runtime -f docker-compose.yml -f docker-compose.local.yml ps
```

Thêm `--build` vào lệnh `up` khi cần build lại code.

File `.env.local-runtime` được Git ignore và chỉ dùng trên máy này. File chứa
`POSTGRES_USERNAME`, `POSTGRES_PASSWORD`, `LOCAL_PROFILE_USERNAME`,
`LOCAL_PROFILE_PASSWORD` khớp DB profile hiện có, cùng `LOCAL_AI_PASSWORD`
cho DB AI. Không commit/chia sẻ file này; không tạo lại mật khẩu AI sau khi volume
AI đã được khởi tạo. Các service tiếp tục dùng file `.env` riêng cho cấu hình khác.
`TAVILY_API_KEY` mặc định rỗng để service khởi động khi chưa dùng tìm kiếm Tavily.
Muốn dùng chức năng đó, đặt key thật trong `.env.local-runtime`; khởi động thành
công không xác nhận các API AI bên ngoài đã hoạt động.

## Dữ liệu

- Profile tiếp tục dùng `profile-postgres-data`; cấu hình local tắt tự cập nhật
  schema Hibernate và SQL init của profile.
- MongoDB tiếp tục dùng `mongodb-data`. Replica set `rs0` trên máy này đã được
  khởi tạo với member `mongodb:27017`. Không chạy lại `rs.initiate` khi đã có cấu hình.
- AI dùng volume riêng `ai-postgres-data`. Script `scripts/init-ai-db.sql`
  chỉ tạo extension/schema trên DB AI khi volume mới được khởi tạo; không seed dữ liệu.
- MinIO dùng image local `minio/minio:latest` đã load và volume `minio-data` cũ.

Không chạy `down -v`, xóa volume hoặc seed để xử lý lỗi kết nối.
Đổi giá trị mật khẩu trong biến môi trường không tự đổi mật khẩu DB đã tồn tại.

## Phạm vi

Thiết lập môi trường Phase 0 / P0-C2; C điều phối, B review, A kiểm tra
editor/storage theo phân công nhóm. Chưa có OpenSpec change riêng cho sửa môi trường.
Healthcheck thành công chỉ xác nhận khả năng khởi động, chưa phải nghiệm thu E2E.

## Thanh toán thẻ (Stripe sandbox, tùy chọn)

Kênh thẻ mặc định tắt. Muốn bật cho payment-service, thêm `STRIPE_ENABLED=true`,
`STRIPE_SECRET_KEY` (chỉ key `sk_test_...`) và `STRIPE_WEBHOOK_SECRET` vào
`.env.local-runtime` (không đặt vào `payment-service/.env` vì file đó đang bị Git theo dõi),
chạy `stripe listen --events checkout.session.completed,invoice.paid,invoice.payment_failed,customer.subscription.updated,customer.subscription.deleted,customer.subscription.pending_update_expired --forward-to localhost:8090/payment/webhooks/stripe` (bản CLI hiện tại bắt buộc có `--events`), rồi build lại Gateway (cần cho đường webhook `/payment/webhooks/stripe`) và payment-service:

```powershell
docker compose --env-file .env.local-runtime -f docker-compose.yml -f docker-compose.local.yml -f docker-compose.stripe.yml up -d --no-deps --build api-gateway payment-service
```

Nếu stack đang chạy với `docker-compose.internal-key.yml`, thêm `-f docker-compose.internal-key.yml` vào lệnh trên (nếu thiếu, container mới mất `INTERNAL_API_KEY`).

Các bước chi tiết, thẻ test và kịch bản Test Clock: `payment-service/README.md`, mục
"Thanh toán thẻ (Stripe sandbox)". Không chạy `docker compose config` không có `--quiet`
vì lệnh in ra giá trị đã nội suy, kể cả key.

### Giá gói cho Stripe

Stripe sandbox không thu hóa đơn dưới mức tối thiểu (thực nghiệm: 8.000 VND không thu, từ 9.000 VND thu được). Đặt `PAYMENT_PRO_AMOUNT_VND` và `PAYMENT_PREMIUM_AMOUNT_VND` (>= 10.000, PREMIUM > PRO) trong `.env.local-runtime` và thêm `-f docker-compose.prices.yml` vào lệnh compose. Đây cũng là giá PayOS thật.
