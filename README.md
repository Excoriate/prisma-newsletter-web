<div align="center">

# 🚀 Prisma Newsletter (Challenge)

A full-stack TypeScript application for a personal newsletter, built with a serverless-first architecture and a pnpm monorepo.

[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Contributors](https://img.shields.io/badge/contributors-welcome-orange.svg)](#)

</div>

---

## 📋 Table of Contents

- [🚀 Prisma Newsletter (Challenge)](#-prisma-newsletter-challenge)
  - [📋 Table of Contents](#-table-of-contents)
  - [🔍 Overview](#-overview)
  - [✨ Features](#-features)
  - [🏛️ Architecture](#️-architecture)
  - [🛠️ Tech Stack](#️-tech-stack)
  - [🏁 Getting Started](#-getting-started)
    - [Prerequisites](#prerequisites)
    - [Installation \& Setup](#installation--setup)
  - [📚 Documentation](#-documentation)
    - [For Contributors](#for-contributors)
    - [For Maintainers](#for-maintainers)
  - [🤝 Contributing](#-contributing)
  - [📄 License](#-license)

---

## 🔍 Overview

This project is a comprehensive newsletter management system that demonstrates modern full-stack development practices. It includes features for post authoring, a public read-only web view of posts, and a RESTful API for retrieving content. The architecture is designed for scalability, maintainability, and a clean separation of concerns.

## ✨ Features

| Feature | Description | Status |
| --- | --- | --- |
| **Post Authoring System** | Rich text content creation and editing interface | ☑️ Partially completed (Backend completed) |
| **Public Post Viewing Interface** | Clean, responsive reading experience for published posts | ✅ Completed  |
| **Newsletter Subscription Management** | Email subscription form for new subscribers | 🚧 Pending  |
| **RESTful API for Post Retrieval** | GET endpoints for retrieving posts with full content | ✅ Completed  |
| **Post Scheduling System** | Ability to schedule posts for future publication | 🚧 Pending  |
| **Email Notification Service** | Automated email delivery to subscribers upon post publication | 🚧 Pending  |

## 🏛️ Architecture

The application is a **full-stack, serverless-first application** built within a package-based monorepo.

- **Frontend**: A **Next.js** application provides the user interface for both public post viewing and the private authoring dashboard.
- **Backend**: The backend consists of multiple **Hono** applications running on **Cloudflare Workers** at the edge.
- **Database**: A **PostgreSQL** database (managed by NeonDB) serves as the single source of truth, accessed via **Drizzle ORM**.
- **Email Service**: **Resend** is integrated for transactional email delivery.

```mermaid
graph TB
    subgraph "Clients"
        direction TB
        WebApp["💻 Next.js Web App<br/>(apps/web-app)"]
        Internet["🌐 Other Clients"]
    end

    subgraph CF["☁️ Cloudflare Global Network"]
        direction TB
        APIGateway["🚀 API Gateway Worker<br/>(apps/api-gateway)"]
        CronWorker["⏰ Cron Trigger Worker<br/>(apps/cron-trigger)"]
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

## 🛠️ Tech Stack

- **Monorepo**: pnpm Workspaces
- **Frontend**: Next.js 14 & React 18
- **Backend**: Hono on Cloudflare Workers
- **Database**: PostgreSQL & Drizzle ORM
- **Email**: Resend
- **Tooling**: Justfile, Biome.js, Docker

## 🏁 Getting Started

### Prerequisites

- Docker
- Node.js ≥ 18.17 & pnpm
- Wrangler CLI
- just

### Installation & Setup

1. **Install Dependencies**:

    ```bash
    just install
    ```

2. **Start Database & Seed**:

    ```bash
    just db-setup
    ```

3. **Run Applications**:

    ```bash
    # In one terminal, start the API
    just dev-api-gateway

    # In another terminal, start the web app
    just dev-web-app
    ```

The web app will be available at `http://localhost:3000` and the API at `http://127.0.0.1:8787`.

## 📚 Documentation

### For Contributors

- [Architecture Overview](./documentation/contributor/architecture.md)
- [API Gateway Service](./documentation/contributor/api-gateway-service.md)
- [Web App Service](./documentation/contributor/web-app-service.md)
- [Cron Trigger Service](./documentation/contributor/cron-trigger-service.md)
- [Technology Stack](./documentation/contributor/tech-stack.md)

### For Maintainers

- [Database Migrations](./documentation/maintainer/db-migrations.md)
- [Local Database Setup](./documentation/maintainer/setup-db-locally.md)

## 🤝 Contributing

Contributions are welcome! Please see our [Contributing Guide](CONTRIBUTING.md) for more details.

## 📄 License

This project is licensed under the [MIT License](LICENSE).

> [!NOTE]
>
> ## Technical Questions & Decisions
>
> ### Technology Stack Selection
>
> **Q: What were the reasons behind choosing this technology stack?**
>
> **A:** The stack was chosen for its modern, serverless-first approach, emphasizing performance and developer experience, and with the goal of delivering a MVP in a short time (4 hours is a bit short, but I'm not sure if I could have done better...):
>
> - **Hono on Cloudflare Workers** - Provides highly scalable, low-latency API layer with edge computing benefits. Additionally, I'm familiar with it, and it's a good fit for this project.
> - **Next.js** - Not my first choice. I'd have used Tanstack Start - but time was a constraint.
> - **Drizzle ORM** - Offers type-safe database access without heavy ORM overhead, perfect for TypeScript-first development - Additionally, I'm more familiar with it than Prisma.
> - **PostgreSQL + Neon**: I chose Neon for its developer-friendly PostgreSQL approach. It gives me serverless database capabilities with easy branching and seamless scaling. The ability to independently scale compute and storage means I can optimize costs and performance as the newsletter platform grows. Zero-downtime migrations and automatic dev/test environments are huge productivity boosters. However, for the time constraint, I'm not using Neon's branching feature, and just rely on the local database.
> - **Resend** - Modern email API with excellent deliverability for newsletter functionality. Just familiar with it, and it has an incredible devexperience.
>
> ### Trade-offs & Compromises
>
> **Q: What trade-offs were made and why were they acceptable?**
>
> **A:** Several compromises were made to meet the time constraint while delivering core functionality:
>
> - Cound't implement the authentication system, due to time constraint.
> - Cound't implement the newsletter subscription system, due to time constraint.
> - Rate-limit is a must, specially when fronting the API(s) - I couldn't finish it on time.
> - NextJS is not my first choice, but I'm familiar with it, and it's a good fit for this project. Mostly motivated by the fact that I was running out of time!
>
> ### Future Improvements & Timeline
>
> **Q: What improvements would you add with more time?**
>
> **A:** With a day, I'd have completed the MVP, if not all. I'd have completed the rate-limit, the worker implementation entirely testeable on Cloudflare, and more importantly, the cron integration with Resend.
>
>
> ### Production Deployment Strategy
>
> **Q: How would you deploy this application in a production-ready way?**
>
> **A:** Production deployment leverages Cloudflare's edge infrastructure for maximum performance and reliability:
>
> #### Cloudflare Workers Deployment
>
> 1. **API Gateway Worker** (`apps/api-gateway`):
>    - Deploy using `wrangler deploy` with production bindings (which I couldn't complete on time, but they're set in the code, and testable just setting the .env file)
>    - Configure custom domain with SSL termination at edge
>    - Set up environment-specific secrets via `wrangler secret put`
>    - Enable Cloudflare Analytics for request monitoring
>
> 2. **Cron Trigger Worker** (`apps/cron-trigger`):
>    - Deploy with scheduled triggers defined in `wrangler.toml`
>    - Configure cron expressions for newsletter publishing and cleanup tasks
>    - Implement dead letter queues if possible (I'm not familiar if Cloudflare has an offering for this - otherwise, I'd use an alternatiove)
>
> #### Frontend Deployment Options
>
> **Cloudflare Pages**
>
> - Deploy Next.js app directly to Cloudflare Pages with Edge Runtime
> - Leverage `@cloudflare/next-on-pages` for optimal edge performance
> - Configure custom domain with automatic SSL and global CDN
> - Enable preview deployments for branch-based testing
>
> #### Database & External Services
>
> 1. **NeonDB Configuration**:
>    - Production database with connection pooling enabled
>    - Configure read replicas for query optimization
>    - Set up automated backups with point-in-time recovery (I'm not familiar if Neon has an offering for this - otherwise, I'd use an alternatiove)
>    - Use connection strings as Cloudflare Worker secrets
>
> 2. **Resend Integration**:
>    - API keys stored as encrypted Worker secrets
>    - Configure webhook endpoints for delivery status tracking
>    - Implement retry logic with exponential backoff
>
> #### CI/CD Pipeline
>
> 1. **GitHub Actions Workflow mixed with Dagger.io for max. DevEx!**:
>    - Build and test all packages in monorepo
>    - Run Drizzle migrations against staging database
>    - Deploy workers using wrangler with environment-specific configs
>    - Deploy frontend to Cloudflare Pages or external platform
>    - Run integration tests against deployed endpoints (which I didn't develop, but there are tests in the tests/ folder which I developed for local tests!)
>
> #### Security & Monitoring
>
> 1. **Cloudflare Security**:
>    - Enable WAF with custom rules for API protection
>    - Configure rate limiting at edge level (1000 req/min per IP)
>    - Set up DDoS protection and bot management
>    - Implement IP allowlisting for admin endpoints
>
> 2. **Observability**:
>    - Cloudflare Analytics for request metrics and performance
>    - Worker logs via `wrangler tail` and log shipping to external services
>    - Custom metrics using Cloudflare Analytics Engine
>    - Uptime monitoring with Cloudflare Health Checks
>
>    - Feature flags using Cloudflare KV for gradual rollouts
