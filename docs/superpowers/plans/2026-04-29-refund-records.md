# Refund Records Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a new finance-management module with a refund-record list page, summary cards, filters, tabs, backend proxying, persistence, and tests.

**Architecture:** Reuse the established finance module pattern. The admin web owns the finance submenu route, page, types, API wrapper, and tests; gateway proxies a new `/admin/finance/refund-records` surface to evaluation-service; evaluation-service owns the `refund_records` schema, DTO, repository, service, controller, and migration.

**Tech Stack:** Vue 3, Vue Router, Element Plus, Vitest, NestJS, Jest, Mongoose, MongoDB migration scripts.

---

### Task 1: Frontend route, API, and types

**Files:**
- Create: `apps/admin-web/src/api/refund-records.ts`
- Create: `apps/admin-web/src/api/refund-records.spec.ts`
- Create: `apps/admin-web/src/router/refund-records-route.spec.ts`
- Modify: `apps/admin-web/src/router/index.ts`
- Modify: `apps/admin-web/src/layouts/AdminLayout.vue`
- Modify: `apps/admin-web/src/types/admin.ts`

- [ ] Write failing Vitest coverage for route registration and the refund-record API wrapper.
- [ ] Run the focused Vitest targets and confirm failure comes from missing files or registration.
- [ ] Add route, submenu item, types, and API wrapper with minimal code to satisfy the tests.
- [ ] Re-run the focused Vitest suite until the new frontend wiring tests pass.

### Task 2: Frontend list page

**Files:**
- Create: `apps/admin-web/src/views/finance/RefundRecordPage.vue`

- [ ] Implement the list page with the approved summary cards, filters, tabs, and table layout.
- [ ] Re-run route-focused tests and rely on later typecheck for template validation.

### Task 3: Gateway proxy

**Files:**
- Create: `apps/gateway/src/admin/refund-records/admin-refund-records.controller.ts`
- Create: `apps/gateway/src/admin/refund-records/admin-refund-records.service.ts`
- Create: `apps/gateway/src/admin/refund-records/admin-refund-records.service.spec.ts`
- Modify: `apps/gateway/src/admin/admin.module.ts`

- [ ] Write failing Jest coverage for refund-record list proxy calls.
- [ ] Run the focused Jest test and confirm failure comes from missing gateway files.
- [ ] Implement the gateway proxy using the same internal-token request pattern as other admin modules.
- [ ] Re-run the focused Jest test until it passes.

### Task 4: Evaluation-service module

**Files:**
- Create: `apps/evaluation-service/src/refund-records/dto/refund-record-query.dto.ts`
- Create: `apps/evaluation-service/src/refund-records/refund-record.entity.ts`
- Create: `apps/evaluation-service/src/refund-records/refund-records.controller.ts`
- Create: `apps/evaluation-service/src/refund-records/refund-records.module.ts`
- Create: `apps/evaluation-service/src/refund-records/refund-records.repository.ts`
- Create: `apps/evaluation-service/src/refund-records/refund-records.service.ts`
- Create: `apps/evaluation-service/src/refund-records/refund-records.service.spec.ts`
- Modify: `apps/evaluation-service/src/app.module.ts`

- [ ] Write failing Jest coverage for filtered list retrieval, summary aggregation, and tab counts.
- [ ] Run the focused Jest test and confirm failure comes from missing module files.
- [ ] Implement the refund-record entity, DTO, repository, service, controller, and module.
- [ ] Re-run the focused Jest test until it passes.

### Task 5: Database migration

**Files:**
- Create: `scripts/migrations/20260429-refund-records.ts`

- [ ] Add the migration script that creates the `refund_records` indexes from the approved design.
- [ ] Verify the script follows the same structure as existing migration scripts.

### Task 6: Verification

**Files:**
- No new files

- [ ] Run targeted tests for `apps/admin-web`, `apps/gateway`, and `apps/evaluation-service`.
- [ ] Run `typecheck` for the three touched packages.
- [ ] Run regressions for finance, distributor, agency, task, dynamic, and order-center modules.
