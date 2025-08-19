---
title: "API Testing with REST Client"
description: "Comprehensive REST Client test suite for RESTful API Post Retrieval endpoints with VS Code integration and automated testing workflows"
version: "1.0.0"
status: "stable"
category: "testing-guide"
type: "developer-guide"
updated: "2025-08-19"
authors: ["engineering-team"]
related:
  - ../../docs/04_product/features/04-restful-api-post-retrieval.md
  - ../../docs/13_documentation/01_user/how-to-setup-db.md
  - ../../justfile
tags: ["api", "testing", "rest-client", "vscode", "http", "validation"]
context: "development-testing"
---

# API Testing with REST Client

This comprehensive test suite validates the **RESTful API Post Retrieval** feature using the VS Code REST Client extension, providing interactive testing capabilities and automated validation workflows.

- **Team**: Engineering Team
- **Contributors**: Backend Developer, QA Engineer, DevOps Engineer
- **Feature Reference**: [RESTful API Post Retrieval](../../docs/04_product/features/04-restful-api-post-retrieval.md)
- **Status**: Stable
- **Last Updated**: 2025-08-19

---

## Overview

The REST Client test suite provides comprehensive validation for all user stories in the RESTful API Post Retrieval feature:

- **US-016**: Post Listing API with pagination
- **US-017**: Individual Post API with ETag support
- **US-018**: Filtering and Pagination capabilities
- **US-019**: Error Handling and CORS functionality
- **US-020**: Validation Middleware with structured error responses

## Prerequisites

### Required Tools

1. **VS Code REST Client Extension**
   - Install from: <https://marketplace.visualstudio.com/items?itemName=humao.rest-client>
   - Or search "REST Client" in VS Code Extensions marketplace

2. **API Gateway Running**

   ```bash
   just dev-api-gateway
   ```

3. **Database with Test Data**

   ```bash
   just db-setup
   ```

### Environment Verification

Verify your setup with:

```bash
# Check database status
just db-status

# Verify API Gateway is responding
curl http://localhost:8787/api/posts
```

## Test File Structure

### Complete Test Suite

#### `posts.http`

**Comprehensive test suite** covering all user stories in a single file:

- All API endpoints with comprehensive scenarios
- Perfect for running complete test suites
- Variables defined for easy customization

### Individual User Story Tests

#### `posts-list.http` - US-016: Post Listing API

- Basic post listing functionality
- Pagination testing with cursor-based navigation
- Response structure validation
- Cache and CORS header verification
- Performance testing with various limit parameters

#### `posts-individual.http` - US-017: Individual Post API

- Individual post retrieval by UUID
- ETag and conditional request testing (`If-None-Match`)
- Cache header validation and optimization
- Error scenarios for non-existent posts
- Response structure and data integrity validation

#### `posts-filtering.http` - US-018: Filtering and Pagination

- Date range filtering (`from`/`to` parameters)
- ISO 8601 date format validation
- Cursor-based pagination with filtering
- Combined filtering and pagination scenarios
- Edge cases and boundary conditions

#### `posts-validation.http` - US-020: Validation Middleware

- Input validation testing for all parameters
- Error response structure validation
- Multiple validation error scenarios
- Edge cases with malformed inputs
- Boundary condition testing (limits, dates, UUIDs)

#### `posts-errors.http` - US-019: Error Handling and CORS

- 404 error scenarios with valid and invalid UUIDs
- CORS functionality testing (simple and preflight requests)
- HTTP method validation and error responses
- Security testing and malformed request handling
- Rate limiting and edge case error scenarios

## Usage Guide

### Method 1: Interactive Testing in VS Code (Recommended)

1. **Open Test Files**

   ```bash
   # Open all test files
   just test-rest-all
   
   # Or open individual test suites
   just test-rest-list        # US-016: Post Listing
   just test-rest-individual  # US-017: Individual Post
   just test-rest-filtering   # US-018: Filtering & Pagination
   just test-rest-validation  # US-020: Validation Middleware
   just test-rest-errors      # US-019: Error Handling & CORS
   ```

2. **Execute Tests**
   - Click **"Send Request"** above any HTTP request
   - View response in split pane
   - Inspect headers, status codes, and response bodies

3. **Run Sequential Tests**
   - Execute requests in order for logical flow testing
   - Use variables for consistent test data

### Method 2: Documentation and Help

```bash
# Access testing documentation
just test-rest-help
```

## Configuration

### Variables Configuration

Each test file uses these variables (defined at the top):

```http
@baseUrl = http://localhost:8787
@apiVersion = api
@validPostId = b629fe8d-f84b-490a-b729-2a416e69e438
@nonexistentPostId = 00000000-0000-4000-8000-000000000000
```

### Customizing Test Data

1. **Update Post IDs**: Replace `@validPostId` with actual post IDs from your database
2. **Change Base URL**: Modify `@baseUrl` for different environments
3. **Environment Variables**: Use REST Client's environment feature for multiple configurations

### Getting Actual Post IDs

```bash
# Get post IDs from your database
just db-summary

# Query directly for post IDs and titles
docker exec newsletter_postgres psql -U newsletter -d newsletter_dev -c "SELECT id, title FROM posts LIMIT 5;"
```

## Test Categories

### Success Scenarios

- Valid requests with expected responses
- Cache header verification (`Cache-Control`, `ETag`)
- CORS functionality with various origins
- Pagination and filtering with realistic data
- Response structure validation

### Error Scenarios

- **400 Bad Request**: Validation errors with structured responses
- **404 Not Found**: Non-existent resources with proper error messages  
- **405 Method Not Allowed**: Unsupported HTTP methods
- CORS preflight handling and header validation

### Security Tests

- SQL injection prevention
- XSS attack mitigation
- Input sanitization validation
- Rate limiting behavior
- Malformed request handling

## Expected Response Formats

### Successful List Response

```json
{
  "data": [
    {
      "id": "uuid",
      "title": "Post Title",
      "content": "Post content...",
      "status": "published",
      "publishedAt": "2025-01-09T10:00:00.000Z",
      "updatedAt": "2025-01-09T10:00:00.000Z",
      "author": {
        "id": "uuid",
        "name": "Author Name",
        "email": "author@example.com"
      }
    }
  ],
  "nextCursor": "cursor_value_for_pagination"
}
```

### Error Response Format

```json
{
  "error": "Invalid request",
  "issues": [
    {
      "path": ["limit"],
      "message": "Limit must be between 1 and 100"
    }
  ]
}
```

## Troubleshooting

### Common Issues

1. **Connection Refused**
   - **Cause**: API Gateway not running
   - **Solution**: Run `just dev-api-gateway`

2. **Database Connection Errors**
   - **Cause**: Database not running or not seeded
   - **Solution**: Run `just db-setup`

3. **404 on Valid Requests**
   - **Cause**: Post IDs in variables don't exist
   - **Solution**: Update variables with actual post IDs from database

4. **CORS Errors in Browser**
   - **Expected**: CORS middleware should handle all origins
   - **Validation**: Test CORS headers in REST Client responses

### Debugging Steps

1. **Verify Prerequisites**

   ```bash
   # Check all services
   just db-status
   curl http://localhost:8787/api/posts
   ```

2. **Update Test Variables**

   ```bash
   # Get current post IDs
   docker exec newsletter_postgres psql -U newsletter -d newsletter_dev -c "SELECT id FROM posts LIMIT 1;"
   ```

3. **Check API Response**

   ```bash
   # Manual API test
   curl -i http://localhost:8787/api/posts?limit=1
   ```

## Integration with Development Workflow

### Complementary Testing Approaches

- **REST Client Tests**: Interactive testing in VS Code with rich response viewing
- **Justfile cURL Tests**: Automated testing in CI/CD and command-line environments
- **Unit Tests**: Component-level validation (separate test suite)

### CI/CD Integration

The REST Client tests complement existing automated testing:

```bash
# Automated API validation (existing)
just test-api-posts

# Interactive development testing (new)
just test-rest-all
```

### Development Best Practices

1. **Test-Driven Development**: Write REST Client tests before implementing endpoints
2. **Regression Testing**: Run full test suite after API changes
3. **Documentation**: Use tests as live API documentation
4. **Debugging**: Interactive testing for troubleshooting API issues

## Additional Resources

- [VS Code REST Client Documentation](https://marketplace.visualstudio.com/items?itemName=humao.rest-client)
- [Feature Specification](../../docs/04_product/features/04-restful-api-post-retrieval.md)
- [Database Setup Guide](../../docs/13_documentation/01_user/how-to-setup-db.md)
- [API Architecture](../../docs/05_architecture/backend-architecture.md)

---

This comprehensive test suite ensures robust API functionality, provides excellent developer experience, and maintains high-quality standards for the RESTful API Post Retrieval feature.