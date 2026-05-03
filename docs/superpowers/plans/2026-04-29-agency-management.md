# Agency Management Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a new agency-management module with an agency list page, detail page, edit dialog, backend proxying, persistence, and tests.

**Architecture:** Reuse the established admin module pattern. The admin web owns the top-level menu, routes, pages, types, API wrappers, and tests; gateway proxies a new `/admin/agencies` surface to evaluation-service; evaluation-service owns the `agencies` schema, DTOs, repository, service, controller, and migration.

**Tech Stack:** Vue 3, Vue Router, Element Plus, Vitest, NestJS, Jest, Mongoose, MongoDB migration scripts.

---

### Task 1: Frontend route, API, and types

**Files:**
- Create: `apps/admin-web/src/api/agencies.ts`
- Create: `apps/admin-web/src/api/agencies.spec.ts`
- Create: `apps/admin-web/src/router/agencies-route.spec.ts`
- Modify: `apps/admin-web/src/router/index.ts`
- Modify: `apps/admin-web/src/layouts/AdminLayout.vue`
- Modify: `apps/admin-web/src/types/admin.ts`

- [ ] Write failing Vitest coverage for route registration and the agencies API wrapper.
- [ ] Run the focused Vitest targets and confirm failure comes from missing files or registration.
- [ ] Add route, menu item, types, and API wrapper with minimal code to satisfy the tests.
- [ ] Re-run the focused Vitest suite until the new frontend wiring tests pass.

### Task 2: Frontend pages

**Files:**
- Create: `apps/admin-web/src/views/agencies/AgencyListPage.vue`
- Create: `apps/admin-web/src/views/agencies/AgencyDetailPage.vue`

- [ ] Implement the list page with the approved filters, toolbar, table, edit dialog, and status toggle.
- [ ] Implement the detail page with the approved tabs and empty-state subordinate lists.
- [ ] Re-run route-focused tests and rely on later typecheck for template validation.

### Task 3: Gateway proxy

**Files:**
- Create: `apps/gateway/src/admin/agencies/admin-agencies.controller.ts`
- Create: `apps/gateway/src/admin/agencies/admin-agencies.service.ts`
- Create: `apps/gateway/src/admin/agencies/admin-agencies.service.spec.ts`
- Modify: `apps/gateway/src/admin/admin.module.ts`

- [ ] Write failing Jest coverage for list, detail, create, update, status toggle, and delete proxy calls.
- [ ] Run the focused Jest test and confirm failure comes from missing gateway files.
- [ ] Implement the gateway proxy using the same internal-token request pattern as other admin modules.
- [ ] Re-run the focused Jest test until it passes.

### Task 4: Evaluation-service module

**Files:**
- Create: `apps/evaluation-service/src/agencies/dto/agency-query.dto.ts`
- Create: `apps/evaluation-service/src/agencies/dto/create-agency.request.dto.ts`
- Create: `apps/evaluation-service/src/agencies/dto/update-agency.request.dto.ts`
- Create: `apps/evaluation-service/src/agencies/dto/toggle-agency-status.request.dto.ts`
- Create: `apps/evaluation-service/src/agencies/agency.entity.ts`
- Create: `apps/evaluation-service/src/agencies/agencies.controller.ts`
- Create: `apps/evaluation-service/src/agencies/agencies.module.ts`
- Create: `apps/evaluation-service/src/agencies/agencies.repository.ts`
- Create: `apps/evaluation-service/src/agencies/agencies.service.ts`
- Create: `apps/evaluation-service/src/agencies/agencies.service.spec.ts`
- Modify: `apps/evaluation-service/src/app.module.ts`

- [ ] Write failing Jest coverage for filtered list retrieval, detail, create, update, status toggle, and delete.
- [ ] Run the focused Jest test and confirm failure comes from missing module files.
- [ ] Implement the agencies entity, DTOs, repository, service, controller, and module.
- [ ] Re-run the focused Jest test until it passes.

### Task 5: Database migration

**Files:**
- Create: `scripts/migrations/20260429-agencies.ts`

- [ ] Add the migration script that creates the `agencies` indexes from the approved design.
- [ ] Verify the script follows the same structure as existing migration scripts.

### Task 6: Verification

**Files:**
- No new files

- [ ] Run targeted tests for `apps/admin-web`, `apps/gateway`, and `apps/evaluation-service`.
- [ ] Run `typecheck` for the three touched packages.
- [ ] Run regressions for nearby modules such as tasks, dynamics, and order-center records.
