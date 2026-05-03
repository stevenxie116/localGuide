# Article Categories Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a new notification-management submenu for article categories, wire article pages to the category source, and provide backend proxying, persistence, and focused tests.

**Architecture:** Follow the configuration CRUD pattern already used by ad-categories, but compute article counts from the `articles` collection and block deletion when a category is still referenced. The admin web owns the route, menu item, types, API wrapper, and category list page; gateway proxies `/admin/notifications/article-categories`; evaluation-service owns the `article_categories` schema, repository, service, controller, and migration.

**Tech Stack:** Vue 3, Vue Router, Element Plus, Vitest, NestJS, Jest, Mongoose, MongoDB migration scripts.

---

### Task 1: Frontend route, API, and types

**Files:**
- Create: `apps/admin-web/src/api/article-categories.ts`
- Create: `apps/admin-web/src/api/article-categories.spec.ts`
- Create: `apps/admin-web/src/router/article-categories-route.spec.ts`
- Modify: `apps/admin-web/src/router/index.ts`
- Modify: `apps/admin-web/src/layouts/AdminLayout.vue`
- Modify: `apps/admin-web/src/types/admin.ts`

- [ ] Write failing Vitest coverage for route registration and the article-categories API wrappers.
- [ ] Run the focused Vitest targets and confirm failure comes from missing files or registration.
- [ ] Add route, menu item, types, and API wrappers with minimal code to satisfy the tests.
- [ ] Re-run the focused Vitest suite until the new frontend wiring tests pass.

### Task 2: Frontend category list page and article integration

**Files:**
- Create: `apps/admin-web/src/views/notifications/ArticleCategoryPage.vue`
- Modify: `apps/admin-web/src/views/notifications/ArticleListPage.vue`
- Modify: `apps/admin-web/src/views/notifications/ArticleEditorPage.vue`

- [ ] Implement the category list page with notice banner, toolbar, table, and dialog.
- [ ] Switch article list and editor page category options to fetch real categories.
- [ ] Re-run route-focused tests and rely on later typecheck for template validation.

### Task 3: Gateway proxy

**Files:**
- Create: `apps/gateway/src/admin/article-categories/admin-article-categories.controller.ts`
- Create: `apps/gateway/src/admin/article-categories/admin-article-categories.service.ts`
- Create: `apps/gateway/src/admin/article-categories/admin-article-categories.service.spec.ts`
- Modify: `apps/gateway/src/admin/admin.module.ts`

- [ ] Write failing Jest coverage for article-category CRUD proxy calls.
- [ ] Run the focused Jest test and confirm failure comes from missing gateway files.
- [ ] Implement the gateway proxy using the same internal-token request pattern as other admin modules.
- [ ] Re-run the focused Jest test until it passes.

### Task 4: Evaluation-service module

**Files:**
- Create: `apps/evaluation-service/src/article-categories/dto/create-article-category.request.dto.ts`
- Create: `apps/evaluation-service/src/article-categories/dto/update-article-category.request.dto.ts`
- Create: `apps/evaluation-service/src/article-categories/article-category.entity.ts`
- Create: `apps/evaluation-service/src/article-categories/article-categories.controller.ts`
- Create: `apps/evaluation-service/src/article-categories/article-categories.module.ts`
- Create: `apps/evaluation-service/src/article-categories/article-categories.repository.ts`
- Create: `apps/evaluation-service/src/article-categories/article-categories.service.ts`
- Create: `apps/evaluation-service/src/article-categories/article-categories.service.spec.ts`
- Modify: `apps/evaluation-service/src/app.module.ts`

- [ ] Write failing Jest coverage for list retrieval, create/update/delete behavior, article count computation, and delete protection.
- [ ] Run the focused Jest test and confirm failure comes from missing module files.
- [ ] Implement the article-categories entity, repository, service, controller, and module.
- [ ] Re-run the focused Jest test until it passes.

### Task 5: Database migration

**Files:**
- Create: `scripts/migrations/20260429-article-categories.ts`

- [ ] Add the migration script that creates the `article_categories` indexes from the approved design.
- [ ] Verify the script follows the same structure as existing migration scripts.

### Task 6: Verification

**Files:**
- No new files

- [ ] Run targeted tests for `apps/admin-web`, `apps/gateway`, and `apps/evaluation-service`.
- [ ] Run typecheck for the touched packages.
- [ ] Re-run neighboring notification and article regressions if the focused tests stay stable.
