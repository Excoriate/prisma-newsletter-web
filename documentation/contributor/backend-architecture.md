---
title: "Backend and Data Architecture"
description: "A comprehensive overview of the backend architecture, including the API, data model, and data migration strategy for the newsletter application."
version: "1.0.0"
status: "stable"
type: "architecture"
updated: "2025-08-19"
authors: ["engineering-team"]
related:
  - "./architecture.md"
  - "./tech-stack.md"
tags: ["backend", "data-model", "migration", "hono", "cloudflare-workers", "drizzle", "postgresql", "neon"]
---

# Backend and Data Architecture

## Table of Contents

1.  [Architectural Vision & Principles](#1-architectural-vision--principles)
2.  [Architectural Diagrams](#2-architectural-diagrams)
    -   [Logical Request Flow](#21-logical-request-flow)
    -   [Physical System Components](#22-physical-system-components)
3.  [Component Breakdown](#3-component-breakdown)
4.  [Data Model and Persistence](#4-data-model-and-persistence)
    -   [Design Philosophy](#41-design-philosophy)
    -   [Entity Relationship Diagram (ERD)](#42-entity-relationship-diagram-erd)
    -   [Table Definitions](#43-table-definitions)
5.  [Data Migration](#5-data-migration)
6.  [Security & Scalability](#6-security--scalability)

## 1. Architectural Vision & Principles

The backend architecture for the newsletter service API is built with Hono and deployed on Cloudflare Workers. The design follows a layered (Clean Architecture) approach for clear separation of concerns, high cohesion, and low coupling.

- **Simplicity & Elegance**: Distinct, single-responsibility layers; each component has a clear purpose.
- **Type-Safety End-to-End**: TypeScript + Zod-based validation from edge to database.
- **Framework-Agnostic Core**: Core business logic is decoupled from Hono for portability and testability.
- **Production-Grade Security**: Middleware-driven validation, error handling, and secure headers.
- **Serverless & Scalable by Design**: Stateless, edge-executed, optimized for Neon serverless Postgres.

## 2. Architectural Diagrams

### 2.1. Logical Request Flow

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

### 2.2. Physical System Components

```mermaid
graph TB
    subgraph "Clients"
        direction TB
        WebApp["💻 Next.js Web App<br/>(apps/web-app)<br/>(Vercel/Netlify)"]
        Internet["🌐 Other Clients<br/>(e.g., Mobile, CLI)"]
    end

    subgraph CF["☁️ Cloudflare Global Network"]
        direction TB
        APIGateway["🚀 API Gateway Worker<br/>(apps/api-gateway)"]
        CronWorker["⏰ Cron Trigger Worker<br/>(apps/cron-trigger)"]
    end

    subgraph External["🔗 External Services"]
        direction TB
        NeonDB["🗄️ Neon Serverless Platform<br/>(PostgreSQL)"]
        ResendSvc["📮 Resend Email Service"]
    end

    WebApp -->|HTTPS API Calls| APIGateway
    Internet -->|HTTPS API Calls| APIGateway
    APIGateway -.->|Secure TLS| NeonDB
    CronWorker -.->|Secure TLS| NeonDB
    APIGateway -.->|API Calls| ResendSvc
    CronWorker -.->|Email Delivery| ResendSvc
```

## 3. Component Breakdown

The backend is composed of several key components within the monorepo:

- **Hono Entrypoint (`apps/api-gateway/src/index.ts`)**: The composition root where the app is instantiated, global middleware is applied, and route groups are registered.
- **Routes Layer (`apps/api-gateway/src/routes/`)**: Defines the API endpoints for posts, subscribers, and webhooks.
- **Middleware Layer (`apps/api-gateway/src/middleware/`)**: Handles cross-cutting concerns like CORS, validation, rate limiting, and error handling.
- **Services Layer (`apps/api-gateway/src/services/`)**: Coordinates business logic and integrates with external services.
- **Core Package (`packages/core`)**: Contains framework-agnostic domain logic and business rules.
- **Database Package (`packages/db`)**: Manages Drizzle ORM schemas, migrations, and type-safe queries.
- **Types Package (`packages/types`)**: Provides shared TypeScript types and Zod validation schemas.
- **Email Package (`packages/email`)**: Abstracts the Resend email service integration.

## 4. Data Model and Persistence

### 4.1. Design Philosophy

- **Clarity over complexity**: The schema is intentionally minimal to directly satisfy the core requirements.
- **Data integrity**: Enforced through appropriate types, `NOT NULL` constraints, foreign keys, and enums.
- **Performance by design**: Indexes are placed on frequently queried columns.

### 4.2. Entity Relationship Diagram (ERD)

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

### 4.3. Table Definitions

- **`users`**: Stores authors who can create posts. This future-proofs the application for multi-author scenarios.
- **`posts`**: Holds the newsletter content and its lifecycle metadata (e.g., `status`, `published_at`, `scheduled_for`).
- **`subscribers`**: Tracks newsletter subscribers and their status (`active` or `unsubscribed`).
- **`email_deliveries`**: A log to track the status of email notifications sent to subscribers for each post.

## 5. Data Migration

Database migrations are handled using **Drizzle Kit**, which generates SQL files from the Drizzle ORM schema definitions. This SQL-first approach ensures that migrations are clear, portable, and can be executed reliably against both a local Dockerized PostgreSQL instance and the production Neon serverless database.

## 6. Security & Scalability

- **Security**: Handled through middleware for input validation (Zod), secure headers, CORS, and centralized error handling. Secrets are managed via Cloudflare Worker secrets.
- **Scalability**: The architecture is inherently scalable due to its serverless nature. Stateless Cloudflare Workers can scale horizontally, and the Neon serverless database handles connection management automatically.
