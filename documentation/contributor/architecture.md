---
title: "Comprehensive System Architecture"
description: "A single-source-of-truth document detailing the full-stack architecture of the newsletter application, including system components, technology stack, code organization, data model, and user flows."
version: "1.0.0"
status: "stable"
type: "architecture"
updated: "2025-08-19"
authors: ["engineering-team"]
related:
  - "../docs/05_architecture/backend-architecture.md"
  - "../docs/05_architecture/code-organization.md"
  - "../docs/05_architecture/data-model.md"
  - "../docs/05_architecture/tech-stack.md"
  - "../docs/05_architecture/web-app-user-flows.md"
tags: ["architecture", "full-stack", "serverless", "monorepo", "nextjs", "hono", "cloudflare-workers", "drizzle", "postgresql"]
---

# Comprehensive System Architecture

## Table of Contents

1.  [Overview](#1-overview)
2.  [System Architecture Diagram](#2-system-architecture-diagram)
3.  [Technology Stack](#3-technology-stack)
4.  [Code Organization](#4-code-organization)
5.  [Backend Architecture](#5-backend-architecture)
6.  [Frontend Architecture](#6-frontend-architecture)
7.  [Data Model and Persistence](#7-data-model-and-persistence)
8.  [Data Migration](#8-data-migration)
9.  [External Services](#9-external-services)

## 1. Overview

This document provides a comprehensive overview of the newsletter application's architecture. The system is a modern, full-stack, serverless-first application designed for scalability, maintainability, and a clear separation of concerns. It is built as a package-based monorepo to promote code reuse and efficient development.

### Design Principles

- **Simplicity & Elegance**: Each component has a clear, single responsibility.
- **Type-Safety End-to-End**: TypeScript and Zod are used for validation from the edge to the database.
- **Framework-Agnostic Core**: The core business logic is decoupled from specific frameworks like Hono or Next.js.
- **Serverless & Scalable**: The architecture is designed to be stateless and run on the edge, leveraging serverless platforms for automatic scaling.

## 2. System Architecture Diagram

```mermaid
graph TB
    subgraph "Clients"
        direction TB
        WebApp["💻 Next.js Web App<br/>(apps/web-app)<br/>(Vercel/Netlify)"]
        Internet["🌐 Other Clients<br/>(e.g., Mobile, CLI)"]
    end

    subgraph CF["☁️ Cloudflare Global Network"]
        direction TB
        APIGateway["🚀 API Gateway Worker<br/>(apps/api-gateway)<br/>━━━━━━━━━━━━━━━<br/>• Hono Router<br/>• Routes & Middleware<br/>• Services Layer<br/>━━━━━━━━━━━━━━━<br/>📍 POST /api/posts<br/>📍 GET /api/posts<br/>📍 GET /api/posts/:id<br/>📍 POST /api/subscribe<br/>📍 DELETE /api/subscribe<br/>📍 POST /api/webhooks(/:provider)"]

        CronWorker["⏰ Cron Trigger Worker<br/>(apps/cron-trigger)<br/>━━━━━━━━━━━━━━━<br/>• Hono App<br/>• Scheduled Publishing<br/>• Email Notifications<br/>━━━━━━━━━━━━━━━<br/>🔄 Triggered by<br/>Cloudflare Cron"]
    end

    subgraph External["🔗 External Services"]
        direction TB
        NeonDB["🗄️ Neon Serverless Platform<br/>━━━━━━━━━━━━━━━<br/>📊 PostgreSQL Database<br/>━━━━━━━━━━━━━━━<br/>📝 posts<br/>👥 subscribers<br/>📧 email_deliveries"]

        ResendSvc["📮 Resend Email Service<br/>━━━━━━━━━━━━━━━<br/>📬 Newsletter Templates<br/>👤 Subscriber Management<br/>📈 Delivery Tracking<br/>🚫 Bounce Handling"]
    end

    WebApp -->|HTTPS API Calls| APIGateway
    Internet -->|HTTPS API Calls| APIGateway

    APIGateway -.->|Secure TLS| NeonDB
    CronWorker -.->|Secure TLS| NeonDB
    APIGateway -.->|API Calls| ResendSvc
    CronWorker -.->|Email Delivery| ResendSvc
    APIGateway <-.->|Coordination| CronWorker
```

## 3. Technology Stack

The application utilizes a modern, type-safe technology stack:

- **Monorepo**: pnpm Workspaces
- **Frontend**: Next.js 14 with App Router
- **Backend**: Hono on Cloudflare Workers
- **Database**: PostgreSQL with Drizzle ORM (local Docker, cloud via NeonDB)
- **Email**: Resend
- **Tooling**: Justfile, Biome.js, Docker Compose

## 4. Code Organization

The codebase is organized as a simple package-based monorepo that separates concerns between applications and reusable modules:

-   **`apps/`**: Contains deployable applications, including the `web-app` (Next.js), `api-gateway` (Hono), and a `cron-trigger` (Cloudflare Worker).
-   **`packages/`**: Contains shared code, including `db` (Drizzle schema), `core` (domain logic), `types` (shared TypeScript types), and `email` (email service abstraction).

```text
prisma-newsletter-web/
├── apps/
│   ├── web-app/
│   ├── api-gateway/
│   └── cron-trigger/
├── packages/
│   ├── db/
│   ├── core/
│   ├── types/
│   └── email/
├── .docker/
├── docs/
├── scripts/
├── package.json
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── docker-compose.yml
└── justfile
```

## 5. Backend Architecture

The backend is built with Hono and deployed on Cloudflare Workers, following a layered (Clean Architecture) approach.

### Logical Request Flow

```mermaid
sequenceDiagram
    participant Client
    participant Cloudflare as Cloudflare Edge
    participant Hono as Hono Router & Middleware
    participant Routes as API Routes Layer
    participant Services as Services Layer
    participant Core as Core Package (Domain Logic)
    participant DB as DB Package (Drizzle ORM)
    participant Types as Types Package (Validation)
    participant Email as Email Package (Resend)
    participant NeonDB as Neon (Postgres)
    participant Resend as Resend Email Service

    Client->>Cloudflare: HTTPS Request (e.g., POST /api/posts)
    Cloudflare->>Hono: Invoke Worker
    Hono->>Hono: 1. Apply Global Middleware (CORS, Logging, Security)
    Hono->>Routes: 2. Route to specific endpoint
    Routes->>Types: 3. Validate Input (Zod Schemas)
    Types-->>Routes: Validation Result
    Routes->>Services: 4. Call Service Layer
    Services->>Core: 5. Execute Business Logic
    Core->>DB: 6. Execute Database Operation
    DB->>NeonDB: 7. Serverless Connection
    NeonDB-->>DB: Return Data
    DB-->>Core: Return Domain Objects
    Core-->>Services: Return Business Result

    alt Post Published
        Services->>Email: 8. Trigger Email Notification
        Email->>Resend: 9. Send Newsletter Email
        Resend-->>Email: Delivery Confirmation
        Email-->>Services: Email Status
    end

    Services-->>Routes: Return Result
    Routes->>Hono: 10. Formulate HTTP Response
    Hono-->>Client: 11. Return JSON Response
```

## 6. Frontend Architecture

The frontend is a Next.js application using the App Router. It provides both public-facing pages for readers and a private dashboard for authors.

- **Public Routes**: `/`, `/posts/[id]`, `/subscribe`, `/unsubscribe`
- **Author Routes**: `/dashboard`, `/dashboard/posts`, `/dashboard/subscribers`, etc.

## 7. Data Model and Persistence

The data is stored in a PostgreSQL database, and the schema is managed with Drizzle ORM.

### Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    users {
        uuid id PK "Primary Key"
        varchar name "Author display name (nullable)"
        varchar email UK "Author unique email"
        timestamp created_at "Creation timestamp"
    }

    posts {
        uuid id PK "Primary Key"
        uuid author_id FK "Foreign Key to users.id"
        varchar title "Post title (required)"
        text content "Post content - Markdown/HTML (required)"
        varchar status "Lifecycle status: draft, scheduled, published, archived"
        timestamp created_at "Creation timestamp"
        timestamp updated_at "Last modification timestamp"
        timestamp published_at "Publication timestamp (nullable)"
        timestamp scheduled_for "Scheduled publication time (nullable)"
    }

    subscribers {
        uuid id PK "Primary Key"
        varchar email UK "Subscriber unique email"
        varchar status "Subscription status: active, unsubscribed"
        timestamp created_at "Subscription timestamp"
    }

    email_deliveries {
        uuid id PK "Primary Key"
        uuid post_id FK "Foreign Key to posts.id"
        uuid subscriber_id FK "Foreign Key to subscribers.id"
        varchar email_service_id "External service delivery ID (nullable)"
        varchar status "Delivery status: pending, sent, delivered, failed, bounced"
        timestamp sent_at "Email sending timestamp (nullable)"
        timestamp delivered_at "Delivery confirmation timestamp (nullable)"
        timestamp created_at "Record creation timestamp"
    }

    users ||--o{ posts : "authors"
    posts ||--o{ email_deliveries : "triggers_emails_for"
    subscribers ||--o{ email_deliveries : "receives_emails"
```

## 8. Data Migration

Database migrations are handled using **Drizzle Kit**. Migrations are authored as SQL files, ensuring clarity and portability. The migration strategy is designed to be idempotent and supports both local (Docker) and cloud (Neon) environments.

## 9. External Services

- **NeonDB**: A serverless PostgreSQL platform used for the production database.
- **Resend**: An email API service used for sending newsletter and transactional emails.