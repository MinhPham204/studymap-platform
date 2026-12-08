# StudyMap

**StudyMap** (formerly MeMap / TechMap) is a learning roadmap platform with visual roadmap editing, real-time collaboration, quizzes, progress tracking, AI assistance, notifications, and credit/subscription payments.

StudyMap is the integration repository: backend services, frontends, and documentation are separate Git repositories included as **submodules**. Each submodule entry records a specific commit, even when `.gitmodules` specifies `branch = main`.

> **About this public copy.** StudyMap is a three-person team project developed in private repositories. These public repositories keep the original commits, authors, dates and messages. Environment files, credentials and some internal notes were removed from the whole history, so commit hashes differ from the private ones and some older StudyMap commits may point to submodule commits that are not published.

## Team and contributions

| Member | GitHub |
| --- | --- |
| Phạm Trần Nhật Minh | [@MinhPham204](https://github.com/MinhPham204) |
| Phan Tuấn Kiệt | [@Kietptk2k4](https://github.com/Kietptk2k4) |
| Trần Đình Vũ | [@vudinh158](https://github.com/vudinh158) |

### Phạm Trần Nhật Minh — selected work

| Area | What was built | Example commits |
| --- | --- | --- |
| AI learning content | Quiz and flashcard generation, lesson-first node chat, JWT verification and node authorization for AI tasks | [generation](../../../studymap-ai/commit/fec1a2b472d7a8c4422dba1bc2bbc71c7620e943), [node chat](../../../studymap-ai/commit/ef5af83c6eba597e9581560783e0e6689c8f73a4), [security](../../../studymap-ai/commit/913162dee75e857f531f504aa4d8259e3cf446fe) |
| Assessment and analytics | Assessment publish lifecycle, quiz score analytics with teacher scope | [publish lifecycle](../../../studymap-roadmap/commit/57ef5847b7c3e6c30a43b5bdd65bdf10eacd9eb9), [analytics](../../../studymap-roadmap/commit/c7e656d406351d7eb384ab51310e5f42ef71b7f1) |
| My Learning and Community | Saved items, forum, reactions, reports and moderation, images and clips | [API](../../../studymap-roadmap/commit/8bd7be90b36abc25b4e903aa5aa22c6f26dcbb1b), [moderation](../../../studymap-roadmap/commit/0d763d89f256ea78dad0959acdad460dddd52a70), [forum UI](../../../studymap-web/commit/1753465f28e0b3aebc332c567adc2101c212197c) |
| Billing and AI credits | Stripe sandbox subscriptions, AI credit metering, idempotent refunds | [Stripe](../../../studymap-payment/commit/ae87fc2948027f67f799ca7eee78684e5d3b5eb1), [metering](../../../studymap-ai/commit/0e7065d623bef4a8d98303eb8a8a3457f1b5f2b3), [refunds](../../../studymap-payment/commit/eb025b51f933f5e179f37e17955bbec862f8eb3a) |

All commits by Minh: [frontend](../../../studymap-web/commits/main?author=MinhPham204) · [roadmap-service](../../../studymap-roadmap/commits/main?author=MinhPham204) · [roadmap-ai-service](../../../studymap-ai/commits/main?author=MinhPham204) · [payment-service](../../../studymap-payment/commits/main?author=MinhPham204) · [StudyMap](../../commits/main?author=MinhPham204)

## Application URLs

| Component | Deployment URL | Local development URL |
| --- | --- | --- |
| Main application | [roadmap.memap.id.vn](https://roadmap.memap.id.vn) | [localhost:5173](http://localhost:5173) |
| Admin panel | [admin.memap.id.vn](https://admin.memap.id.vn) | [localhost:4000](http://localhost:4000) |
| API Gateway | [api.memap.id.vn](https://api.memap.id.vn) | [localhost:8090](http://localhost:8090) |
| Keycloak | [keycloak.memap.id.vn](https://keycloak.memap.id.vn) | [localhost:8080](http://localhost:8080) |

Local frontend URLs require starting the frontend development servers separately. The root Compose files start the backend and infrastructure, including local Keycloak when the development override is used.

## Architecture

```mermaid
flowchart TB
    User[React frontend :5173] --> Gateway[Spring Cloud Gateway :8090]
    Admin[Next.js admin :4000] --> Gateway
    User --> Keycloak[Keycloak / tech_map]
    Admin --> Keycloak
    Gateway --> Keycloak
    Gateway --> Profile[Profile :8082]
    Gateway --> Roadmap[Roadmap :8083]
    Gateway --> AI[Roadmap AI :8085]
    Gateway --> Notification[Notification :8091]
    Gateway --> Payment[Payment :8087]
    Gateway --> Storage[Storage :8088]
    User <-->|WebSocket / Y.js| Hocuspocus[Hocuspocus :1234]
    Profile --> Postgres[(memap-postgres / profile_service)]
    AI --> Postgres
    Roadmap --> Mongo[(memap-mongo)]
    AI --> Mongo
    Notification --> Mongo
    Payment --> Mongo
    Storage --> Mongo
    Hocuspocus --> Mongo
    Storage --> MinIO[MinIO :9000]
    AI --> Providers[OpenAI / Tavily]
    Payment --> PayOS[PayOS live checkout]
```

Redis supports caching, streams, and Pub/Sub. RabbitMQ supports asynchronous service events. Spring Boot Admin monitors the registered Spring services.

### Services and ports

Ports below are host HTTP/WebSocket ports unless otherwise stated. Framework versions come from the current `pom.xml` and `package.json` files.

| Service / directory | Port | Stack | Persistence |
| --- | --- | --- | --- |
| `api-gateway` | 8090 | Java 21, Spring Boot 4.0.2, Spring Cloud Gateway MVC | None |
| `profile-service` | 8082 | Java 21, Spring Boot 3.5.4 | PostgreSQL `profile_service`, Redis |
| `roadmap-service` | 8083; gRPC 9083 | Java 21, Spring Boot 3.5.4 | MongoDB `roadmap-db`, Redis |
| `roadmap-ai-service` | 8085 | Java 21, Spring Boot 3.4.11, Spring AI 1.1.0 | MongoDB `roadmap-ai-db`, PostgreSQL `profile_service`, Redis |
| `notification-serice` | 8091 | Java 21, Spring Boot 3.5.4 | MongoDB `notification-db`, Redis |
| `payment-service` | 8087 | Java 21, Spring Boot 3.5.4 | MongoDB `payment-db`, Redis |
| `storage-service` | 8088 | Java 21, Spring Boot 3.5.10 | MongoDB `storage-db`, MinIO; local filesystem backend also available |
| `hocuspocus-server` | 1234 | TypeScript, Node.js, Hocuspocus 3, Y.js | MongoDB `roadmap-db`, Redis |
| `spring-boot-admin-server` | 8095 | Java 21, Spring Boot 3.5.4 | None |
| `memap-frontend` | 5173 | TypeScript, React 19, Vite 7 | Backend APIs |
| `memap-admin-frontend` | 4000 | TypeScript, Next.js 16 canary, React 18, Ant Design 6 | Backend APIs |

The notification Compose service is named `notification-service`; its existing repository/directory is spelled `notification-serice`. Profile and Storage also expose gRPC internally on 9082 and 9088; root Compose does not publish those two ports to the host.

### Shared infrastructure and databases

| Compose service | Container / image | Host port -> container port | Data |
| --- | --- | --- | --- |
| `mongodb` | `memap-mongo`, `mongo:7` | `127.0.0.1:27017` -> 27017 | `roadmap-db`, `roadmap-ai-db`, `notification-db`, `payment-db`, `storage-db` |
| `profile-db` | `memap-postgres`, `pgvector/pgvector:pg17` | `127.0.0.1:5433` -> 5432 | PostgreSQL database `profile_service` |
| `redis` | `redis:6.0` | 6382 -> 6379 | Cache, streams, Pub/Sub |
| `rabbitmq` | `rabbitmq:4.1.6-management-alpine` | 5672; management 15672 | AMQP messages |
| `minio` | `pgsty/silo:RELEASE.2026-10-26T00-00-00Z` | 9000; console 9001 | S3-compatible object storage |
| `keycloak` (dev override) | `quay.io/keycloak/keycloak:26.8.0` | `127.0.0.1:8080` -> 8080 | Realm and identities in its separate named volume |

The MongoDB names above are configured application databases, all inside **one** MongoDB container. MongoDB materializes a database when collections/data are created; an empty configured database may not appear in `show dbs`. MongoDB also has system databases such as `admin`, `config`, and `local`.

Profile and Roadmap AI share **one PostgreSQL database**, `profile_service`:

- Profile owns `public.users` and `public.invitation`.
- AI uses `ai.chat_sessions`, `ai.chat_messages`, and `ai.vector_store`.
- Spring AI JDBC chat memory uses `public.spring_ai_chat_memory`.

There is no MySQL service in the root Compose configuration. Named volumes retain data across container recreation. Changing a connection URI or `POSTGRES_DB` does not rename or migrate an existing populated database.

### Communication and authentication

- Gateway routes: `/profile/**`, `/roadmap/**`, `/ai/**`, `/notification/**`, `/payment/**`, and `/storage/**`. `/roadmap/**` is rewritten to Roadmap's `/road-map/**` context path.
- gRPC connects Roadmap with Profile/Storage, AI with Roadmap, and Storage with Roadmap.
- Hocuspocus publishes `DOCUMENT_UPDATED` events to Redis stream `roadmap-document-updates`; Roadmap consumes and persists them.
- Services publish notifications to `notification_stream`. Notification persists them, uses Redis channels `user_notif:{userId}`, and pushes updates through SSE.
- RabbitMQ carries asynchronous AI, payment, and storage integration events.
- Frontends use `keycloak-js`; the React API client sends the current token as `Authorization: Bearer ...`. Profile/UI state may be stored in localStorage; the current frontend token flow is managed by the Keycloak adapter.
- Gateway, Payment, and Roadmap AI verify tokens against the configured Keycloak issuer/JWKS; Compose publishes Roadmap AI `:8085` on `127.0.0.1` only. Profile, Roadmap, Notification, and Storage still use `TrustedGatewayJwtDecoder`, which parses forwarded JWT claims without independently verifying the signature. Their trust model depends on requests passing through the validating gateway, but their ports are still published, so a forged token sent to them directly is accepted (change `verify-jwt-across-services`).
- Local public issuer: `http://localhost:8080/realms/tech_map`. Container-side JWKS: `http://keycloak:8080/realms/tech_map/protocol/openid-connect/certs`.
- Internal API keys are used by selected service-to-service endpoints; the calling and receiving services must have matching configured values.

## Features

- Visual roadmap creation, categories, sharing, progress tracking, and dashboards. Node statuses in the backend are `PENDING`, `IN_PROGRESS`, `DONE`, and `SKIP`.
- Collaborative editing with Y.js/Hocuspocus, presence, TipTap rich content, and document persistence through Redis Streams.
- Quizzes, learning submissions, and AI-assisted summaries/chat.
- AI roadmap generation through an in-process asynchronous pipeline with Tavily research, structure generation, content expansion, progress events, and retry support.
- Spring AI uses OpenAI chat (`OPENAI_MODEL`, default `gpt-4o-mini`), OpenAI embeddings (`text-embedding-3-small`), PostgreSQL pgvector, and JDBC chat memory. The current application configuration does not use Groq or Pinecone.
- Template-based notifications with REST/internal API ingestion, Redis Streams retry/DLQ handling, and SSE delivery.
- Credit grants, VND plan catalog, PayOS live payment orders, and payment events.
- File upload/download, checksums, ownership checks, and MinIO storage. Storage's configured default backend is `minio`, with a 1024 MB multipart limit.
- Keycloak login and role-based application access (`STUDENT`, `TEACHER`, `ADMIN`), profiles, and invitations.
- Admin screens for users, invitations, categories, and roadmaps.

## Getting started locally

### Prerequisites and configuration

- Git with submodule access, Docker, and Docker Compose v2 for the backend stack.
- Node.js compatible with Vite 7 and Next.js 16 (use Node 22.12+ for both frontend development servers).
- Java 21 and Maven 3.9+ only when building/running Java services outside Docker. Service Dockerfiles provide their own Maven/JDK build stages.

Clone with `git clone --recurse-submodules https://github.com/MinhPham204/studymap-platform.git`, or initialize an existing clone:

```powershell
git submodule update --init --recursive
```

Real environment files are not tracked. Create them from the examples, then fill in the empty values:

```powershell
Get-ChildItem -Recurse -Depth 1 -Force -Filter ".env*.example" | ForEach-Object { $target = $_.FullName -replace '.example$', ''; if (-not (Test-Path $target)) { Copy-Item $_.FullName $target } }
```

Notes on the resulting files:

- Root `.env` supplies Compose interpolation, including `POSTGRES_PASSWORD`. Match PostgreSQL credentials across Profile and AI. Service `env_file` settings do not supply root Compose interpolation.
- Root `.env.minio` supplies `MINIO_ROOT_USER` and `MINIO_ROOT_PASSWORD` to both MinIO and Storage. In Storage, these take precedence over legacy `STORAGE_MINIO_ACCESS_KEY` / `STORAGE_MINIO_SECRET_KEY`.
- Per-service `.env` files supply service settings, API keys, and integration credentials. Compose `environment` values override the same keys from `env_file`.
- Container database/object-store hosts are `mongodb:27017`, `memap-postgres:5432`, and `minio:9000`. Host-run services use `localhost:27017`, `localhost:5433`, and `localhost:9000` respectively.
- AI integrations require the configured OpenAI/Tavily keys; payment and email integrations require their own credentials.
- Object storage uses the pinned PGSTY Silo image, a maintained MinIO-compatible fork. Compose downloads it when it is not already available locally.

### First start with empty volumes

Run from the StudyMap root. Start the databases first:

```powershell
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d mongodb profile-db
```

MongoDB starts with `--replSet rs0`, but Compose does not initialize the replica set. On a **new, uninitialized** MongoDB volume, run this once:

```powershell
docker compose exec -T mongodb mongosh --quiet --eval 'rs.initiate({_id:"rs0",members:[{_id:0,host:"mongodb:27017"}]})'
docker compose exec -T mongodb mongosh --quiet --eval 'db.hello().isWritablePrimary'
```

Wait until the second command returns `true`, then wait for MongoDB's writable-primary health check before starting applications:

```powershell
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d --wait mongodb
```

Application containers that depend on MongoDB now wait for a writable primary instead of starting when MongoDB only answers `ping`. Existing initialized volumes do not need another `rs.initiate()`.

Prepare the AI schema and PostgreSQL extensions before starting AI (the following command can also be rerun):

```powershell
$aiBootstrapSql = 'CREATE EXTENSION IF NOT EXISTS vector; CREATE EXTENSION IF NOT EXISTS "uuid-ossp"; CREATE SCHEMA IF NOT EXISTS ai;'
$aiBootstrapSql | docker compose exec -T profile-db sh -c 'exec psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -v ON_ERROR_STOP=1'
```

### Start the backend and local Keycloak

```powershell
docker compose -f docker-compose.yml -f docker-compose.dev.yml config --quiet
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d --build
docker compose -f docker-compose.yml -f docker-compose.dev.yml ps
```

The development override adds Keycloak, imports realm `tech_map` on its first start, and changes backend Gateway/Keycloak URLs to local values. Base `docker-compose.yml` alone does not start Keycloak and retains deployment-oriented defaults. `docker-compose.auth.yml` currently contains only commented-out legacy settings; use `docker-compose.dev.yml` for local development.

After Profile is healthy and its tables exist, seed the three matching application profiles:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File keycloak/seed-dev-profiles.ps1
```

Local application accounts are `student.dev`, `teacher.dev`, and `admin.dev`, all with password `DevPassword123!`. Keycloak administration uses `admin` / `local-admin-password`. These are local development credentials. Keycloak identities and PostgreSQL application profiles are separate records; the seed script creates matching profiles without overwriting existing rows.

See [local Keycloak setup](keycloak/README.md) for clients, realm import behavior, and account details. Editing the import JSON does not update an already imported realm.

### Start the frontends separately

Create/review `memap-frontend/.env.local`:

```dotenv
VITE_MEMAP_BACKEND_API=http://localhost:8090
VITE_MEMAP_HOCUSPOCUS_WS_URL=ws://localhost:1234
VITE_KEYCLOAK_URL=http://localhost:8080
VITE_KEYCLOAK_REALM=tech_map
VITE_KEYCLOAK_CLIENT_ID=memap-frontend
```

Create/review `memap-admin-frontend/.env.local`:

```dotenv
NEXT_PUBLIC_PROFILE_BASE_URL=http://localhost:8090
NEXT_PUBLIC_KEYCLOAK_URL=http://localhost:8080
NEXT_PUBLIC_KEYCLOAK_REALM=tech_map
NEXT_PUBLIC_KEYCLOAK_CLIENT_ID=memap-admin
```

Run each command pair in a separate terminal at the StudyMap root:

```powershell
npm --prefix memap-frontend install
npm --prefix memap-frontend run dev -- --port 5173 --strictPort
```

```powershell
npm --prefix memap-admin-frontend install
npm --prefix memap-admin-frontend run dev
```

Keep ports 5173 and 4000 to match the imported Keycloak redirect URLs. Restart frontend dev servers after editing their environment files.

### Useful local endpoints and commands

| Component | URL |
| --- | --- |
| Gateway Swagger UI | [localhost:8090/swagger-ui.html](http://localhost:8090/swagger-ui.html) |
| Spring Boot Admin | [localhost:8095](http://localhost:8095) |
| RabbitMQ management | [localhost:15672](http://localhost:15672) |
| MinIO console | [localhost:9001](http://localhost:9001) |

```powershell
docker compose -f docker-compose.yml -f docker-compose.dev.yml logs --tail 100 api-gateway
docker compose -f docker-compose.yml -f docker-compose.dev.yml down
```

`down` retains the named volumes. Rebuilding images does not reset existing databases or re-import an existing Keycloak realm.

## Readable database definitions

These files describe application structures; they are not data backups. Spring Boot does not automatically execute them simply because they are under `resources/db`.

| Database / objects | Definition |
| --- | --- |
| Profile tables in `profile_service` | [profile-db.sql](profile-service/src/main/resources/db/postgres/profile-db.sql) |
| AI tables in schema `ai` | [ai-schema.sql](roadmap-ai-service/src/main/resources/db/postgres/ai-schema.sql) |
| Spring AI chat memory in `public` | [ai-chat-memory.sql](roadmap-ai-service/src/main/resources/db/postgres/ai-chat-memory.sql) |
| PostgreSQL ownership and initialization notes | [AI PostgreSQL README](roadmap-ai-service/src/main/resources/db/postgres/README.md) |
| MongoDB `notification-db` | [init-notification-db.js](notification-serice/src/main/resources/db/mongo/init-notification-db.js) |
| MongoDB `payment-db` | [database.js](payment-service/src/main/resources/db/mongo/database.js) |
| MongoDB `roadmap-db` | [roadmap-db.js](roadmap-service/src/main/resources/db/mongo/roadmap-db.js) |
| MongoDB `storage-db` | [storage-db.js](storage-service/src/main/resources/db/mongo/storage-db.js) |
| MongoDB `roadmap-ai-db` | [roadmap-ai-db.js](roadmap-ai-service/src/main/resources/db/mongo/roadmap-ai-db.js) |

Read each file's execution notes. Notification's script initializes collections/indexes/templates; Payment's mongosh script defaults to read-only mode. The Roadmap, Storage, and AI JavaScript files document schemas for inspection. SQL files are baselines for empty target objects, not incremental migrations for existing tables. Development JPA settings and application initializers handle their respective schema/index initialization; the platform does not have a shared Flyway migration pipeline.

## Repositories and main branch links

These links open each repository's `main` branch. The GitHub submodule directory entry itself opens the exact commit recorded in StudyMap.

- [api-gateway — main](../../../studymap-gateway/tree/main)
- [profile-service — main](../../../studymap-profile/tree/main)
- [roadmap-service — main](../../../studymap-roadmap/tree/main)
- [roadmap-ai-service — main](../../../studymap-ai/tree/main)
- [notification-service — main](../../../studymap-notification/tree/main)
- [payment-service — main](../../../studymap-payment/tree/main)
- [storage-service — main](../../../studymap-storage/tree/main)
- [hocuspocus-server — main](../../../studymap-collab/tree/main)
- [memap-frontend — main](../../../studymap-web/tree/main)
- [memap-admin-frontend — main](../../../studymap-admin/tree/main)
- [docs — main](../../../studymap-docs/tree/main)
- [spring-boot-admin-server — main](../../../studymap-monitor/tree/main)

### Automatic submodule updates

StudyMap has 11 updater workflows. Each resolves the corresponding repository's latest `main` commit, updates only that gitlink, and commits/pushes to **StudyMap's default branch**, selected at runtime. An unchanged pointer creates no commit. These jobs do not publish local uncommitted service changes or merge service branches.

| Submodule path | Updater workflow and helper filename stem | Repository dispatch event |
| --- | --- | --- |
| `api-gateway` | `update-api-gateway-submodule` | `api-gateway-main-updated` |
| `docs` | `update-docs-submodule` | `docs-main-updated` |
| `memap-admin-frontend` | `update-memap-admin-frontend-submodule` | `memap-admin-frontend-main-updated` |
| `memap-frontend` | `update-memap-frontend-submodule` | `memap-frontend-main-updated` |
| `notification-serice` | `update-notification-service-submodule` | `notification-service-main-updated` |
| `payment-service` | `update-payment-submodule` | `payment-main-updated` |
| `profile-service` | `update-profile-service-submodule` | `profile-service-main-updated` |
| `roadmap-ai-service` | `update-roadmap-ai-service-submodule` | `roadmap-ai-service-main-updated` |
| `roadmap-service` | `update-roadmap-service-submodule` | `roadmap-service-main-updated` |
| `spring-boot-admin-server` | `update-spring-boot-admin-server-submodule` | `spring-boot-admin-server-main-updated` |
| `storage-service` | `update-storage-service-submodule` | `storage-service-main-updated` |

For each row, the files are `.github/workflows/<stem>.yml` and `scripts/<stem>.sh`. Hocuspocus is a submodule but currently has no corresponding automatic updater in StudyMap.

1. Commit/push the updater workflows, helper scripts, and `.gitmodules` to StudyMap's default branch. Workflows check every 15 minutes at staggered offsets, accept the dispatch events above, and support manual runs through **Actions -> Run workflow**. Scheduled runs can be delayed.
2. Commit/push `<submodule>/.github/workflows/notify-studymap.yml` to that service repository's `main` branch. The sender runs on pushes to `main` or manually.
3. For push-triggered notifications, configure `STUDYMAP_DISPATCH_TOKEN` in each sender repository: a token scoped to `MinhPham204/studymap-platform` with **Contents: Read and write**. A missing token causes the sender to warn and skip; StudyMap's scheduled checks remain available once published.
4. StudyMap uses its own `GITHUB_TOKEN` with `contents: write`; branch rules and repository policies must allow the bot's push. All updater workflows share concurrency group `update-studymap-submodules`. Bot pushes using `GITHUB_TOKEN` do not trigger ordinary `push` workflows, which matters for deployment CI.

To move an updated pointer to another StudyMap branch, merge/cherry-pick the update as appropriate. Changing StudyMap's default branch changes the automation's destination; each service still tracks `main`.

## Project structure

```text
StudyMap/
├── .github/workflows/       # Submodule updater workflows
├── api-gateway/             # Spring Cloud Gateway MVC
├── profile-service/         # Profiles and invitations / PostgreSQL
├── roadmap-service/         # Roadmaps, quizzes, learning / MongoDB
├── roadmap-ai-service/      # AI / MongoDB + PostgreSQL pgvector
├── notification-serice/     # Notifications / MongoDB + Redis + SSE
├── payment-service/         # Credits, subscriptions, PayOS / MongoDB
├── storage-service/         # File metadata / MongoDB; objects / MinIO
├── hocuspocus-server/        # Real-time Y.js collaboration
├── spring-boot-admin-server/ # Service monitoring
├── memap-frontend/           # React application
├── memap-admin-frontend/     # Next.js admin application
├── docs/                    # Documentation submodule
├── keycloak/                # Local realm import and profile seed script
├── scripts/                 # Submodule update and data helper scripts
├── docker-compose.yml       # Backend and shared infrastructure
├── docker-compose.dev.yml   # Local Keycloak and URL overrides
├── docker-compose.auth.yml  # Commented-out legacy override
├── .env                     # Root Compose interpolation
├── .env.minio               # Shared MinIO credentials
└── openspec/                # OpenSpec change management
```

## License

Private -- All rights reserved.
