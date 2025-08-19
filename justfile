# 🐚 Set the default shell to bash with error handling
set shell := ["bash", "-uce"]

# Load environment variables from .env file if it exists
set dotenv-load

# --- Project Variables ---
PROJECT_NAME := "prisma-newsletter-web"
BUILD_DIR := "build"

# 📋 Default recipe: List all available commands
default:
    @just --list

# 🚀 Install workspace dependencies
install:
    @echo "📦 Installing workspace dependencies with pnpm..."
    @pnpm install

# 🐘 Start local Postgres via Docker Compose
db-up:
    @echo "🐘 Starting local Postgres (docker compose up -d)..."
    @docker compose up -d

# 🐘 Stop local Postgres
db-down:
    @echo "🛑 Stopping local Postgres..."
    @docker compose down

# 🧬 Generate migrations from Drizzle schema
db-generate:
    @echo "🧬 Generating migrations (drizzle-kit generate)..."
    @pnpm --filter @/db run db:generate

# 🧱 Apply migrations to current DATABASE_URL
db-migrate:
    @echo "🧱 Applying migrations (drizzle-kit migrate)..."
    @pnpm --filter @/db run db:migrate

# 🔭 Drizzle Studio
db-studio:
    @pnpm --filter @/db run db:studio

# 🌱 Seed database with test data
seed-db-posts:
    @echo "🌱 Seeding database with test data..."
    @pnpm --filter @/db run db:seed

# 🔄 Complete database setup from clean state
db-setup:
    @echo "🔄 Setting up database from clean state..."
    @just db-up
    @echo "⏳ Waiting for PostgreSQL to be ready..."
    @sleep 10
    @just db-migrate
    @just seed-db-posts
    @echo "✅ Database setup complete!"
    @just db-status

# 🗑️ Reset database to clean state with fresh data
db-reset:
    @echo "🗑️ Resetting database to clean state..."
    @just db-down
    @docker volume rm prisma-newsletter-web_postgres_data 2>/dev/null || echo "Volume already removed"
    @just db-setup

# 📊 Show database content summary
db-summary:
    @echo "📊 Database content summary:"
    @docker exec newsletter_postgres psql -U newsletter -d newsletter_dev -c "SELECT 'Users' as table_name, COUNT(*) as count FROM users UNION ALL SELECT 'Posts', COUNT(*) FROM posts UNION ALL SELECT 'Subscribers', COUNT(*) FROM subscribers UNION ALL SELECT 'Email Deliveries', COUNT(*) FROM email_deliveries;" 2>/dev/null || echo "❌ Cannot connect to database"

# 🚀 Run all apps in dev mode (monorepo)
dev:
    @echo "🚀 Starting all apps (pnpm dev)..."
    @pnpm dev

# 🚀 API Gateway (Hono on Cloudflare Workers) - dev server
dev-api-gateway:
    @echo "🚀 Starting API Gateway on http://127.0.0.1:8787 ..."
    @pnpm --filter api-gateway run dev

# ⏰ Cron Trigger Worker - dev server
dev-cron:
    @echo "⏰ Starting Cron Trigger on http://127.0.0.1:8787 ..."
    @pnpm --filter cron-trigger run dev

# 🌐 Web App (Next.js) - dev server
dev-web-app:
    @echo "🌐 Starting Web App on http://localhost:3000 ..."
    @pnpm --filter web-app run dev

# 🏗️ Build API Gateway
build-api-gateway:
    @pnpm --filter api-gateway run build

# 🏗️ Build Cron Trigger
build-cron:
    @pnpm --filter cron-trigger run build

# 🔎 Type-check API Gateway
type-check-api-gateway:
    @pnpm --filter api-gateway run type-check

# 🧹 Lint API Gateway
lint-api-gateway:
    @pnpm --filter api-gateway run lint

# ⬆️ Update all dependencies in packages/* to latest
deps-update-packages:
    @echo "⬆️ Updating dependencies in packages/* to latest..." && \
    pnpm -r --filter "./packages/*" up --latest && \
    echo "✅ packages/* dependencies updated."

# ⬆️ Update Wrangler & Workers types (and Hono libs) in worker apps
deps-update-workers:
    @echo "⬆️ Updating Wrangler and Workers types in api-gateway & cron-trigger..." && \
    pnpm --filter api-gateway up -D wrangler@latest @cloudflare/workers-types@latest && \
    pnpm --filter cron-trigger up -D wrangler@latest @cloudflare/workers-types@latest && \
    echo "⬆️ Updating Hono and related libs in worker apps..." && \
    pnpm --filter api-gateway up hono@latest @hono/zod-validator@latest zod@latest && \
    pnpm --filter cron-trigger up hono@latest && \
    echo "✅ Dependencies updated."

# 🧹 Clean build artifacts and dependencies
clean:
    @echo "🧹 Cleaning build artifacts..."
    @rm -rf {{BUILD_DIR}}/ build/ out/ .next/ .nuxt/
    @rm -rf node_modules/ __pycache__/ .pytest_cache/ target/
    @find . -type f -name ".DS_Store" -delete
    @find . -type f -name "*.pyc" -delete

# 🧹 Deep clean (clean + remove lock files)
clean-all: clean
    @echo "🧹 Deep cleaning..."
    @rm -f package-lock.json yarn.lock pnpm-lock.yaml poetry.lock Cargo.lock go.sum

# 🔧 Setup pre-commit hooks
hooks-install:
    @echo "🔧 Installing pre-commit hooks..."
    @if command -v pre-commit >/dev/null 2>&1; then \
        pre-commit install; \
    elif [ -f "./scripts/hooks/pre-commit-init.sh" ]; then \
        ./scripts/hooks/pre-commit-init.sh init; \
    else \
        echo "No pre-commit setup found"; \
    fi

# 🕵️ Run pre-commit hooks manually
hooks-run:
    @echo "🕵️ Running pre-commit hooks..."
    @if command -v pre-commit >/dev/null 2>&1; then \
        pre-commit run --all-files; \
    elif [ -f "./scripts/hooks/pre-commit-init.sh" ]; then \
        ./scripts/hooks/pre-commit-init.sh run; \
    else \
        echo "No pre-commit setup found"; \
    fi

# --- API Testing Recipes ---

# 🧪 Test all RESTful API endpoints for post retrieval
test-api-posts: db-status
    @echo "🧪 Testing all RESTful API post endpoints..."
    @echo "📋 Make sure API Gateway is running with: just dev-api-gateway"
    @echo ""
    @just test-api-posts-list
    @echo ""
    @just test-api-posts-individual
    @echo ""
    @just test-api-posts-filtering
    @echo ""
    @just test-api-posts-validation
    @echo ""
    @just test-api-posts-errors
    @echo ""
    @echo "✅ All API endpoint tests completed!"

# 📝 Test GET /api/posts - List published posts with pagination
test-api-posts-list:
    @echo "📝 Testing POST LISTING API (US-016)"
    @echo "▶️  Basic listing (default limit):"
    @curl -s "http://localhost:8787/api/posts" | jq '.data | length'
    @echo "▶️  With limit parameter:"
    @curl -s "http://localhost:8787/api/posts?limit=2" | jq '{count: (.data | length), nextCursor: .nextCursor}'
    @echo "▶️  Testing cache headers:"
    @curl -i -s "http://localhost:8787/api/posts" | grep -E "Cache-Control|Access-Control-Allow-Origin" || true

# 🔍 Test GET /api/posts/:id - Individual post retrieval
test-api-posts-individual:
    @echo "🔍 Testing INDIVIDUAL POST API (US-017)"
    @echo "▶️  Testing individual post with known ID:"
    @curl -s "http://localhost:8787/api/posts/b629fe8d-f84b-490a-b729-2a416e69e438" | jq '{id: .id, title: .title, author: .author.name}'
    @echo "▶️  Testing ETag and cache headers:"
    @curl -i -s "http://localhost:8787/api/posts/b629fe8d-f84b-490a-b729-2a416e69e438" | grep -E "ETag|Cache-Control" || echo "Headers not found"

# 📅 Test filtering and pagination features
test-api-posts-filtering:
    @echo "📅 Testing FILTERING AND PAGINATION (US-018)"
    @echo "▶️  Testing date range filtering (should find posts):"
    @curl -s "http://localhost:8787/api/posts?from=2025-01-01T00:00:00Z&to=2025-01-10T23:59:59Z" | jq '{count: (.data | length), dateRange: "2025-01-01 to 2025-01-10"}'
    @echo "▶️  Testing narrow date range (should find fewer posts):"
    @curl -s "http://localhost:8787/api/posts?from=2025-01-06T00:00:00Z&to=2025-01-08T23:59:59Z" | jq '{count: (.data | length), dateRange: "2025-01-06 to 2025-01-08"}'
    @echo "▶️  Testing pagination with limit=1 to get cursor:"
    @curl -s "http://localhost:8787/api/posts?limit=1" | jq '{hasNextCursor: (.nextCursor != null), firstPostTitle: .data[0].title}'

# ✅ Test input validation middleware
test-api-posts-validation:
    @echo "✅ Testing VALIDATION MIDDLEWARE (US-020)"
    @echo "▶️  Testing invalid limit (should return 400):"
    @curl -s "http://localhost:8787/api/posts?limit=0" | jq '{error: .error, issueCount: (.issues | length)}'
    @echo "▶️  Testing limit too high (should return 400):"
    @curl -s "http://localhost:8787/api/posts?limit=200" | jq '{error: .error, issueCount: (.issues | length)}'
    @echo "▶️  Testing invalid date format (should return 400):"
    @curl -s "http://localhost:8787/api/posts?from=invalid-date" | jq '{error: .error, issueCount: (.issues | length)}'
    @echo "▶️  Testing invalid UUID format (should return 400):"
    @curl -s "http://localhost:8787/api/posts/invalid-uuid" | jq '{error: .error, issueCount: (.issues | length)}'

# ❌ Test error handling and CORS
test-api-posts-errors:
    @echo "❌ Testing ERROR HANDLING AND CORS (US-019)"
    @echo "▶️  Testing 404 for nonexistent post (valid UUID but not found):"
    @curl -s "http://localhost:8787/api/posts/00000000-0000-4000-8000-000000000000" | jq '{error: .error}'
    @echo "▶️  Testing CORS headers with Origin header:"
    @curl -i -s -H "Origin: http://localhost:3000" "http://localhost:8787/api/posts" | grep -E "Access-Control-Allow-Origin" || echo "No CORS header found"
    @echo "▶️  Testing OPTIONS request:"
    @curl -i -s -X OPTIONS -H "Origin: http://localhost:3000" -H "Access-Control-Request-Method: GET" "http://localhost:8787/api/posts" | head -5

# 📊 Check database status before testing
db-status:
    @echo "📊 Checking database status..."
    @docker ps --filter "name=newsletter_postgres" --format "{{{{.Names}}}}\t{{{{.Status}}}}" || echo "❌ Database not running"
    @just db-summary 2>/dev/null || echo "❌ Cannot connect to database - run 'just db-setup' first"

# --- REST Client Testing Recipes ---

# Open REST Client tests in VS Code (all test files)
test-rest-all: db-status
    @echo "REST Client test files for API testing"
    @echo "Prerequisites:"
    @echo "   1. Install VS Code REST Client extension"
    @echo "   2. Start API Gateway: just dev-api-gateway"
    @echo ""
    @echo "Available test files in tests/api/:"
    @ls -la tests/api/*.http
    @echo ""
    @echo "Open these files in VS Code and click 'Send Request' to test"
    @if command -v code >/dev/null 2>&1; then \
        code tests/api/posts.http tests/api/posts-list.http tests/api/posts-individual.http tests/api/posts-filtering.http tests/api/posts-validation.http tests/api/posts-errors.http; \
        echo "Files opened in VS Code"; \
    else \
        echo "To open in VS Code: code tests/api/posts.http"; \
    fi

# Open POST Listing API tests (US-016)
test-rest-list:
    @echo "POST LISTING API tests (US-016)"
    @echo "File: tests/api/posts-list.http"
    @echo "Tests: Basic listing, pagination, cache headers"
    @if command -v code >/dev/null 2>&1; then \
        code tests/api/posts-list.http; \
        echo "File opened in VS Code"; \
    else \
        echo "Open in VS Code: code tests/api/posts-list.http"; \
    fi

# Open Individual Post API tests (US-017)
test-rest-individual:
    @echo "INDIVIDUAL POST API tests (US-017)"
    @echo "File: tests/api/posts-individual.http"
    @echo "Tests: Individual retrieval, ETag, conditional requests"
    @if command -v code >/dev/null 2>&1; then \
        code tests/api/posts-individual.http; \
        echo "File opened in VS Code"; \
    else \
        echo "Open in VS Code: code tests/api/posts-individual.http"; \
    fi

# Open Filtering and Pagination tests (US-018)
test-rest-filtering:
    @echo "FILTERING AND PAGINATION tests (US-018)"
    @echo "File: tests/api/posts-filtering.http"
    @echo "Tests: Date filtering, cursor pagination, edge cases"
    @if command -v code >/dev/null 2>&1; then \
        code tests/api/posts-filtering.http; \
        echo "File opened in VS Code"; \
    else \
        echo "Open in VS Code: code tests/api/posts-filtering.http"; \
    fi

# Open Validation Middleware tests (US-020)
test-rest-validation:
    @echo "VALIDATION MIDDLEWARE tests (US-020)"
    @echo "File: tests/api/posts-validation.http"
    @echo "Tests: Input validation, error responses, edge cases"
    @if command -v code >/dev/null 2>&1; then \
        code tests/api/posts-validation.http; \
        echo "File opened in VS Code"; \
    else \
        echo "Open in VS Code: code tests/api/posts-validation.http"; \
    fi

# Open Error Handling and CORS tests (US-019)
test-rest-errors:
    @echo "ERROR HANDLING AND CORS tests (US-019)"
    @echo "File: tests/api/posts-errors.http"
    @echo "Tests: 404 errors, CORS functionality, security"
    @if command -v code >/dev/null 2>&1; then \
        code tests/api/posts-errors.http; \
        echo "File opened in VS Code"; \
    else \
        echo "Open in VS Code: code tests/api/posts-errors.http"; \
    fi

# Show REST Client testing documentation
test-rest-help:
    @echo "REST Client Testing Guide"
    @echo "Documentation: tests/api/README.md"
    @echo ""
    @echo "Quick Start:"
    @echo "   1. Install REST Client extension in VS Code"
    @echo "   2. Start API Gateway: just dev-api-gateway"
    @echo "   3. Open any .http file: just test-rest-all"
    @echo "   4. Click 'Send Request' above HTTP requests"
    @echo ""
    @if command -v code >/dev/null 2>&1; then \
        code tests/api/README.md; \
        echo "Documentation opened in VS Code"; \
    else \
        echo "Open documentation: code tests/api/README.md"; \
    fi
