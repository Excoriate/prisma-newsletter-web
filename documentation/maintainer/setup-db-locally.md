---
title: "Local Database Setup Guide"
description: "A maintainer's guide to setting up and managing the local PostgreSQL database using Docker and Justfile automation."
version: "1.0.0"
status: "stable"
type: "guide"
updated: "2025-08-19"
authors: ["engineering-team"]
related:
  - "./db-migrations.md"
  - "../../docs/05_architecture/data-migration.md"
tags: ["database", "docker", "postgresql", "justfile", "local-development"]
---

# Local Database Setup Guide

This guide provides maintainers with instructions for setting up, managing, and troubleshooting the local PostgreSQL database using Docker and Justfile automation.

## 1. Overview

The local development environment uses a Docker container to run a PostgreSQL 15 instance. This ensures a consistent and isolated database environment for all developers. The entire lifecycle of the local database is managed through simple `just` commands.

## 2. Prerequisites

- **Docker**: Ensure Docker Desktop or Docker Engine is installed and running.
- **Just**: The `just` command runner must be installed.

## 3. Quick Setup

For a complete, one-time setup of the local database, including seeding it with test data, run the following command:

```bash
just db-setup
```

This command will:
1.  Start the PostgreSQL container.
2.  Wait for the database to be ready.
3.  Apply all pending database migrations.
4.  Seed the database with initial data.

## 4. Manual Lifecycle Management

You can also manage the database lifecycle with individual commands:

-   **Start the database container:**
    ```bash
    just db-up
    ```

-   **Stop the database container:**
    ```bash
    just db-down
    ```

-   **Reset the database to a clean state:**
    This will stop and remove the container, delete the data volume, and then run the full setup again.
    ```bash
    just db-reset
    ```

## 5. Connecting to the Database

The local database is configured with the following credentials:

-   **Host**: `localhost`
-   **Port**: `5432`
-   **User**: `newsletter`
-   **Password**: `password`
-   **Database Name**: `newsletter_dev`

**Connection String:**
```
postgresql://newsletter:password@localhost:5432/newsletter_dev?sslmode=disable
```

This URL is the default in `drizzle.config.ts`, so you typically do not need to set `DATABASE_URL` for local development.

## 6. Troubleshooting

### Port Conflict
If you get an error that port `5432` is already in use, it means you have another PostgreSQL instance running on your machine. You can either stop the other instance or change the port mapping in the `docker-compose.yml` file.

### Connection Refused
If you are unable to connect to the database after starting the container, it may still be initializing. The `docker-compose.yml` includes a health check. You can monitor the status with:
```bash
docker ps --filter name=newsletter_postgres
```
Wait for the status to show `(healthy)` before attempting to connect. The `db-setup` and `db-reset` commands in the `justfile` include a `sleep` to account for this.
