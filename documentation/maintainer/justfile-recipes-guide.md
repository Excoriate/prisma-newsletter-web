---
title: "Justfile Recipes Developer Guide"
description: "Comprehensive guide to all available justfile recipes for development, testing, and deployment workflows in the Prisma Newsletter Web project"
version: "1.0.0"
status: "stable"
category: "maintainer-guide"
type: "developer-documentation"
updated: "2025-08-19"
authors: ["engineering-team", "devops-team"]
related:
  - ./setup-db-locally.md
  - ./db-migrations.md
  - ../contributor/architecture.md
  - ../contributor/backend-architecture.md
tags: ["justfile", "recipes", "development", "testing", "deployment", "automation"]
context: "maintainer-workflows"
---

# Justfile Recipes Developer Guide

Comprehensive reference for all available justfile recipes in the Prisma Newsletter Web project, including usage patterns, dependencies, and troubleshooting guidance for maintainers and senior developers.

- **Team**: Engineering Team, DevOps Team
- **Contributors**: Backend Developer, Frontend Developer, QA Engineer, Infrastructure Engineer
- **Status**: Stable
- **Last Updated**: 2025-08-19

---

## Table of Contents

- [Overview](#overview)
- [Recipe Categories](#recipe-categories)
- [Project Management Recipes](#project-management-recipes)
- [Database Management Recipes](#database-management-recipes)
- [Development Server Recipes](#development-server-recipes)
- [Build and Deployment Recipes](#build-and-deployment-recipes)
- [Testing Recipes](#testing-recipes)
- [Quality Assurance Recipes](#quality-assurance-recipes)
- [Dependency Management Recipes](#dependency-management-recipes)
- [REST Client Testing Recipes](#rest-client-testing-recipes)
- [Recipe Dependencies](#recipe-dependencies)
- [Troubleshooting Guide](#troubleshooting-guide)
- [Best Practices](#best-practices)

---

## Overview

The justfile provides a comprehensive set of automation recipes for the Prisma Newsletter Web monorepo, streamlining development workflows, testing procedures, and deployment processes. All recipes are designed with error handling and environment awareness.

### System Requirements

- **Just**: Task runner (install via `brew install just` or `cargo install just`)
- **Docker**: For database containers
- **pnpm**: Package manager for monorepo workspace
- **Node.js**: Runtime environment (version specified in `.nvmrc`)

### Quick Reference

```bash
# Show all available recipes
just --list

# Show default help
just
```

---

## Recipe Categories

### Core Development
- Project setup and dependency management
- Database initialization and management
- Development server orchestration

### Testing and Quality
- API endpoint testing with curl automation
- REST Client integration for interactive testing
- Code quality checks and linting

### Build and Deployment
- Service building for production
- Type checking and validation
- Pre-commit hook integration

---

## Project Management Recipes

### `default`
**Purpose**: Display all available recipes with descriptions
**Usage**: `just` or `just default`
**Dependencies**: None
**Output**: Formatted list of all recipes with descriptions

```bash
just
# Shows complete recipe list with emoji indicators and descriptions
```

### `install`
**Purpose**: Install all workspace dependencies using pnpm
**Usage**: `just install`
**Dependencies**: pnpm
**Duration**: 2-5 minutes (depending on cache)
**Error Handling**: Exits on pnpm install failure

```bash
just install
# Installs all monorepo dependencies
```

---

## Database Management Recipes

### Database Lifecycle Management

#### `db-up`
**Purpose**: Start PostgreSQL container via Docker Compose
**Usage**: `just db-up`
**Dependencies**: Docker, docker-compose.yml
**Ports**: 5432:5432
**Health Check**: Automatic container health verification

```bash
just db-up
# Starts newsletter_postgres container in detached mode
```

#### `db-down`
**Purpose**: Stop PostgreSQL container and remove volumes
**Usage**: `just db-down`
**Dependencies**: Docker
**Data Loss**: Removes all database data

```bash
just db-down
# Stops and removes database container
```

#### `db-status`
**Purpose**: Check database container status and connection health
**Usage**: `just db-status`
**Dependencies**: Docker, PostgreSQL client
**Output**: Container status and table row counts

```bash
just db-status
# Shows container health and database content summary
```

### Schema and Migration Management

#### `db-generate`
**Purpose**: Generate new migration files from Drizzle schema changes
**Usage**: `just db-generate`
**Dependencies**: @/db package, drizzle-kit
**Output**: New migration files in `packages/db/migrations/`

```bash
just db-generate
# Creates migration files for schema changes
```

#### `db-migrate`
**Purpose**: Apply pending migrations to current DATABASE_URL
**Usage**: `just db-migrate`
**Dependencies**: DATABASE_URL environment variable, migration files
**Safety**: Idempotent operation

```bash
just db-migrate
# Applies all pending migrations
```

#### `db-reset`
**Purpose**: Complete database reset with fresh schema and seed data
**Usage**: `just db-reset`
**Dependencies**: All database recipes
**Warning**: Destroys all existing data

```bash
just db-reset
# Nuclear option - recreates everything from scratch
```

### Database Utilities

#### `db-setup`
**Purpose**: Complete database initialization from clean state
**Usage**: `just db-setup`
**Dependencies**: Docker, migration files, seed data
**Sequence**: db-up → db-migrate → seed-db-posts
**Duration**: 30-60 seconds

```bash
just db-setup
# One-command database initialization
```

#### `db-studio`
**Purpose**: Launch Drizzle Studio for database inspection
**Usage**: `just db-studio`
**Dependencies**: DATABASE_URL, drizzle-kit
**Port**: 3000 (configurable)
**Interface**: Web-based database browser

```bash
just db-studio
# Opens Drizzle Studio at http://localhost:3000
```

#### `db-summary`
**Purpose**: Display database content statistics
**Usage**: `just db-summary`
**Dependencies**: PostgreSQL connection
**Output**: Table names and row counts

```bash
just db-summary
# Shows quick overview of database contents
```

#### `seed-db-posts`
**Purpose**: Populate database with test posts and users
**Usage**: `just seed-db-posts`
**Dependencies**: Database connection, seed scripts
**Data**: Creates 5 sample posts, 2 users, 8 subscribers

```bash
just seed-db-posts
# Adds sample data for development and testing
```

---

## Development Server Recipes

### Multi-Service Development

#### `dev`
**Purpose**: Start all services in development mode (monorepo orchestration)
**Usage**: `just dev`
**Dependencies**: All service dependencies
**Services**: API Gateway, Web App, Cron Trigger
**Ports**: Multiple (8787, 3000, etc.)

```bash
just dev
# Starts entire development environment
```

### Individual Service Development

#### `dev-api-gateway`
**Purpose**: Start Hono API Gateway on Cloudflare Workers runtime
**Usage**: `just dev-api-gateway`
**Dependencies**: @/api-gateway package, wrangler
**Port**: 8787
**Runtime**: Cloudflare Workers (local)
**Hot Reload**: Enabled

```bash
just dev-api-gateway
# Starts API Gateway at http://localhost:8787
```

#### `dev-web-app`
**Purpose**: Start Next.js web application development server
**Usage**: `just dev-web-app`
**Dependencies**: @/web-app package, Next.js
**Port**: 3000 (default)
**Hot Reload**: Enabled
**API Integration**: Connects to API Gateway

```bash
just dev-web-app
# Starts web app at http://localhost:3000
```

#### `dev-cron`
**Purpose**: Start Cron Trigger Worker development server
**Usage**: `just dev-cron`
**Dependencies**: @/cron-trigger package, wrangler
**Runtime**: Cloudflare Workers (local)
**Scheduling**: Development mode triggers

```bash
just dev-cron
# Starts cron trigger development server
```

---

## Build and Deployment Recipes

### Service Building

#### `build-api-gateway`
**Purpose**: Build API Gateway for production deployment
**Usage**: `just build-api-gateway`
**Dependencies**: TypeScript, Hono, Cloudflare tooling
**Output**: Optimized bundle for Workers runtime
**Deployment Ready**: Yes

```bash
just build-api-gateway
# Creates production-ready API Gateway bundle
```

#### `build-cron`
**Purpose**: Build Cron Trigger Worker for production
**Usage**: `just build-cron`
**Dependencies**: TypeScript, Cloudflare tooling
**Output**: Optimized cron worker bundle
**Deployment Ready**: Yes

```bash
just build-cron
# Creates production-ready cron trigger bundle
```

### Cleanup Operations

#### `clean`
**Purpose**: Remove build artifacts and temporary files
**Usage**: `just clean`
**Dependencies**: None
**Scope**: dist/, build/, .next/, node_modules/.cache/
**Safety**: Preserves source code and configurations

```bash
just clean
# Removes all build artifacts
```

#### `clean-all`
**Purpose**: Deep clean including lock files and all generated content
**Usage**: `just clean-all`
**Dependencies**: None
**Scope**: All build artifacts + pnpm-lock.yaml
**Warning**: Requires full dependency reinstall

```bash
just clean-all
# Nuclear clean - removes everything generated
```

---

## Testing Recipes

### API Testing with cURL

#### `test-api-posts`
**Purpose**: Comprehensive API endpoint testing for all user stories
**Usage**: `just test-api-posts`
**Dependencies**: API Gateway running, curl, jq
**Coverage**: All 5 user stories (US-016 through US-020)
**Duration**: 10-15 seconds
**Output**: Structured test results with pass/fail indicators

```bash
just test-api-posts
# Complete API test suite execution
```

#### Individual API Test Recipes

##### `test-api-posts-list` (US-016)
**Purpose**: Test GET /api/posts endpoint with pagination
**Test Cases**: Basic listing, pagination, cache headers
**Expected Results**: JSON response with posts array and cursor

##### `test-api-posts-individual` (US-017)
**Purpose**: Test GET /api/posts/:id endpoint
**Test Cases**: Individual retrieval, ETag headers, conditional requests
**Expected Results**: Single post object with author information

##### `test-api-posts-filtering` (US-018)
**Purpose**: Test filtering and pagination capabilities
**Test Cases**: Date range filtering, cursor-based pagination
**Expected Results**: Filtered results with proper navigation

##### `test-api-posts-validation` (US-020)
**Purpose**: Test input validation middleware
**Test Cases**: Invalid parameters, boundary conditions, error responses
**Expected Results**: Structured validation error responses

##### `test-api-posts-errors` (US-019)
**Purpose**: Test error handling and CORS functionality
**Test Cases**: 404 errors, CORS headers, OPTIONS requests
**Expected Results**: Proper error responses with CORS headers

---

## Quality Assurance Recipes

### Type Checking

#### `type-check-api-gateway`
**Purpose**: TypeScript type checking for API Gateway
**Usage**: `just type-check-api-gateway`
**Dependencies**: TypeScript compiler, @types packages
**Output**: Type errors and warnings
**CI/CD Integration**: Used in automated checks

```bash
just type-check-api-gateway
# Validates TypeScript types without compilation
```

### Code Quality

#### `lint-api-gateway`
**Purpose**: Lint API Gateway codebase using Biome
**Usage**: `just lint-api-gateway`
**Dependencies**: Biome linter configuration
**Scope**: src/ directory
**Auto-fix**: Available via biome --apply

```bash
just lint-api-gateway
# Runs linting checks on API Gateway code
```

#### `hooks-install`
**Purpose**: Install and configure pre-commit hooks
**Usage**: `just hooks-install`
**Dependencies**: pre-commit, hook configuration files
**Hooks**: Trailing whitespace, JSON formatting, YAML validation
**Automation**: Runs automatically on git commit

```bash
just hooks-install
# Sets up pre-commit quality gates
```

#### `hooks-run`
**Purpose**: Manually execute pre-commit hooks on all files
**Usage**: `just hooks-run`
**Dependencies**: pre-commit installation
**Scope**: All tracked files
**Output**: Hook results with file modifications

```bash
just hooks-run
# Manually trigger all pre-commit hooks
```

---

## Dependency Management Recipes

### Package Updates

#### `deps-update-packages`
**Purpose**: Update all dependencies in packages/* to latest versions
**Usage**: `just deps-update-packages`
**Dependencies**: pnpm, package.json files
**Scope**: Core packages (@/db, @/types, @/email)
**Safety**: Updates within semantic version constraints

```bash
just deps-update-packages
# Updates core package dependencies
```

#### `deps-update-workers`
**Purpose**: Update Cloudflare Workers and Hono dependencies
**Usage**: `just deps-update-workers`
**Dependencies**: pnpm, wrangler
**Scope**: Worker applications (API Gateway, Cron Trigger)
**Runtime Compatibility**: Maintains Workers runtime compatibility

```bash
just deps-update-workers
# Updates Workers-specific dependencies
```

---

## REST Client Testing Recipes

### Interactive Testing with VS Code

#### `test-rest-all`
**Purpose**: Open all REST Client test files in VS Code
**Usage**: `just test-rest-all`
**Dependencies**: VS Code, REST Client extension, database with test data
**Files**: All 6 .http test files
**Environment Check**: Verifies database status before opening

```bash
just test-rest-all
# Opens complete REST Client test suite
```

#### Individual REST Client Recipes

##### `test-rest-list`
**Purpose**: Open US-016 Post Listing API tests
**File**: tests/api/posts-list.http
**Test Cases**: 18 test scenarios

##### `test-rest-individual`
**Purpose**: Open US-017 Individual Post API tests
**File**: tests/api/posts-individual.http
**Test Cases**: 24 test scenarios

##### `test-rest-filtering`
**Purpose**: Open US-018 Filtering and Pagination tests
**File**: tests/api/posts-filtering.http
**Test Cases**: 30 test scenarios

##### `test-rest-validation`
**Purpose**: Open US-020 Validation Middleware tests
**File**: tests/api/posts-validation.http
**Test Cases**: 45 test scenarios

##### `test-rest-errors`
**Purpose**: Open US-019 Error Handling and CORS tests
**File**: tests/api/posts-errors.http
**Test Cases**: 40 test scenarios

#### `test-rest-help`
**Purpose**: Display REST Client testing documentation
**Usage**: `just test-rest-help`
**Documentation**: Opens tests/api/README.md
**Guidance**: Quick start instructions and troubleshooting

```bash
just test-rest-help
# Shows REST Client testing guide
```

---

## Recipe Dependencies

### Dependency Graph

```mermaid
graph TD
    A[db-setup] --> B[db-up]
    A --> C[db-migrate]
    A --> D[seed-db-posts]
    
    E[test-api-posts] --> F[db-status]
    E --> G[dev-api-gateway]
    
    H[test-rest-all] --> F
    
    I[dev] --> J[dev-api-gateway]
    I --> K[dev-web-app]
    I --> L[dev-cron]
    
    M[clean-all] --> N[clean]
    
    O[hooks-run] --> P[hooks-install]
```

### Critical Dependencies

| Recipe | Hard Dependencies | Soft Dependencies | Environment Variables |
|--------|-------------------|-------------------|----------------------|
| db-setup | Docker, docker-compose.yml | None | DATABASE_URL |
| dev-api-gateway | pnpm, wrangler | Database running | DATABASE_URL, CLOUDFLARE_* |
| test-api-posts | curl, jq, API Gateway | Database with data | None |
| test-rest-all | VS Code CLI | REST Client extension | None |

---

## Troubleshooting Guide

### Common Issues and Solutions

#### Database Connection Failures

**Symptoms**:
- `test-api-posts` returns connection errors
- API Gateway fails to start with database errors

**Diagnosis**:
```bash
just db-status
docker ps | grep postgres
```

**Solutions**:
```bash
# Database not running
just db-up

# Database running but empty
just db-setup

# Port conflicts
docker-compose down
docker-compose up -d
```

#### API Gateway Not Responding

**Symptoms**:
- `test-api-posts` returns connection refused
- `curl http://localhost:8787` fails

**Diagnosis**:
```bash
# Check if process is running
lsof -i :8787

# Check for port conflicts
netstat -an | grep 8787
```

**Solutions**:
```bash
# Start API Gateway
just dev-api-gateway

# Kill conflicting processes
kill $(lsof -ti :8787)
just dev-api-gateway
```

#### VS Code REST Client Issues

**Symptoms**:
- `test-rest-all` shows "To open in VS Code" message
- REST Client extension not working

**Solutions**:
```bash
# Install VS Code CLI
# macOS: Install through VS Code > View > Command Palette > "Shell Command: Install 'code' command"

# Install REST Client extension
code --install-extension humao.rest-client

# Verify installation
code --list-extensions | grep rest-client
```

#### Type Check Failures

**Common TypeScript Errors**:
- Zod version compatibility issues
- Hono response type mismatches
- Missing type definitions

**Solutions**:
```bash
# Update dependencies
just deps-update-workers

# Clean and reinstall
just clean-all
just install

# Check tsconfig.json configurations
```

#### Pre-commit Hook Failures

**Common Issues**:
- Trailing whitespace failures
- JSON formatting errors
- Large file detection

**Solutions**:
```bash
# Auto-fix formatting issues
just hooks-run

# Skip hooks for emergency commits (use sparingly)
git commit --no-verify -m "emergency fix"

# Reinstall hooks
just hooks-install
```

---

## Best Practices

### Development Workflow

#### Initial Setup
```bash
# New environment setup
just install
just hooks-install
just db-setup
just dev
```

#### Daily Development
```bash
# Start development environment
just db-status  # Verify database is running
just dev-api-gateway  # Terminal 1
just dev-web-app      # Terminal 2 (if needed)
```

#### Testing Before Commits
```bash
# Complete testing workflow
just test-api-posts        # Automated API tests
just test-rest-all         # Interactive testing
just type-check-api-gateway # Type validation
just hooks-run             # Quality checks
```

### Recipe Naming Conventions

- **Verbs**: Use action verbs (dev, test, build, clean)
- **Scope**: Include service name for specific operations
- **Hierarchy**: Use hyphens for logical grouping (test-api-posts-list)
- **Consistency**: Maintain consistent patterns across similar recipes

### Error Handling Standards

- **Exit Codes**: Use appropriate exit codes for CI/CD integration
- **Output Formatting**: Consistent emoji and color coding for status
- **Dependency Checks**: Verify prerequisites before execution
- **Graceful Failures**: Provide actionable error messages

### Performance Optimization

- **Parallel Execution**: Use background processes where appropriate
- **Caching**: Leverage Docker layer caching and pnpm cache
- **Selective Operations**: Target specific packages/services when possible
- **Resource Management**: Clean up temporary resources after operations

---

## Recipe Testing Results

Based on comprehensive testing conducted on 2025-08-19:

### ✅ Fully Functional Recipes
- `default` - Recipe listing works perfectly
- `db-status` - Database health checks operational
- `db-summary` - Content statistics accurate
- `test-api-posts` - Complete API test suite functional
- `test-api-posts-list` - US-016 tests working
- All `test-rest-*` recipes - REST Client integration successful

### ⚠️ Recipes with Known Issues
- `type-check-api-gateway` - TypeScript configuration needs updates
- `lint-api-gateway` - Biome configuration requires adjustment
- `hooks-run` - Pre-commit hooks modify files (expected behavior)

### 🔧 Recommendations
- Update Zod to latest version for type compatibility
- Configure Biome linter for proper file discovery
- Review pre-commit hook configuration for optimal workflow

---

This guide serves as the definitive reference for all justfile recipes in the Prisma Newsletter Web project. Regular updates ensure accuracy as the project evolves and new recipes are added.