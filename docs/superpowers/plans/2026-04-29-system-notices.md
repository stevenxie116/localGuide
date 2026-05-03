# System Notices Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a new advertising-management submenu with a system-notice CRUD page, backend proxying, persistence, and focused tests.

**Architecture:** Follow the configuration CRUD pattern already used by ad-categories and ad-banners. The admin web owns the route, menu item, types, API wrapper, and CRUD list page; gateway proxies `/admin/ads/system-notices`; evaluation-service owns the `system_notices` schema, repository, service, controller, and migration.

**Tech Stack:** Vue 3, Vue Router, Element Plus, Vitest, NestJS, Jest, Mongoose, MongoDB migration scripts.

---

### Task 1: Frontend route, API, and types

**Files:**
- Create: `apps/admin-web/src/api/system-notices.ts`
- Create: `apps/admin-web/src/api/system-notices.spec.ts`
- Create: `apps/admin-web/src/router/system-notices-route.spec.ts`
- Modify: `apps/admin-web/src/router/index.ts`
- Modify: `apps/admin-web/src/layouts/AdminLayout.vue`
- Modify: `apps/admin-web/src/types/admin.ts`

- [ ] Write failing Vitest coverage for route registration and the system-notices API wrappers.
- [ ] Run the focused Vitest targets and confirm failure comes from missing files or registration.
- [ ] Add route, menu item, types, and API wrappers with minimal code to satisfy the tests.
- [ ] Re-run the focused Vitest suite until the new frontend wiring tests pass.

### Task 2: Frontend CRUD page

**Files:**
- Create: `apps/admin-web/src/views/ads/SystemNoticePage.vue`

- [ ] Implement the list page with filters, toolbar, table, image preview, pagination shell, and create or edit dialog.
- [ ] Re-run route-focused tests and rely on later typecheck for template validation.

### Task 3: Gateway proxy

**Files:**
- Create: `apps/gateway/src/admin/system-notices/admin-system-notices.controller.ts`
- Create: `apps/gateway/src/admin/system-notices/admin-system-notices.service.ts`
- Create: `apps/gateway/src/admin/system-notices/admin-system-notices.service.spec.ts`
- Modify: `apps/gateway/src/admin/admin.module.ts`

- [ ] Write failing Jest coverage for system-notice CRUD proxy calls.
- [ ] Run the focused Jest test and confirm failure comes from missing gateway files.
- [ ] Implement the gateway proxy using the same internal-token request pattern as other admin modules.
- [ ] Re-run the focused Jest test until it passes.

### Task 4: Evaluation-service module

**Files:**
- Create: `apps/evaluation-service/src/system-notices/dto/system-notice-query.dto.ts`
- Create: `apps/evaluation-service/src/system-notices/dto/create-system-notice.request.dto.ts`
- Create: `apps/evaluation-service/src/system-notices/dto/update-system-notice.request.dto.ts`
- Create: `apps/evaluation-service/src/system-notices/system-notice.entity.ts`
- Create: `apps/evaluation-service/src/system-notices/system-notices.controller.ts`
- Create: `apps/evaluation-service/src/system-notices/system-notices.module.ts`
- Create: `apps/evaluation-service/src/system-notices/system-notices.repository.ts`
- Create: `apps/evaluation-service/src/system-notices/system-notices.service.ts`
- Create: `apps/evaluation-service/src/system-notices/system-notices.service.spec.ts`
- Modify: `apps/evaluation-service/src/app.module.ts`

- [ ] Write failing Jest coverage for filtered list retrieval and create or update or delete behavior.
- [ ] Run the focused Jest test and confirm failure comes from missing module files.
- [ ] Implement the system-notice entity, repository, service, controller, and module.
- [ ] Re-run the focused Jest test until it passes.

### Task 5: Database migration

**Files:**
- Create: `scripts/migrations/20260429-system-notices.ts`

- [ ] Add the migration script that creates the `system_notices` indexes from the approved design.
- [ ] Verify the script follows the same structure as existing migration scripts.

### Task 6: Verification

**Files:**
- No new files

- [ ] Run targeted tests for `apps/admin-web`, `apps/gateway`, and `apps/evaluation-service`.
- [ ] Run typecheck for the touched packages.
- [ ] Re-run neighboring ad-management regressions if the focused tests stay stable.
