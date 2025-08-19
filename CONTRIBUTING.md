# Contributing to Prisma Newsletter Web

Thank you for your interest in contributing! We welcome contributions from everyone and are grateful for even the smallest fixes.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [How Can I Contribute?](#how-can-i-contribute)
- [Development Setup](#development-setup)
- [Contribution Workflow](#contribution-workflow)
- [Style Guidelines](#style-guidelines)
- [Commit Message Format](#commit-message-format)
- [Testing](#testing)
- [Documentation](#documentation)

## Code of Conduct

This project adheres to our [Code of Conduct](CODE_OF_CONDUCT.md). By participating, you are expected to uphold this code.

## How Can I Contribute?

### 🐛 Reporting Bugs

Before creating bug reports, please check existing issues as you might find that the issue has already been reported. When creating a bug report, include:

- **Clear title and description**
- **Steps to reproduce** the issue
- **Expected vs actual behavior**
- **Environment details** (OS, version, etc.)
- **Screenshots** if applicable

### 💡 Suggesting Enhancements

Enhancement suggestions are welcome! Please:

- Use a **clear and descriptive title**
- Provide a **detailed description** of the suggested enhancement
- Explain **why this enhancement would be useful**
- Include **mockups or examples** if applicable

### 🔧 Code Contributions

1. Look for issues labeled `good-first-issue` or `help-wanted`
2. Comment on the issue to express interest
3. Fork the repository and create a feature branch
4. Implement your changes following our guidelines
5. Submit a pull request

## Development Setup

### Prerequisites

```bash
# Required
Node.js >= 18.17
pnpm (as package manager)
Docker (for local Postgres)

# Recommended
Just (command runner)
```

### Local Setup

```bash
# 1. Fork and clone the repository
git clone https://github.com/alextorresruiz/prisma-newsletter-web.git
cd prisma-newsletter-web

# 2. Install workspace dependencies
pnpm install

# 3. Start local Postgres (Docker)
just db-up               # or: docker compose up -d

# 4. Apply migrations and seed data
just db-migrate
just seed-db-posts

# 5. Start all apps in dev mode
just dev                 # runs Next.js and Workers via pnpm

# 6. Run tests and checks
pnpm test
pnpm lint
pnpm type-check
```

### Monorepo Structure (pnpm workspaces)

```text
prisma-newsletter-web/
├── apps/
│   ├── web-app/         # Next.js 14 frontend (React 18)
│   ├── api-gateway/     # Hono API on Cloudflare Workers
│   └── cron-trigger/    # Cloudflare Worker for scheduled tasks
├── packages/
│   ├── db/              # Drizzle ORM schemas, migrations, client
│   ├── core/            # Domain logic (framework-agnostic)
│   ├── types/           # Shared types & Zod schemas
│   └── email/           # Resend integration and templates
├── docs/                # Product and architecture documentation
├── docker-compose.yml   # Local Postgres 15
├── justfile             # Primary task runner
├── pnpm-workspace.yaml
└── tsconfig.base.json
```

## Contribution Workflow

### 1. Create a Branch

```bash
# For new features
git checkout -b feature/descriptive-feature-name

# For bug fixes
git checkout -b fix/issue-description

# For documentation
git checkout -b docs/what-you-are-documenting
```

### 2. Make Changes

- Write clear, readable code
- Follow existing code patterns
- Add tests for new functionality
- Update documentation as needed

### 3. Test Your Changes

```bash
# Run the full test suite (packages use Vitest)
pnpm test

# Run linting and formatting (Biome)
pnpm lint
pnpm format:check

# Run type checking (TypeScript)
pnpm type-check
```

### 4. Commit Changes

Follow our [commit message format](#commit-message-format):

```bash
git add .
git commit -m "feat: add user authentication feature"
```

### 5. Submit Pull Request

- Push your branch to your fork
- Create a pull request against the `master` branch
- Fill out the pull request template
- Ensure all checks pass

## Style Guidelines

### Code Style

- TypeScript-first across all apps and packages
- Biome for linting/formatting: `pnpm lint`, `pnpm format`
- Follow module boundaries (no cross-imports that bypass package exports)
- Prefer explicit types for public APIs; avoid `any`

### File Naming

- `kebab-case` for files and directories
- `PascalCase` for React components
- `camelCase` for variables and functions

### Code Quality

- **DRY principle**: Don’t repeat yourself
- **Single responsibility**: Functions do one thing well
- **Readable code**: Prefer clarity over cleverness
- **Error handling**: Handle failures explicitly; don’t swallow errors
- **Testing**: Use Vitest; include edge cases and failure paths

## Commit Message Format

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

### Types

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

### Examples

```bash
feat(auth): add user login functionality
fix(api): resolve timeout issue in user service
docs(readme): update installation instructions
test(utils): add unit tests for validation helpers
```

## Testing

### Writing Tests

- Write tests for all new features and bug fixes
- Maintain reasonable coverage; focus on critical logic in `packages/core` and `packages/db`
- Use descriptive test names; prefer table-driven tests for variations

### Running Tests

```bash
# Run all tests (workspace)
pnpm test

# In a specific package
pnpm --filter @/core test
pnpm --filter @/types test

# With coverage
pnpm --filter @/core run test:coverage
```

## Documentation

### Code Documentation

- Add JSDoc comments for public APIs
- Document complex algorithms or business logic
- Include examples in documentation

### Documentation Updates

When making significant changes, update:

- Development setup and Just recipes (use `just --list` for discovery)
- API endpoints in `apps/api-gateway` and flows in `docs/05_architecture/backend-architecture.md`
- Data schema changes in `docs/05_architecture/data-model.md` and migrations notes in `docs/05_architecture/data-migration.md`

### Documentation Style

- Use clear, concise language
- Include code examples
- Add screenshots for UI changes
- Update table of contents

## Getting Help

- 🐛 **Issues**: Use GitHub Issues for bug reports and enhancements
- 📄 **Docs**: See `docs/05_architecture/*` and PRD `docs/04_product/1-prd.md`
- 🔧 **Dev Tasks**: Run `just` to list all available recipes

## Recognition

Contributors will be recognized in:

- `CONTRIBUTORS.md` file
- Release notes for significant contributions
- GitHub contributor graph

---

Thank you for contributing to Prisma Newsletter Web! 🎉
