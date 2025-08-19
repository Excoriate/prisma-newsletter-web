---
title: "Web App Service Documentation"
description: "Comprehensive documentation for the Next.js-based web application, including architecture, user flows, page specifications, and implementation details."
version: "1.0.0"
status: "stable"
type: "architecture"
updated: "2025-08-19"
authors: ["engineering-team"]
related:
  - "./architecture.md"
  - "./tech-stack.md"
  - "./api-gateway-service.md"
tags: ["web-app", "nextjs", "react", "frontend", "ssr"]
---

# Web App Service

## 1. Overview

The web app is the primary user-facing component of the newsletter application, built with Next.js 14 and the App Router. It provides a clean, responsive interface for public post viewing and a functional dashboard for content authors. The application is designed for performance and SEO, leveraging Server-Side Rendering (SSR) and Static Site Generation (SSG) for fast page loads and excellent discoverability.

## 2. Architecture

### 2.1. User Flow and Layouts

The application is structured around two main user personas: the **Reader** (public) and the **Author** (local development dashboard). The layout hierarchy is managed by the Next.js App Router:

-   **Root Layout**: Provides the main shell with navigation and a footer.
-   **Public Layout (`(public)/layout.tsx`)**: Caters to readers, with a prominent "Subscribe" call-to-action.
-   **Dashboard Layout (`(dashboard)/layout.tsx`)**: A local-only layout for authors, providing access to content management features.

### 2.2. Route Map

#### Public Routes

-   `/`: A list of all published posts.
-   `/posts/[id]`: The detailed view for a single post.
-   `/subscribe`: A page with a form to subscribe to the newsletter.
-   `/unsubscribe`: A page to manage subscriptions.

#### Author Routes (Local Development)

-   `/dashboard`: An overview of posts and subscribers.
-   `/dashboard/posts`: Manage all posts.
-   `/dashboard/posts/new`: Create a new post.
-   `/dashboard/posts/[id]/edit`: Edit an existing post.

## 3. Page Specifications

### 3.1. Public Pages

-   **Homepage (`/`)**: Displays a chronological list of published posts, fetched from the API (`GET /api/posts`). It handles loading, empty, and error states gracefully.
-   **Post Page (`/posts/[id]`)**: Renders the full content of a single published post, fetched from `GET /api/posts/:id`. Includes a loading skeleton and a 404 page for posts that are not found.

### 3.2. Author Pages

-   **Dashboard (`/dashboard`)**: Provides a snapshot of content, including counts of posts by status.
-   **Posts Management (`/dashboard/posts`)**: A table to view, filter, and manage all posts.
-   **Post Editor (`/dashboard/posts/new`, `/dashboard/posts/[id]/edit`)**: A form with a rich text editor to create and update posts. It interacts with the `POST /api/posts` and `PATCH /api/posts/:id` endpoints.

## 4. Component Inventory

The UI is built from a set of reusable components:

-   **Public Components**: `PostCard`, `PostList`, `SubscribeForm`.
-   **Author Components**: `PostTable`, `PostEditor`, `DashboardStatCard`.
-   **Shared Components**: `PageHeader`, `Button`, `Input`, `Modal`.

## 5. Technology Stack

-   **Framework**: Next.js 14 with App Router
-   **Language**: TypeScript
-   **Styling**: Tailwind CSS
-   **API Client**: `fetch` API for communicating with the API Gateway.

## 6. Local Development

1.  **Start the API service:**
    ```bash
    just dev-api-gateway
    ```
2.  **In a new terminal, start the web app:**
    ```bash
    pnpm --filter web-app run dev
    ```
    The web application will be available at `http://localhost:3000`.

## 7. Performance & SEO

-   **Incremental Static Regeneration (ISR)**: Public pages use ISR to ensure content is fresh while still being served statically from a CDN.
-   **SEO**: All public pages are optimized for search engines with proper meta tags, structured data, and semantic HTML.
