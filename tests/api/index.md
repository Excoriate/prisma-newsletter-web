---
title: "API Testing Documentation Index"
description: "Navigation index for REST Client API testing documentation and resources"
version: "1.0.0"
status: "stable"
category: "index"
type: "documentation-index"
updated: "2025-08-19"
authors: ["engineering-team"]
tags: ["index", "navigation", "testing", "documentation"]
context: "testing-documentation"
---

# API Testing Documentation Index

Central navigation for all REST Client API testing documentation and resources.

---

## Documentation Overview

| Document | Purpose | Audience | Status |
|----------|---------|----------|---------|
| [README](./README.md) | Main documentation and overview | All developers | Stable |
| [Testing Guide](./TESTING_GUIDE.md) | Comprehensive testing workflows | QA, Developers | Stable |
| [Test Specifications](./TEST_SPECIFICATIONS.md) | Detailed test case specifications | QA, Architects | Stable |

## Test Files

### Complete Test Suite
- [`posts.http`](./posts.http) - Comprehensive test suite covering all user stories

### Individual User Story Tests
- [`posts-list.http`](./posts-list.http) - US-016: Post Listing API
- [`posts-individual.http`](./posts-individual.http) - US-017: Individual Post API
- [`posts-filtering.http`](./posts-filtering.http) - US-018: Filtering and Pagination
- [`posts-validation.http`](./posts-validation.http) - US-020: Validation Middleware  
- [`posts-errors.http`](./posts-errors.http) - US-019: Error Handling and CORS

## Quick Start

1. **Prerequisites Setup**
   ```bash
   just db-setup
   just dev-api-gateway
   ```

2. **Open Test Suite**
   ```bash
   just test-rest-all
   ```

3. **Start Testing**
   - Click "Send Request" in VS Code
   - Follow [Testing Guide](./TESTING_GUIDE.md) for detailed workflows

## Testing Workflows

| Workflow | Command | Documentation | Use Case |
|----------|---------|---------------|----------|
| Complete Testing | `just test-rest-all` | [README](./README.md#usage-guide) | Full validation |
| Individual Stories | `just test-rest-[story]` | [Testing Guide](./TESTING_GUIDE.md#strategy-2-individual-user-story-testing) | Development |
| Error Scenarios | `just test-rest-errors` | [Testing Guide](./TESTING_GUIDE.md#strategy-3-error-scenario-validation) | Security testing |

## Test Coverage

| User Story | Test File | Cases | Specifications |
|------------|-----------|--------|----------------|
| US-016 | posts-list.http | 18 | [TC-016-*](./TEST_SPECIFICATIONS.md#-us-016-post-listing-api-specifications) |
| US-017 | posts-individual.http | 24 | [TC-017-*](./TEST_SPECIFICATIONS.md#-us-017-individual-post-api-specifications) |
| US-018 | posts-filtering.http | 30 | [TC-018-*](./TEST_SPECIFICATIONS.md#-us-018-filtering-and-pagination-specifications) |
| US-019 | posts-errors.http | 40 | [TC-019-*](./TEST_SPECIFICATIONS.md#-us-019-error-handling-and-cors-specifications) |
| US-020 | posts-validation.http | 45 | [TC-020-*](./TEST_SPECIFICATIONS.md#-us-020-validation-middleware-specifications) |

## Tools and Resources

### Required Tools
- [VS Code REST Client Extension](https://marketplace.visualstudio.com/items?itemName=humao.rest-client)
- [API Gateway](../../apps/api-gateway/) running on port 8787
- [PostgreSQL Database](../../docker-compose.yml) with test data

### Helper Commands
```bash
# Documentation and help
just test-rest-help

# Database management
just db-setup
just db-status
just db-summary

# API Gateway
just dev-api-gateway
```

## Related Resources

### Project Documentation
- [RESTful API Feature Specification](../../docs/04_product/features/04-restful-api-post-retrieval.md)
- [Database Setup Guide](../../docs/13_documentation/01_user/how-to-setup-db.md)
- [Backend Architecture](../../docs/05_architecture/backend-architecture.md)

### External Resources
- [REST Client Extension Documentation](https://marketplace.visualstudio.com/items?itemName=humao.rest-client)
- [HTTP Status Codes Reference](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status)
- [JSON Schema Validation](https://json-schema.org/)

## Support

### Quick Help
- Run `just test-rest-help` for immediate guidance
- Check [Troubleshooting](./TESTING_GUIDE.md#-debugging-common-issues) for common issues
- Review [Test Specifications](./TEST_SPECIFICATIONS.md) for detailed acceptance criteria

### Team Contacts
- **QA Team**: Test specifications and validation
- **Backend Team**: API implementation and debugging  
- **DevOps Team**: Environment setup and deployment

---

**Navigate to specific documents above for detailed information and step-by-step guides.**