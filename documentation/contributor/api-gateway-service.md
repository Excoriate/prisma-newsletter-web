---
title: "API Gateway Service Documentation"
description: "Comprehensive documentation for the Hono-based API Gateway service running on Cloudflare Workers, including architecture, endpoints, and implementation details."
version: "1.0.0"
status: "stable"
type: "architecture"
updated: "2025-08-19"
authors: ["engineering-team"]
related:
  - "./architecture.md"
  - "./tech-stack.md"
tags: ["api-gateway", "hono", "cloudflare-workers", "rest-api", "backend"]
---

# API Gateway Service

## 1. Overview

The API Gateway is a high-performance, edge-first RESTful service built with Hono and deployed on Cloudflare Workers. It serves as the primary backend for the newsletter application, handling all data operations for posts, subscribers, and more. Its serverless architecture ensures low-latency responses, automatic scalability, and robust security.

## 2. Architecture

### 2.1. Architectural Vision

The backend follows a layered (Clean Architecture) approach, ensuring a clear separation of concerns. The core business logic is framework-agnostic, making it portable and highly testable. The entire stack is built with TypeScript for end-to-end type safety.

### 2.2. System Components Diagram

```mermaid
graph TB
    subgraph "Clients"
        direction TB
        WebApp["💻 Next.js Web App"]
        Internet["🌐 Other Clients"]
    end

    subgraph CF["☁️ Cloudflare Global Network"]
        direction TB
        APIGateway["🚀 API Gateway Worker"]
        CronWorker["⏰ Cron Trigger Worker"]
    end

    subgraph External["🔗 External Services"]
        direction TB
        NeonDB["🗄️ Neon Serverless PostgreSQL"]
        ResendSvc["📮 Resend Email Service"]
    end

    WebApp -->|HTTPS API Calls| APIGateway
    Internet -->|HTTPS API Calls| APIGateway
    APIGateway -.->|Secure TLS| NeonDB
    CronWorker -.->|Secure TLS| NeonDB
    APIGateway -.->|API Calls| ResendSvc
    CronWorker -.->|Email Delivery| ResendSvc
```

### 2.3. Logical Request Flow

```mermaid
sequenceDiagram
    participant Client
    participant Hono as Hono Router & Middleware
    participant Routes
    participant Services
    participant Core
    participant DB

    Client->>Hono: HTTPS Request
    Hono->>Routes: Route to endpoint
    Routes->>Services: Call Service Layer
    Services->>Core: Execute Business Logic
    Core->>DB: Execute Database Operation
    DB-->>Core: Return Domain Objects
    Core-->>Services: Return Result
    Services-->>Routes: Return Result
    Routes-->>Hono: Formulate HTTP Response
    Hono-->>Client: Return JSON Response
```

### 2.4. Directory Structure

The `api-gateway` service is organized as follows:

```text
/apps/api-gateway
├── src/
│   ├── index.ts              # Hono entrypoint, router, and global middleware
│   ├── routes/               # API route definitions
│   ├── middleware/           # Request middleware (CORS, validation, etc.)
│   └── services/             # Business logic services
├── package.json
├── tsconfig.json
└── wrangler.toml             # Cloudflare Worker configuration
```

## 3. API Endpoints

The API is versioned under `/api`. The following endpoints are available:

### 3.1. Posts

| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/api/posts` | List published posts with filtering and pagination. |
| `GET` | `/api/posts/:id` | Get a single published post by its ID. |
| `POST` | `/api/posts` | Create a new post (draft by default). |

**GET /api/posts Query Parameters:**

- `limit` (number, optional, 1-100): Number of posts to return.
- `cursor` (string, optional): For pagination.
- `from` (ISO 8601, optional): Filter posts published after this date.
- `to` (ISO 8601, optional): Filter posts published before this date.

### 3.2. Subscribers

| Method | Path | Description |
| :--- | :--- | :--- |
| `POST` | `/api/subscribe` | Subscribe a new user to the newsletter. |
| `POST` | `/api/unsubscribe` | Unsubscribe a user from the newsletter. |

### 3.3. Health Check

| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Check the health status of the API service. |

### 3.4. Webhooks

| Method | Path | Description |
| :--- | :--- | :--- |
| `POST` | `/api/webhooks/resend` | Handle incoming webhooks from Resend for email events. |

## 4. Technology Stack

- **Framework**: Hono
- **Runtime**: Cloudflare Workers
- **Language**: TypeScript
- **Database**: PostgreSQL (via NeonDB) with Drizzle ORM
- **Validation**: Zod
- **Deployment**: Wrangler CLI

## 5. Local Development & Testing

### 5.1. Running Locally

1.  **Start the database:**
    ```bash
    just db-up
    ```
2.  **Run the API service:**
    ```bash
    just dev-api-gateway
    ```
    The API will be available at `http://127.0.0.1:8787`.

### 5.2. Testing Endpoints

**List Posts:**
```bash
curl -s "http://127.0.0.1:8787/api/posts?limit=5" | jq
```

**Get a Single Post (replace `<id>`):**
```bash
curl -s "http://127.0.0.1:8787/api/posts/<id>" | jq
```

## 6. Security & Production

- **Input Validation**: All incoming requests are validated using Zod schemas.
- **CORS**: Cross-Origin Resource Sharing is handled via middleware, configured for allowed origins.
- **Error Handling**: A centralized error handler provides consistent and safe error responses.
- **Secrets Management**: All secrets (e.g., `DATABASE_URL`, `RESEND_API_KEY`) are managed via Cloudflare Worker secrets.
- **Rate Limiting**: A placeholder for rate limiting is in place, which can be integrated with Cloudflare's rate limiting features.
