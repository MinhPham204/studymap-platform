# MeMap Platform

**MeMap** (also known as TechMap) is a **learning roadmap platform** that allows users to create, share, follow, and collaboratively edit visual learning roadmaps. It features AI-powered content generation, real-time collaborative editing, quiz systems, progress tracking, and a monetization system with credits and subscriptions.

**Domain:** Educational Technology (EdTech) -- Visual Learning Path Management

## Quick Links

Quy trình phát triển cho nhóm 3 người: [Codex/OpenSpec — bắt đầu](docs/codex/README.md), [phân công A/B/C](docs/TEAM_PLANS.md), [rules repo tổng](AGENTS.md). Mỗi thành viên có hướng dẫn và prompt riêng trong `docs/codex/`.

| Environment | URL |
|-------------|-----|
| Main App | https://roadmap.memap.id.vn |
| Admin Panel | https://admin.memap.id.vn |
| API Gateway | https://api.memap.id.vn |

## Architecture

MeMap follows a **microservices architecture** organized as a monorepo with a central API Gateway pattern.

```
                        ┌──────────────────────┐
                        │   Keycloak Server    │
                        │   (Identity Provider) │
                        └──────────┬───────────┘
                                   │ JWT/OAuth2
                                   ▼
┌──────────────────┐     ┌──────────────────────┐     ┌──────────────────────┐
│  memap-frontend  │     │  memap-admin-frontend│     │   External Systems   │
│  React 19/Vite   │────▶│  Next.js 16/AntD     │────▶│   (Stripe, Groq,     │
│  Port 5173       │     │  Port 4000           │     │    OpenAI, Pinecone) │
└──────────────────┘     └──────────────────────┘     └──────────────────────┘
         │                          │
         │                          │
         ▼                          ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                          API Gateway (Spring Cloud)                         │
│                          Port: 8090                                         │
│  Routes: /profile/**, /roadmap/**, /ai/**, /notification/**,               │
│          /payment/**, /storage/**                                           │
│  Features: JWT validation, CORS, Swagger aggregation, path rewriting        │
└────────┬──────────┬──────────┬──────────┬──────────┬──────────┬────────────┘
         │          │          │          │          │          │
         ▼          ▼          ▼          ▼          ▼          ▼
   ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐
   │ Profile │ │Roadmap  │ │Roadmap  │ │ Notif.  │ │Payment  │ │ Storage │
   │ Service │ │ Service │ │ AI Svc  │ │ Service │ │ Service │ │ Service │
   │ :8082   │ │ :8083   │ │ :8085   │ │ :8091   │ │ :8087   │ │ :8088   │
   │ MySQL   │ │ MongoDB │ │ MongoDB │ │ MongoDB │ │ MongoDB │ │ MySQL   │
   │ +Redis  │ │ +Redis  │ │ +pgvect │ │ +Redis  │ │ +Redis  │ │ +Local  │
   │ +gRPC   │ │ +gRPC   │ │ +AMQP   │ │ SSE     │ │ +AMQP   │ │ +MinIO  │
   └────┬────┘ └────┬────┘ └────┬────┘ └─────────┘ └────┬────┘ └─────────┘
        │           │           │                        │
        │           │           │  gRPC (port 9083)      │
        │           └───────────┼────────────────────────┘
        │                       │
        │           ┌───────────▼────────────┐
        │           │  Hocuspocus Server     │
        │           │  (WebSocket, Port 1234)│
        │           │  MongoDB + Redis       │
        │           └────────────────────────┘
        │
┌───────┴───────────────────────────────────────────────────────────────────┐
│                        Shared Infrastructure                               │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────────────────────────┐    │
│  │  Redis 6.0   │  │  RabbitMQ 4  │  │  Spring Boot Admin Server     │    │
│  │  Port 6379   │  │  Port 5672   │  │  Port 8095                    │    │
│  │  (Cache,     │  │  (AMQP,      │  │  (Monitoring Dashboard)       │    │
│  │   Pub/Sub,   │  │   Events)    │  │                               │    │
│  │   Streams)   │  │              │  │                               │    │
│  └──────────────┘  └──────────────┘  └───────────────────────────────┘    │
└───────────────────────────────────────────────────────────────────────────┘
```

### Inter-Service Communication

| Pattern | Protocol | Used By | Purpose |
|---------|----------|---------|---------|
| Synchronous REST | HTTP via API Gateway | All services | External client requests |
| gRPC | Protobuf | roadmap-service <-> roadmap-ai-service, storage-service | Efficient inter-service calls |
| RabbitMQ AMQP | AMQP 0-9-1 | payment-service, roadmap-ai-service | Async event publishing |
| Redis Streams | Redis Streams | hocuspocus-server -> roadmap-service, profile-service -> notification-service | Document change events, notifications |
| Redis Pub/Sub | Redis Pub/Sub | notification-service | SSE fan-out to browser clients |
| SSE | HTTP SSE | notification-service -> browser | Real-time notification push |
| WebSocket | WSS (Y.js CRDT) | hocuspocus-server <-> memap-frontend | Real-time collaborative editing |

## Services

| Service | Port | Language | Framework | Database | Key Dependencies |
|---------|------|----------|-----------|----------|-----------------|
| **api-gateway** | 8090 | Java 21 | Spring Boot 4.0.2 + Cloud Gateway | None | Keycloak JWT, SpringDoc |
| **profile-service** | 8082 | Java 21 | Spring Boot 3.5.4 | MySQL + Redis | OpenFeign, gRPC, RabbitMQ |
| **roadmap-service** | 8083/9083 | Java 21 | Spring Boot 3.5.4 | MongoDB + Redis | gRPC, Caffeine, Apache POI |
| **roadmap-ai-service** | 8085 | Java 21 | Spring Boot 3.4.11 + Spring AI | MongoDB + pgvector | Groq, OpenAI, Pinecone, RabbitMQ |
| **notification-service** | 8091 | Java 21 | Spring Boot 3.5.4 | MongoDB + Redis | SSE, Redis Streams/PubSub |
| **payment-service** | 8087 | Java 21 | Spring Boot 3.5.4 | MongoDB + Redis | Stripe, RabbitMQ, Caffeine |
| **storage-service** | 8088 | Java 21 | Spring Boot 3.5.10 | MongoDB + Local/MinIO | gRPC, MD5 checksum |
| **hocuspocus-server** | 1234 | TypeScript | Node.js + @hocuspocus | MongoDB + Redis | Y.js CRDT |
| **spring-boot-admin-server** | 8095 | Java 21 | Spring Boot 3.5.4 | None | Spring Boot Admin |
| **memap-frontend** | 5173 | TypeScript | React 19 + Vite 7 | N/A | Redux, TipTap, Y.js, xyflow |
| **memap-admin-frontend** | 4000 | TypeScript | Next.js 16 | N/A | Ant Design, Keycloak |

## Features

### Core Features

- **Learning Roadmap Creation & Management** -- Create visual roadmaps with nodes and edges, organizing learning paths
- **Roadmap Visualization** -- Interactive node-edge graph rendering using @xyflow/react
- **Progress Tracking** -- Track progress through roadmap nodes (PENDING, IN_PROGRESS, DONE, SKIPPED)
- **Access Control** -- Three roadmap scopes: PRIVATE, GROUP (shared with specific users), PUBLIC
- **Categories** -- Roadmaps organized by categories
- **Dashboard** -- Personalized dashboard with roadmap overview and progress widgets

### AI-Powered Features

- **AI Roadmap Generation** -- Automatically generate complete learning roadmaps from a topic name, description, and difficulty level
- **Node Summarization** -- AI-generated bullet-point summaries of node content
- **Quiz Generation** -- Multiple-choice question generation from topics
- **Node Q&A Chat** -- Context-aware Q&A about specific node content using RAG (Retrieval-Augmented Generation)
- **Vector Embeddings** -- Semantic search via Pinecone vector store
- **Chat History** -- Conversation context maintained for follow-up questions
- **Vietnamese Language** -- All AI-generated content defaults to Vietnamese

### Real-Time Collaboration

- **Collaborative Editing** -- Multiple users can edit roadmaps simultaneously using Y.js CRDT protocol
- **WebSocket Server** -- Hocuspocus server handles real-time sync
- **Presence System** -- Shows who is currently editing a document
- **Auto-save** -- Changes persisted via Redis Streams to roadmap-service

### Rich Content Editing

- **TipTap Rich Text Editor** -- Full-featured editor with blockquotes, code blocks, highlights, images, links, lists, task lists, YouTube embeds
- **Syntax Highlighting** -- Via highlight.js/lowlight
- **Image/Video Upload** -- Files uploaded through storage-service, URLs embedded in content
- **DOCX Import** -- mammoth library for Word document import

### Notification System

- **Real-time Push** -- Server-Sent Events (SSE) for instant browser notifications
- **Multi-path Ingestion** -- REST API, internal service API (with API key), Redis Stream consumer
- **Event Types** -- Template-based notification rendering
- **Reliability** -- Redis Streams with retry (3 attempts) and Dead Letter Queue (DLQ)

### Monetization (Payment Service)

- **Credit Accounts** -- User credit balance management
- **Subscriptions** -- Subscription plan management
- **Stripe Integration** -- Payment processing via Stripe
- **Event Publishing** -- Credit and subscription events published via RabbitMQ

### File Storage

- **File Upload/Download** -- Up to 1024MB file size
- **MD5 Checksum** -- File integrity verification
- **Date-based Paths** -- Files stored in `{year}/{month}/{uuid}.{ext}` structure
- **Owner-based Access Control** -- Only file owners can delete their files
- **MinIO Support** -- S3-compatible object storage backend

### User Management

- **Registration & Login** -- Via Keycloak OAuth2/OpenID Connect
- **Profile Management** -- User profiles, avatars, email operations
- **Password Management** -- Change password, forgot password flow
- **Role-Based Access** -- STUDENT, TEACHER, ADMIN roles
- **Invitations** -- User invitation system with validation

### Admin Panel

- **Teacher Management** -- List and manage teachers
- **Student Management** -- List and manage students
- **Invitation Management** -- Manage user invitations
- **Category Management** -- Manage roadmap categories
- **Roadmap Browsing** -- View teacher roadmaps and their file storage

## Key Flows

### Authentication Flow

1. User clicks "Login" on frontend
2. Redirected to Keycloak login page
3. Keycloak authenticates and redirects back with authorization code
4. Frontend exchanges code for JWT tokens
5. Tokens stored in Redux state + localStorage
6. All subsequent API calls include JWT via `Authorization: Bearer` header
7. API Gateway validates JWT via Keycloak JWKS URI
8. Each downstream service validates JWT as OAuth2 Resource Server

### Collaborative Editing Flow

1. User opens roadmap for editing in memap-frontend
2. Frontend connects to Hocuspocus server via WebSocket (port 1234)
3. Hocuspocus loads roadmap from MongoDB into Y.js document
4. Multiple clients sync changes via Y.js CRDT protocol
5. On idle save, Hocuspocus publishes `DOCUMENT_UPDATED` event to Redis Stream `roadmap-document-updates`
6. Roadmap-service consumes the stream and persists changes to MongoDB

### Notification Flow

1. An event occurs (e.g., roadmap shared, progress updated)
2. Source service publishes to Redis Stream `notification_stream` OR calls notification service internal API
3. Notification service consumes the event
4. Notification persisted to MongoDB
5. Redis Pub/Sub publishes to channel `user_notif:{userId}`
6. SSE connection pushes notification to browser client

### AI Processing Flow

1. User requests AI roadmap generation or node Q&A
2. Request routed through API Gateway to roadmap-ai-service
3. For Q&A: AI service uses RAG -- retrieves relevant embeddings from pgvector/Pinecone
4. Groq LLM generates response (llama-3.1-8b-instant)
5. For roadmap generation: AI calls roadmap-service via gRPC to get existing data
6. Response returned to frontend
7. Async jobs may be queued via RabbitMQ

## Tech Stack Highlights

### Backend Patterns

- **Clean/Hexagonal Architecture** -- All Spring Boot services follow a four-layer pattern:
  - `domain` -- Pure Java models (no Spring, no Lombok, no JPA)
  - `application` -- Use cases, ports, DTOs (Java records)
  - `infrastructure` -- JPA/MongoDB entities, adapters, config
  - `presentation` -- REST controllers, web DTOs

- **Dual-layer Caching** -- Caffeine (L1, in-memory) + Redis (L2, distributed)
- **Polyglot Persistence** -- Each service chooses its optimal database:
  - MySQL for relational data (profile-service, storage-service metadata)
  - MongoDB for document data (roadmap-service, notification-service, payment-service)
  - PostgreSQL with pgvector for vector embeddings (roadmap-ai-service)

### Security

- **Keycloak** as centralized Identity Provider
- **OAuth2 Resource Server** pattern on all Spring Boot services
- **JWT validation** at both gateway and service levels
- **Role-based access control** (STUDENT, TEACHER, ADMIN)
- **Internal API key** for service-to-service notification calls
- **HTTP-only cookies** for token storage (frontend)

### Code Quality

- **MapStruct** for type-safe object mapping
- **Lombok** for boilerplate reduction (forbidden on domain models)
- **Constructor injection only** (no `@Autowired`)
- **Standardized error codes** per service (e.g., 1xxx for roadmap, 2xxx for profile)
- **ApiResponse<T>** envelope pattern with code 1000 for success
- **Flyway** for database migrations
- **Husky** for git hooks

### Notable Technologies

- **Y.js CRDT** -- Conflict-free collaborative editing
- **gRPC/Protobuf** -- Efficient inter-service communication
- **Spring AI** -- LLM integration with RAG pattern
- **@xyflow/react** -- Interactive flowchart visualization
- **TipTap** -- Extensible rich text editing
- **Stripe** -- Payment processing
- **Groq** -- Fast LLM inference (llama-3.1-8b-instant)

## Getting Started

### Prerequisites

- Java 21
- Node.js 20+
- Docker & Docker Compose
- Maven 3.9+

### Quick Start with Docker Compose

```bash
docker-compose up -d
```

This starts all services including:
- Keycloak (identity provider)
- Redis (cache, pub/sub, streams)
- RabbitMQ (message broker)
- MySQL (profile & storage databases)
- MongoDB (roadmap, notification, payment, AI databases)
- PostgreSQL (vector embeddings for AI service)
- MinIO (object storage)
- All microservices
- Spring Boot Admin Server

### Manual Setup

See individual service READMEs for detailed setup instructions:

- [api-gateway — main](https://github.com/MinhPham204/api-gateway/tree/main)
- [profile-service — main](https://github.com/MinhPham204/profile-service/tree/main)
- [roadmap-service — main](https://github.com/MinhPham204/roadmap-service/tree/main)
- [roadmap-ai-service — main](https://github.com/MinhPham204/roadmap-ai-service/tree/main)
- [notification-service — main](https://github.com/MinhPham204/notification-serice/tree/main)
- [payment-service — main](https://github.com/MinhPham204/payment-service/tree/main)
- [storage-service — main](https://github.com/MinhPham204/storage-service/tree/main)
- [Hocuspocus Server](hocuspocus-server/README.md)
- [memap-frontend — main](https://github.com/MinhPham204/memap-frontend/tree/main)
- [memap-admin-frontend — main](https://github.com/MinhPham204/memap-admin-frontend/tree/main)
- [docs — main](https://github.com/MinhPham204/docs/tree/main)
- [spring-boot-admin-server — main](https://github.com/MinhPham204/spring-boot-admin-server/tree/main)

### Payment submodule updates

The Payment link above always opens its `main` branch. GitHub's submodule entry
still opens the exact commit recorded by StudyMap.

The **Update Payment submodule** workflow updates only the `payment-service`
gitlink to the latest commit on Payment's `main` branch. It commits and pushes
that pointer to StudyMap's default branch (currently `develop`). If the pointer
is already current, it creates no commit. It does not merge Payment branches or
publish uncommitted changes from a developer's machine.

- Install `.github/workflows/update-payment-submodule.yml` and
  `scripts/update-payment-submodule.sh` on StudyMap's default branch. GitHub
  checks Payment every 15 minutes; scheduled runs can be delayed. You can also
  select **Actions → Update Payment submodule → Run workflow** on that branch.
- For an update after each push to Payment's `main`, install
  `payment-service/.github/workflows/notify-studymap.yml` in the **Payment
  repository's `main` branch**. Add a secret named `STUDYMAP_DISPATCH_TOKEN` to
  that repository. Use a fine-grained token scoped to `MinhPham204/StudyMap` with
  **Contents: Read and write**. This allows Payment to send a repository dispatch
  event to StudyMap. Without this secret, notification is skipped and StudyMap's
  scheduled checks still work.
- StudyMap's workflow uses its own `GITHUB_TOKEN` with `contents: write`.
  Repository/organization policies and branch rules must permit the bot to push
  to the default branch. No personal token is required for scheduled checks of
  the public Payment repository. Bot commits made with `GITHUB_TOKEN` do not
  trigger ordinary `push` workflows; account for this if adding deployment CI.

These files become active only after they are committed and pushed to the
branches described above. To change which StudyMap branch receives updates,
change the repository's default branch; Payment continues to track `main`.

### API Gateway submodule updates

The API Gateway link above always opens its `main` branch. GitHub's submodule
entry still opens the commit recorded by StudyMap.

The **Update API Gateway submodule** workflow updates only the `api-gateway`
pointer to the latest Gateway `main` commit on StudyMap's default branch
(currently `develop`). It skips committing when there is no change.

- Push `.github/workflows/update-api-gateway-submodule.yml` and
  `scripts/update-api-gateway-submodule.sh` to StudyMap's default branch.
  The workflow checks every 15 minutes and supports **Run workflow** manually.
- Push `api-gateway/.github/workflows/notify-studymap.yml` to the API Gateway
  repository's `main` branch. In that repository, configure the
  `STUDYMAP_DISPATCH_TOKEN` secret with the same StudyMap-scoped **Contents:
  Read and write** permission described for Payment. This sends an
  `api-gateway-main-updated` event after pushes to Gateway `main`.
- Without the secret, periodic checks still work after the StudyMap workflow
  is published. Branch rules must allow the StudyMap bot to push updates.
- The StudyMap updater workflows use the `update-studymap-submodules`
  concurrency group, so submodule updates do not push concurrently.

### Docs submodule updates

The Docs link above always opens its `main` branch. The **Update Docs submodule**
workflow updates only the `docs` pointer to the latest Docs `main` commit on
StudyMap's default branch (currently `develop`). It skips unchanged pointers.

- Push `.github/workflows/update-docs-submodule.yml` and
  `scripts/update-docs-submodule.sh` to StudyMap's default branch. The workflow
  checks every 15 minutes and can also be run manually from **Actions**.
- Push `docs/.github/workflows/notify-studymap.yml` to the Docs repository's
  `main` branch. Add `STUDYMAP_DISPATCH_TOKEN` in that repository's Actions
  secrets, scoped to StudyMap with **Contents: Read and write**. Pushes to
  Docs `main` then send a `docs-main-updated` repository dispatch event.
- Without the secret, scheduled checks still work once the StudyMap workflow
  is published. StudyMap branch rules must allow the bot to push updates.
- This workflow shares the same concurrency group as Payment and Gateway.

### MeMap Admin Frontend submodule updates

The Admin Frontend link above always opens its `main` branch. The **Update MeMap
Admin Frontend submodule** workflow updates only the `memap-admin-frontend`
pointer to the latest Admin Frontend `main` commit on StudyMap's default branch
(currently `develop`). It skips unchanged pointers.

- Push `.github/workflows/update-memap-admin-frontend-submodule.yml` and
  `scripts/update-memap-admin-frontend-submodule.sh` to StudyMap's default branch.
  The workflow checks every 15 minutes and supports manual runs from **Actions**.
- Push `memap-admin-frontend/.github/workflows/notify-studymap.yml` to the
  Admin Frontend repository's `main` branch. Add `STUDYMAP_DISPATCH_TOKEN` in
  that repository's Actions secrets, scoped to StudyMap with **Contents: Read
  and write**. Pushes to Admin Frontend `main` then send a
  `memap-admin-frontend-main-updated` repository dispatch event.
- Without the secret, scheduled checks still work once the StudyMap workflow
  is published. StudyMap branch rules must allow the bot to push updates.
- This workflow shares the `update-studymap-submodules` concurrency group with
  the other submodule updaters.

### MeMap Frontend submodule updates

The Frontend link above always opens its `main` branch. The **Update MeMap
Frontend submodule** workflow updates only the `memap-frontend` pointer to the
latest Frontend `main` commit on StudyMap's default branch (currently `develop`).
It skips unchanged pointers.

- Push `.github/workflows/update-memap-frontend-submodule.yml` and
  `scripts/update-memap-frontend-submodule.sh` to StudyMap's default branch.
  The workflow checks every 15 minutes and supports manual runs from **Actions**.
- Push `memap-frontend/.github/workflows/notify-studymap.yml` to the Frontend
  repository's `main` branch. Add `STUDYMAP_DISPATCH_TOKEN` in that repository's
  Actions secrets, scoped to StudyMap with **Contents: Read and write**. Pushes
  to Frontend `main` then send a `memap-frontend-main-updated` dispatch event.
- Without the secret, scheduled checks still work once the StudyMap workflow
  is published. StudyMap branch rules must allow the bot to push updates.
- This workflow shares the `update-studymap-submodules` concurrency group with
  the other submodule updaters.

### Notification Service submodule updates

The Notification Service link above always opens its `main` branch. The
**Update Notification Service submodule** workflow updates only the
`notification-serice` pointer to its latest `main` commit on StudyMap's default
branch (currently `develop`). The existing repository/submodule name intentionally
remains `notification-serice`. The workflow skips unchanged pointers.

- Push `.github/workflows/update-notification-service-submodule.yml` and
  `scripts/update-notification-service-submodule.sh` to StudyMap's default branch.
  The workflow checks every 15 minutes and supports manual runs from **Actions**.
- Push `notification-serice/.github/workflows/notify-studymap.yml` to the
  `notification-serice` repository's `main` branch. Add `STUDYMAP_DISPATCH_TOKEN`
  in that repository's Actions secrets, scoped to StudyMap with **Contents:
  Read and write**. Pushes to `main` then send a
  `notification-service-main-updated` repository dispatch event.
- Without the secret, scheduled checks still work once the StudyMap workflow
  is published. StudyMap branch rules must allow the bot to push updates.
- This workflow shares the `update-studymap-submodules` concurrency group with
  the other submodule updaters.

### Profile Service submodule updates

The Profile Service link above always opens its `main` branch. The **Update
Profile Service submodule** workflow updates only the `profile-service` pointer
to its latest `main` commit on StudyMap's default branch (currently `develop`).
It skips unchanged pointers.

- Push `.github/workflows/update-profile-service-submodule.yml` and
  `scripts/update-profile-service-submodule.sh` to StudyMap's default branch.
  The workflow checks every 15 minutes and supports manual runs from **Actions**.
- Push `profile-service/.github/workflows/notify-studymap.yml` to the Profile
  repository's `main` branch. Add `STUDYMAP_DISPATCH_TOKEN` in that repository's
  Actions secrets, scoped to StudyMap with **Contents: Read and write**. Pushes
  to Profile `main` then send a `profile-service-main-updated` dispatch event.
- Without the secret, scheduled checks still work once the StudyMap workflow
  is published. StudyMap branch rules must allow the bot to push updates.
- This workflow shares the `update-studymap-submodules` concurrency group with
  the other submodule updaters.

### Roadmap AI Service submodule updates

The Roadmap AI Service link above always opens its `main` branch. The **Update
Roadmap AI Service submodule** workflow updates only the `roadmap-ai-service`
pointer to its latest `main` commit on StudyMap's default branch (currently
`develop`). It skips unchanged pointers.

- Push `.github/workflows/update-roadmap-ai-service-submodule.yml` and
  `scripts/update-roadmap-ai-service-submodule.sh` to StudyMap's default branch.
  The workflow checks every 15 minutes and supports manual runs from **Actions**.
- Push `roadmap-ai-service/.github/workflows/notify-studymap.yml` to the Roadmap
  AI repository's `main` branch. Add `STUDYMAP_DISPATCH_TOKEN` in that repository's
  Actions secrets, scoped to StudyMap with **Contents: Read and write**. Pushes
  to `main` then send a `roadmap-ai-service-main-updated` dispatch event.
- Without the secret, scheduled checks still work once the StudyMap workflow
  is published. StudyMap branch rules must allow the bot to push updates.
- This workflow shares the `update-studymap-submodules` concurrency group with
  the other submodule updaters.

### Roadmap Service submodule updates

The Roadmap Service link above always opens its `main` branch. The **Update
Roadmap Service submodule** workflow updates only the `roadmap-service` pointer
to its latest `main` commit on StudyMap's default branch (currently `develop`).
It skips unchanged pointers.

- Push `.github/workflows/update-roadmap-service-submodule.yml` and
  `scripts/update-roadmap-service-submodule.sh` to StudyMap's default branch.
  The workflow checks every 15 minutes and supports manual runs from **Actions**.
- Push `roadmap-service/.github/workflows/notify-studymap.yml` to the Roadmap
  repository's `main` branch. Add `STUDYMAP_DISPATCH_TOKEN` in that repository's
  Actions secrets, scoped to StudyMap with **Contents: Read and write**. Pushes
  to `main` then send a `roadmap-service-main-updated` dispatch event.
- Without the secret, scheduled checks still work once the StudyMap workflow
  is published. StudyMap branch rules must allow the bot to push updates.
- This workflow shares the `update-studymap-submodules` concurrency group with
  the other submodule updaters.

### Spring Boot Admin Server submodule updates

The Spring Boot Admin Server link above always opens its `main` branch. The
**Update Spring Boot Admin Server submodule** workflow updates only the
`spring-boot-admin-server` pointer to its latest `main` commit on StudyMap's
default branch (currently `develop`). It skips unchanged pointers.

- Push `.github/workflows/update-spring-boot-admin-server-submodule.yml` and
  `scripts/update-spring-boot-admin-server-submodule.sh` to StudyMap's default
  branch. The workflow checks every 15 minutes and supports manual runs from
  **Actions**.
- Push `spring-boot-admin-server/.github/workflows/notify-studymap.yml` to the
  Spring Boot Admin Server repository's `main` branch. Add
  `STUDYMAP_DISPATCH_TOKEN` in that repository's Actions secrets, scoped to
  StudyMap with **Contents: Read and write**. Pushes to `main` then send a
  `spring-boot-admin-server-main-updated` dispatch event.
- Without the secret, scheduled checks still work once the StudyMap workflow
  is published. StudyMap branch rules must allow the bot to push updates.
- This workflow shares the `update-studymap-submodules` concurrency group with
  the other submodule updaters.

### Storage Service submodule updates

The Storage Service link above always opens its `main` branch. The **Update
Storage Service submodule** workflow updates only the `storage-service` pointer
to its latest `main` commit on StudyMap's default branch (currently `develop`).
It skips unchanged pointers.

- Push `.github/workflows/update-storage-service-submodule.yml` and
  `scripts/update-storage-service-submodule.sh` to StudyMap's default branch.
  The workflow checks every 15 minutes and supports manual runs from **Actions**.
- Push `storage-service/.github/workflows/notify-studymap.yml` to the Storage
  repository's `main` branch. Add `STUDYMAP_DISPATCH_TOKEN` in that repository's
  Actions secrets, scoped to StudyMap with **Contents: Read and write**. Pushes
  to `main` then send a `storage-service-main-updated` dispatch event.
- Without the secret, scheduled checks still work once the StudyMap workflow
  is published. StudyMap branch rules must allow the bot to push updates.
- This workflow shares the `update-studymap-submodules` concurrency group with
  the other submodule updaters.

## Project Structure

```
memap-org-all-repo/
├── api-gateway/              # Spring Cloud Gateway (port 8090)
├── profile-service/          # User profiles, MySQL + Redis (port 8082)
├── roadmap-service/          # Roadmap CRUD, MongoDB + Redis (port 8083/9083)
├── roadmap-ai-service/       # AI features, Spring AI + pgvector (port 8085)
├── notification-serice/      # Real-time notifications, SSE (port 8091)
├── payment-service/          # Stripe integration, credits/subscriptions (port 8087)
├── storage-service/          # File storage, MinIO + local (port 8088)
├── hocuspocus-server/        # WebSocket collaboration server (port 1234)
├── spring-boot-admin-server/ # Monitoring dashboard (port 8095)
├── memap-frontend/           # User-facing React SPA (port 5173)
├── memap-admin-frontend/     # Admin Next.js app (port 4000)
├── docs/                     # Documentation
├── docker-compose.yml        # Full stack orchestration
└── openspec/                 # OpenSpec change management
```

## License

Private -- All rights reserved.
