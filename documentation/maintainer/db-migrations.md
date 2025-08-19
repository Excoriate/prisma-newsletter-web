---
title: "Database Migrations Guide"
description: "A maintainer's guide to managing database migrations for the newsletter application using Drizzle ORM and Justfile automation."
version: "1.0.0"
status: "stable"
type: "guide"
updated: "2025-08-19"
authors: ["engineering-team"]
related:
  - "./setup-db-locally.md"
  - "../../docs/05_architecture/data-model.md"
tags: ["database", "migrations", "drizzle", "postgresql", "justfile"]
---

# Database Migrations Guide

This guide provides instructions for maintainers on how to manage database schema migrations using Drizzle ORM and the project's Justfile automation.

## 1. Overview

The project uses a **SQL-first** migration strategy powered by **Drizzle Kit**. This means that schema changes are defined in TypeScript (`packages/db/src/schema.ts`), and Drizzle Kit generates plain SQL migration files from those changes. This approach provides clarity, portability, and version control for the database schema.

## 2. Schema Definition

The single source of truth for the database schema is `packages/db/src/schema.ts`. This file contains all table definitions, columns, types, and relations using Drizzle ORM's syntax.

**Key Schema Components:**
- **Tables**: `users`, `posts`, `subscribers`, `email_deliveries`.
- **Enums**: `post_status`, `subscriber_status`, `email_delivery_status` for type safety.
- **Indexes**: Defined for performance on frequently queried columns.

Any changes to the database structure **must** be made in this file first.

## 3. Generating Migrations

After modifying the schema in `packages/db/src/schema.ts`, you must generate a new SQL migration file.

**Command:**
```bash
just db-generate
```

This command runs `pnpm --filter @/db run db:generate`, which executes `drizzle-kit generate`. Drizzle Kit will compare the current state of the database with the new schema definition and create a new SQL file in the `packages/db/migrations/` directory.

## 4. Applying Migrations

Once a migration file is generated, you can apply it to your database.

**Command:**
```bash
just db-migrate
```
This command runs `pnpm --filter @/db run db:migrate`, which executes `drizzle-kit migrate`. This will apply any pending migration files to the database specified in your `DATABASE_URL`.

### Local vs. Production

The migration commands work for both local and remote databases. The target is determined by the `DATABASE_URL` environment variable.

-   **Local Development**: The `drizzle.config.ts` has a fallback to the local Docker database, so you can run migrations without setting the `DATABASE_URL`.
-   **Staging/Production (Neon)**: To run migrations against a remote Neon database, you must first set the `DATABASE_URL` environment variable to the appropriate connection string.

## 5. Rollback Strategy

Drizzle Kit does not have an automatic rollback command. The project's strategy is as follows:

-   **Prefer additive changes**: Whenever possible, make schema changes that are backward-compatible (e.g., adding new tables or columns with default values).
-   **Manual Rollbacks**: For destructive changes (e.g., dropping a column), a manual rollback script should be created and tested.
-   **Neon Branching**: For risky changes on the production database, it is highly recommended to use Neon's branching feature. You can create a branch of the production database, apply the migration there, test it, and then promote the branch.

## 6. Drizzle Studio

To visually inspect the schema and data after a migration, you can use Drizzle Studio.

**Command:**
```bash
just db-studio
```
This will open a web interface where you can browse the database tables and verify your changes.
