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

- [API Gateway](api-gateway/README.md)
- [Profile Service](profile-service/README.md)
- [Roadmap Service](roadmap-service/README.md)
- [Roadmap AI Service](roadmap-ai-service/README.md)
- [Notification Service](notification-serice/README.md)
- [Payment Service](payment-service/README.md)
- [Storage Service](storage-service/README.md)
- [Hocuspocus Server](hocuspocus-server/README.md)
- [MeMap Frontend](memap-frontend/README.md)
- [MeMap Admin Frontend](memap-admin-frontend/README.md)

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
