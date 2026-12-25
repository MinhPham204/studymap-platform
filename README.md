# StudyMap

StudyMap is a learning platform built around visual roadmaps. Teachers design a roadmap as a graph of topics, attach lessons, quizzes, assignments and flashcards to each node, and assign it to their classes. Students follow the graph, study the material, get AI help on the node they are reading, and track their progress.

The system is made of Spring Boot microservices behind an API gateway, a real-time collaboration server, a React application and a Next.js admin panel. This repository ties them together: each component lives in its own repository and is included here as a **Git submodule**, with the Docker Compose files that run the whole stack.

> **About this public copy.** StudyMap is a three-person team project developed in private repositories. These public repositories keep the original commits, authors, dates and messages. Environment files, credentials and some internal notes were removed from the whole history, so commit hashes differ from the private ones and some older commits here may point to submodule commits that are not published. Some identifiers still use the project's earlier names, MeMap and TechMap.

## Contents

[Features](#features) · [Architecture](#architecture) · [Repositories](#repositories) · [Team](#team-and-contributions) · [Getting started](#getting-started) · [Testing](#testing) · [Documentation](#documentation)

## Features

| Area | What it does |
| --- | --- |
| **Roadmaps** | Drag-and-drop graph editor, draft and published versions, categories, sharing and permissions, comments, reactions, notes and glossary |
| **Real-time editing** | Several teachers edit the same draft at once with Y.js; a save is confirmed only after the draft is stored in MongoDB |
| **Classes** | Invitation codes, groups, announcements, roadmap allocation with schedules and deadlines, class dashboard and audit log |
| **Learning** | Quizzes with autosaved attempts, assignments and grading, flashcards, tracked study time, video-gated quizzes, saved items in My Learning |
| **AI** | Roadmap generation as a resumable background job, node chat grounded in the lesson content, node summaries, quiz and flashcard drafts that a teacher reviews before publishing |
| **Community** | Forum topics and posts, replies, reactions, images and clips, search, reports and moderation |
| **Billing** | Free and paid plans, AI credits, PayOS checkout, Stripe sandbox subscriptions with renewal, upgrade and cancellation |
| **Notifications** | Live in-app notifications over SSE, with retries and a dead-letter stream |
| **Administration** | Users and invitations, categories, community moderation, plan catalog, payment support, storage usage and audit trail |

## Architecture

```mermaid
flowchart TB
    Web[React app] -->|HTTPS / SSE| Gateway[API Gateway]
    Admin[Next.js admin] --> Gateway
    Web <-->|WebSocket, Y.js| Collab[Collaboration server]
    Web & Admin -.->|login| Keycloak[Keycloak]

    Gateway --> Profile & Roadmap & AI & Payment & Storage & Notification

    Collab -->|draft checkpoints| Redis[(Redis Streams)]
    Redis --> Roadmap
    Roadmap -->|notification events| Redis
    Redis --> Notification

    Roadmap <-->|gRPC| Storage
    Roadmap -->|gRPC| Profile
    Payment -->|events| Rabbit[[RabbitMQ]]
    Rabbit --> Profile & Notification & Storage
    Roadmap -.->|embedding sync, optional| Rabbit
    Rabbit -.-> AI

    Profile --> Postgres[(PostgreSQL)]
    AI --> Vector[(PostgreSQL + pgvector)]
    Roadmap & AI & Payment & Storage & Notification --> Mongo[(MongoDB)]
    Storage --> MinIO[(MinIO)]
    AI --> OpenAI[OpenAI / Tavily]
    Payment --> Pay[PayOS / Stripe]
```

Main design choices:

- **One entry point.** The gateway validates Keycloak tokens and checks that the account is still active. Services then apply their own role, ownership and membership rules.
- **Draft and published versions are separate.** Publishing creates an immutable version, so a class keeps working on the version it was assigned while the teacher continues editing.
- **Each service owns its data.** Services talk over REST, gRPC, Redis Streams and RabbitMQ instead of reading each other's databases.
- **Events survive failures.** Payment events are written to an outbox before they are sent to RabbitMQ; notification streams use consumer groups, retries and a dead-letter stream.
- **AI usage is accounted for.** Content-creating AI tasks are charged in credits, and a failed task is refunded once.

## Repositories

| Repository | Port | Role | Stack |
| --- | --- | --- | --- |
| [studymap-web](https://github.com/MinhPham204/studymap-web) | 5173 | Application for teachers and students | React 19, Vite 7, TypeScript, Redux Toolkit |
| [studymap-admin](https://github.com/MinhPham204/studymap-admin) | 4000 | Admin panel | Next.js 16, React 18, Ant Design 6 |
| [studymap-gateway](https://github.com/MinhPham204/studymap-gateway) | 8090 | Routing, authentication, CORS | Java 21, Spring Boot 4.0, Spring Cloud Gateway |
| [studymap-profile](https://github.com/MinhPham204/studymap-profile) | 8082, gRPC 9082 | Accounts, invitations, email | Java 21, Spring Boot 3.5, PostgreSQL |
| [studymap-roadmap](https://github.com/MinhPham204/studymap-roadmap) | 8083, gRPC 9083 | Roadmaps, learning, classes, community | Java 21, Spring Boot 3.5, MongoDB |
| [studymap-ai](https://github.com/MinhPham204/studymap-ai) | 8085 | Generation, node chat, embeddings | Java 21, Spring Boot 3.4, Spring AI 1.1, pgvector |
| [studymap-payment](https://github.com/MinhPham204/studymap-payment) | 8087 | Plans, credits, PayOS and Stripe | Java 21, Spring Boot 3.5, MongoDB |
| [studymap-storage](https://github.com/MinhPham204/studymap-storage) | 8088, gRPC 9088 | Files, access checks, quotas | Java 21, Spring Boot 3.5, MinIO, MongoDB |
| [studymap-notification](https://github.com/MinhPham204/studymap-notification) | 8091 | Notifications and SSE | Java 21, Spring Boot 3.5, MongoDB, Redis |
| [studymap-collab](https://github.com/MinhPham204/studymap-collab) | 1234 | Real-time draft editing | Node.js, TypeScript, Hocuspocus 3, Y.js |
| [studymap-monitor](https://github.com/MinhPham204/studymap-monitor) | 8095 | Service monitoring | Java 21, Spring Boot Admin |
| [studymap-docs](https://github.com/MinhPham204/studymap-docs) | – | Requirements, design documents, user manual | Markdown |

## Team and contributions

| Member | GitHub |
| --- | --- |
| Phạm Trần Nhật Minh | [@MinhPham204](https://github.com/MinhPham204) |
| Phan Tuấn Kiệt | [@Kietptk2k4](https://github.com/Kietptk2k4) |
| Trần Đình Vũ | [@vudinh158](https://github.com/vudinh158) |

### Phạm Trần Nhật Minh — selected work

| Area | What was built | Example commits |
| --- | --- | --- |
| AI learning content | Quiz and flashcard generation, lesson-first node chat, JWT verification and node authorization for AI tasks | [generation](https://github.com/MinhPham204/studymap-ai/commit/fec1a2b472d7a8c4422dba1bc2bbc71c7620e943), [node chat](https://github.com/MinhPham204/studymap-ai/commit/c76a8f9d6286326d75659b2914a3a54640b62996), [security](https://github.com/MinhPham204/studymap-ai/commit/73e375b038e18914a49fb03a74317dcdcfaccd19) |
| Assessment and analytics | Assessment publish lifecycle, quiz score analytics with teacher scope | [publish lifecycle](https://github.com/MinhPham204/studymap-roadmap/commit/876504f3ee1ca5eb56ef8c2b8d2d3da590000db5), [analytics](https://github.com/MinhPham204/studymap-roadmap/commit/e39ddc7f4c89e18b9979664d6a5629049cc06ce0) |
| My Learning and Community | Saved items, forum, reactions, reports and moderation, images and clips | [API](https://github.com/MinhPham204/studymap-roadmap/commit/e1e9e6acdabe92033524d04e909bd2649fed1460), [moderation](https://github.com/MinhPham204/studymap-roadmap/commit/8fe37fcc27bf1e4c24d42f3d521a498d2afb3b49), [forum UI](https://github.com/MinhPham204/studymap-web/commit/e205ab28d52057585a2f061d2ecd347d5bbe4c12) |
| Billing and AI credits | Stripe sandbox subscriptions, AI credit metering, idempotent refunds | [Stripe](https://github.com/MinhPham204/studymap-payment/commit/ae87fc2948027f67f799ca7eee78684e5d3b5eb1), [metering](https://github.com/MinhPham204/studymap-ai/commit/6d301ccfd9c822be8ecce39fdfa963c72486dd9d), [refunds](https://github.com/MinhPham204/studymap-payment/commit/1290f13cd32669c4adeb80343824cc9a6ebf2ef3) |

All commits by Minh: [web](https://github.com/MinhPham204/studymap-web/commits/main?author=MinhPham204) · [roadmap](https://github.com/MinhPham204/studymap-roadmap/commits/main?author=MinhPham204) · [AI](https://github.com/MinhPham204/studymap-ai/commits/main?author=MinhPham204) · [payment](https://github.com/MinhPham204/studymap-payment/commits/main?author=MinhPham204) · [platform](https://github.com/MinhPham204/studymap-platform/commits/main?author=MinhPham204)

## Getting started

StudyMap runs locally with Docker Compose. You need Git, Docker with Compose v2, and Node.js 22.12+ for the two frontends. Java 21 is only needed to run a service outside Docker.

### 1. Clone

```bash
git clone --recurse-submodules https://github.com/MinhPham204/studymap-platform.git
cd studymap-platform
```

### 2. Create the environment files

Real `.env` files are not tracked. Create them from the examples:

```powershell
# PowerShell
Get-ChildItem -Recurse -Depth 1 -Force -Filter ".env*.example" | ForEach-Object { $target = $_.FullName -replace '\.example$', ''; if (-not (Test-Path $target)) { Copy-Item $_.FullName $target } }
```

```bash
# Linux / macOS
find . -maxdepth 2 -name ".env*.example" -exec sh -c 'cp -n "$1" "${1%.example}"' _ {} \;
```

Then fill in the values that have no default:

| File | Variable | Note |
| --- | --- | --- |
| `.env` | `MEDIA_TOKEN_SECRET` | 32 random bytes in Base64: `openssl rand -base64 32` |
| `.env` | `NGROK_AUTHTOKEN` | Only for receiving PayOS webhooks; see step 4 to run without it |
| `studymap-ai/.env` | `OPENAI_API_KEY`, `TAVILY_API_KEY` | Needed by the AI service |
| `studymap-payment/.env` | `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY` | The payment service does not start while these are empty. Real checkout needs a PayOS account |

Replace the `change-me` placeholders as well if the stack is reachable from other machines.

### 3. Initialize MongoDB (first start only)

MongoDB runs as a single-node replica set because the services use transactions:

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d --wait mongodb
docker compose exec -T mongodb mongosh --quiet --eval 'rs.initiate({_id:"rs0",members:[{_id:0,host:"mongodb:27017"}]})'
```

### 4. Start the backend

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d --build
```

The development file adds a local Keycloak with the `tech_map` realm already imported. Add `--scale ngrok=0` to run without the webhook tunnel.

When the profile service is healthy, add application profiles for the three demo accounts:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File keycloak/seed-dev-profiles.ps1
```

The accounts are `teacher.dev`, `student.dev` and `admin.dev`. Their local-only passwords are in [keycloak/README.md](keycloak/README.md).

### 5. Start the frontends

Run each one in its own terminal:

```bash
cd studymap-web
npm ci
npm run dev
```

```bash
cd studymap-admin
npm install
npm run dev
```

| Application | URL |
| --- | --- |
| Web application | http://localhost:5173 |
| Admin panel | http://localhost:4000 |
| Gateway and Swagger UI | http://localhost:8090/swagger-ui.html |
| Keycloak | http://localhost:8080 |
| Spring Boot Admin | http://localhost:8095 |
| RabbitMQ management | http://localhost:15672 |
| MinIO console | http://localhost:9001 |

Keep ports 5173 and 4000: they are the redirect URLs registered in the imported realm.

A fresh install has no roadmap categories, and a category is required to create a roadmap. Sign in to the admin panel as `admin.dev`, open **Roadmap Categories**, add a group, then create at least one category.

To stop the stack and keep its data:

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml down
```

### Card payments

Card subscriptions use a Stripe sandbox and are off by default. To turn them on, fill in `.env.stripe.local` as described in [studymap-payment](https://github.com/MinhPham204/studymap-payment#stripe-sandbox).

## Testing

Each repository has its own tests and README. From a service directory:

```bash
./mvnw test        # Java services; use ./mvnw.cmd on Windows
npm test -- --run  # studymap-web
yarn test          # studymap-collab
```

Some Java tests start a full Spring context or Testcontainers, so they need Docker or the local infrastructure.

## Documentation

- [studymap-docs](https://github.com/MinhPham204/studymap-docs): business requirements, class and sequence diagrams, user manual
- [keycloak/README.md](keycloak/README.md): local realm, clients and accounts

## Project structure

```text
studymap-platform/
├── studymap-*/                # One submodule per repository listed above
├── docker-compose.yml         # Backend services and infrastructure
├── docker-compose.dev.yml     # Local Keycloak, AI database, local URLs
├── keycloak/                  # Realm import, login theme, demo profiles
├── scripts/                   # Submodule updates and demo data
└── .github/workflows/         # Submodule updaters, started manually or by dispatch
```

To move a submodule to the latest commit of its repository:

```bash
git submodule update --remote studymap-web
```

## License

Private — all rights reserved. The code is published for viewing only.
