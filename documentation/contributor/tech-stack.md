---
title: "Technology Stack Specification"
description: "A comprehensive overview of the technologies, tools, and platforms used to build the newsletter application, including versions, rationale, and architecture."
version: "1.0.0"
status: "stable"
type: "architecture"
updated: "2025-08-19"
authors: ["engineering-team"]
related:
  - "./architecture.md"
  - "./backend-architecture.md"
tags: ["tech-stack", "pnpm", "nextjs", "hono", "cloudflare-workers", "drizzle", "postgresql", "resend"]
---

# Technology Stack Specification

## Table of Contents

1.  [Overview](#1-overview)
2.  [Core Technology Stack](#2-core-technology-stack)
3.  [Application Architecture](#3-application-architecture)
    -   [Deployable Applications (`apps/`)](#31-deployable-applications-apps)
    -   [Shared Packages (`packages/`)](#32-shared-packages-packages)
4.  [Development & Deployment](#4-development--deployment)
    -   [Local Development Stack](#41-local-development-stack)
    -   [Deployment Pipeline](#42-deployment-pipeline)
5.  [Technology Rationale](#5-technology-rationale)

## 1. Overview

The newsletter application uses a modern, production-ready technology stack optimized for developer experience, performance, and scalability. The stack emphasizes TypeScript-first development with edge deployment capabilities and a simple monorepo architecture.

## 2. Core Technology Stack

| Technology | Version | Purpose | Rationale |
|------------|---------|---------|-----------|
| **Node.js** | >=18.17.0 | Runtime | Required by tooling and Workers dev ecosystem |
| **pnpm Workspaces** | - | Monorepo Management | Efficient package management with workspace protocols |
| **Justfile** | - | Task Automation | Simple task automation with clear command syntax |
| **Next.js** | 14.x | Frontend Framework | React framework with App Router for SSR |
| **React** | 18.2.x | UI Library | Mature ecosystem; compatible with Next.js 14 |
| **TypeScript** | 5.x | Language | Type-safe development across all components |
| **Hono** | 4.9.x | Backend APIs | Lightweight, high-performance framework optimized for edge environments |
| **Cloudflare Workers** | - | Backend Deployment | Global edge deployment for API services |
| **Wrangler** | 4.30.x | Workers CLI | First-class tooling for Cloudflare Workers |
| **PostgreSQL** | 15 | Database | Robust relational database |
| **Docker Compose** | v3.8 | Local Environment | Orchestrates local PostgreSQL container |
| **NeonDB** | - | Cloud Database | Serverless Postgres for production |
| **Drizzle ORM** | 0.44.x | Database ORM | Type-safe SQL query builder with migration support |
| **Resend** | 6.0.x | Email Service | Modern email API with TypeScript support |
| **Zod** | 4.0.x | Validation | Runtime validation for API and types package |
| **Biome.js** | 1.9.x | Lint & Format | Fast linting and formatting |
| **Tailwind CSS** | 3.3.x | Styling | Utility-first CSS framework for the web app |

## 3. Application Architecture

### 3.1. Deployable Applications (`apps/`)

| Application | Technology Stack | Deployment Target | Purpose |
|-------------|------------------|-------------------|---------|
| **web-app** | Next.js 14 + TypeScript | Vercel/Netlify | User interface for authoring and public viewing |
| **api-gateway** | Hono + TypeScript | Cloudflare Workers | RESTful API for post management |
| **cron-trigger** | Hono + TypeScript | Cloudflare Workers | Scheduled publishing and notifications |

### 3.2. Shared Packages (`packages/`)

| Package | Primary Technology | Dependencies | Purpose |
|---------|-------------------|--------------|---------|
| **db** | Drizzle ORM + PostgreSQL | Neon client | Database schemas, migrations, queries |
| **core** | TypeScript (pure) | None | Domain entities and business logic |
| **types** | TypeScript + Zod | Zod schemas | Shared types and validation |
| **email** | TypeScript + Resend | Resend SDK | Email service abstraction |

## 4. Development & Deployment

### 4.1. Local Development Stack
```text
Local Environment
├── Docker Compose → PostgreSQL database
├── Next.js dev server → Frontend development (port 3000)
├── Wrangler dev → API development (port 8787)
└── Justfile recipes → Task automation
```

### 4.2. Deployment Pipeline
```text
Deployment Strategy
├── web-app → Static hosting (Vercel/Netlify)
├── api-gateway → Cloudflare Workers (global edge)
├── cron-trigger → Cloudflare Workers (scheduled)
└── Database → NeonDB (serverless Postgres)
```

## 5. Technology Rationale

-   **Monorepo Strategy**: `pnpm` workspaces provide efficient dependency management without the complexity of tools like Turborepo, suitable for this project's scale.
-   **Edge-First Architecture**: Cloudflare Workers and Hono are used for their low-latency, scalable, and cost-effective serverless execution model.
-   **Database Strategy**: PostgreSQL is a robust relational database. Drizzle ORM provides a lightweight, type-safe query builder. NeonDB offers a serverless Postgres solution for production.
-   **Email Integration**: Resend provides a modern, developer-friendly API for transactional emails.
