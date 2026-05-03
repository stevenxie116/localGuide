# Dynamic Posts Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a new dynamic-management module with a dynamic-post list page, query filters, admin actions, backend proxying, persistence, and tests.

**Architecture:** Reuse the established admin module pattern. The admin web owns the new top-level menu, route, page, types, API wrapper, and tests; gateway proxies a new `/admin/dynamics/posts` surface to evaluation-service; evaluation-service owns the `dynamic_posts` schema, DTOs, repository, service, controller, and migration.

**Tech Stack:** Vue 3, Vue Router, Element Plus, Vitest, NestJS, Jest, Mongoose, MongoDB migration scripts.

---

### Task 1: Frontend route, API, and types

**Files:**
- Create: `apps/admin-web/src/api/dynamic-posts.ts`
- Create: `apps/admin-web/src/api/dynamic-posts.spec.ts`
- Create: `apps/admin-web/src/router/dynamic-posts-route.spec.ts`
- Modify: `apps/admin-web/src/router/index.ts`
- Modify: `apps/admin-web/src/layouts/AdminLayout.vue`
- Modify: `apps/admin-web/src/types/admin.ts`

- [ ] Write failing Vitest coverage for route registration and the dynamic-post API wrapper.
- [ ] Run the focused Vitest targets and confirm failure comes from missing files or registration.
- [ ] Add route, top-level menu item, types, and API wrapper with minimal code to satisfy the tests.
- [ ] Re-run the focused Vitest suite until the new frontend wiring tests pass.

### Task 2: Frontend list page

**Files:**
- Create: `apps/admin-web/src/views/dynamics/DynamicPostListPage.vue`

- [ ] Implement the list page with the approved filters, toolbar, tabs, selection, table layout, and placeholder comment action.
- [ ] Re-run the route-focused tests and frontend typecheck later to validate the page import and template types.

### Task 3: Gateway proxy

**Files:**
- Create: `apps/gateway/src/admin/dynamic-posts/admin-dynamic-posts.controller.ts`
- Create: `apps/gateway/src/admin/dynamic-posts/admin-dynamic-posts.service.ts`
- Create: `apps/gateway/src/admin/dynamic-posts/admin-dynamic-posts.service.spec.ts`
- Modify: `apps/gateway/src/admin/admin.module.ts`

- [ ] Write failing Jest coverage for list, create, audit, recommend, and delete proxy calls.
- [ ] Run the focused Jest test and confirm failure comes from missing gateway files.
- [ ] Implement the gateway proxy using the same internal-token request pattern as existing admin modules.
- [ ] Re-run the focused Jest test until it passes.

### Task 4: Evaluation-service module

**Files:**
- Create: `apps/evaluation-service/src/dynamic-posts/dto/dynamic-post-query.dto.ts`
- Create: `apps/evaluation-service/src/dynamic-posts/dto/create-virtual-dynamic-post.request.dto.ts`
- Create: `apps/evaluation-service/src/dynamic-posts/dto/audit-dynamic-post.request.dto.ts`
- Create: `apps/evaluation-service/src/dynamic-posts/dto/toggle-recommend-dynamic-post.request.dto.ts`
- Create: `apps/evaluation-service/src/dynamic-posts/dynamic-post.entity.ts`
- Create: `apps/evaluation-service/src/dynamic-posts/dynamic-posts.controller.ts`
- Create: `apps/evaluation-service/src/dynamic-posts/dynamic-posts.module.ts`
- Create: `apps/evaluation-service/src/dynamic-posts/dynamic-posts.repository.ts`
- Create: `apps/evaluation-service/src/dynamic-posts/dynamic-posts.service.ts`
- Create: `apps/evaluation-service/src/dynamic-posts/dynamic-posts.service.spec.ts`
- Modify: `apps/evaluation-service/src/app.module.ts`

- [ ] Write failing Jest coverage for filtered overview, virtual creation, audit update, recommend toggle, and delete.
- [ ] Run the focused Jest test and confirm failure comes from missing module files.
- [ ] Implement the dynamic-post entity, DTOs, repository, service, controller, and module.
- [ ] Re-run the focused Jest test until it passes.

### Task 5: Database migration

**Files:**
- Create: `scripts/migrations/20260429-dynamic-posts.ts`

- [ ] Add the migration script that creates the `dynamic_posts` indexes from the approved design.
- [ ] Verify the script follows the same structure as the existing migration scripts.

### Task 6: Verification

**Files:**
- No new files

- [ ] Run targeted tests for `apps/admin-web`, `apps/gateway`, and `apps/evaluation-service`.
- [ ] Run `typecheck` for the three touched packages.
- [ ] Run regression checks for nearby modules such as reward-records, urge-records, itinerary-records, and service-reviews.
