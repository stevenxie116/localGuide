# Ad Categories Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a new advertising-management module with an ad-category CRUD page, backend proxying, persistence, and focused tests.

**Architecture:** Follow the existing configuration CRUD pattern already used by service-review-tags. The admin web owns the top-level menu, route, types, API wrapper, and CRUD list page; gateway proxies `/admin/ads/categories`; evaluation-service owns the `ad_categories` schema, repository, service, controller, and migration.

**Tech Stack:** Vue 3, Vue Router, Element Plus, Vitest, NestJS, Jest, Mongoose, MongoDB migration scripts.

---

### Task 1: Frontend route, API, and types

**Files:**
- Create: `apps/admin-web/src/api/ad-categories.ts`
- Create: `apps/admin-web/src/api/ad-categories.spec.ts`
- Create: `apps/admin-web/src/router/ad-categories-route.spec.ts`
- Modify: `apps/admin-web/src/router/index.ts`
- Modify: `apps/admin-web/src/layouts/AdminLayout.vue`
- Modify: `apps/admin-web/src/types/admin.ts`

- [ ] Write failing Vitest coverage for route registration and the ad-categories API wrappers.
- [ ] Run the focused Vitest targets and confirm failure comes from missing files or registration.
- [ ] Add route, menu item, types, and API wrappers with minimal code to satisfy the tests.
- [ ] Re-run the focused Vitest suite until the new frontend wiring tests pass.

### Task 2: Frontend CRUD page

**Files:**
- Create: `apps/admin-web/src/views/ads/AdCategoryPage.vue`

- [ ] Implement the list page with filters, toolbar, table, pagination shell, and create or edit dialog.
- [ ] Re-run route-focused tests and rely on later typecheck for template validation.

### Task 3: Gateway proxy

**Files:**
- Create: `apps/gateway/src/admin/ad-categories/admin-ad-categories.controller.ts`
- Create: `apps/gateway/src/admin/ad-categories/admin-ad-categories.service.ts`
- Create: `apps/gateway/src/admin/ad-categories/admin-ad-categories.service.spec.ts`
- Modify: `apps/gateway/src/admin/admin.module.ts`

- [ ] Write failing Jest coverage for ad-category CRUD proxy calls.
- [ ] Run the focused Jest test and confirm failure comes from missing gateway files.
- [ ] Implement the gateway proxy using the same internal-token request pattern as other admin modules.
- [ ] Re-run the focused Jest test until it passes.

### Task 4: Evaluation-service module

**Files:**
- Create: `apps/evaluation-service/src/ad-categories/dto/ad-category-query.dto.ts`
- Create: `apps/evaluation-service/src/ad-categories/dto/create-ad-category.request.dto.ts`
- Create: `apps/evaluation-service/src/ad-categories/dto/update-ad-category.request.dto.ts`
- Create: `apps/evaluation-service/src/ad-categories/ad-category.entity.ts`
- Create: `apps/evaluation-service/src/ad-categories/ad-categories.controller.ts`
- Create: `apps/evaluation-service/src/ad-categories/ad-categories.module.ts`
- Create: `apps/evaluation-service/src/ad-categories/ad-categories.repository.ts`
- Create: `apps/evaluation-service/src/ad-categories/ad-categories.service.ts`
- Create: `apps/evaluation-service/src/ad-categories/ad-categories.service.spec.ts`
- Modify: `apps/evaluation-service/src/app.module.ts`

- [ ] Write failing Jest coverage for filtered list retrieval and create or update or delete behavior.
- [ ] Run the focused Jest test and confirm failure comes from missing module files.
- [ ] Implement the ad-category entity, repository, service, controller, and module.
- [ ] Re-run the focused Jest test until it passes.

### Task 5: Database migration

**Files:**
- Create: `scripts/migrations/20260429-ad-categories.ts`

- [ ] Add the migration script that creates the `ad_categories` indexes from the approved design.
- [ ] Verify the script follows the same structure as existing migration scripts.

### Task 6: Verification

**Files:**
- No new files

- [ ] Run targeted tests for `apps/admin-web`, `apps/gateway`, and `apps/evaluation-service`.
- [ ] Run typecheck for the touched packages.
- [ ] Re-run neighboring menu and CRUD regressions if the focused tests stay stable.
