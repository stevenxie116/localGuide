# Service Reviews And Urge Records Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Keep the existing service-review implementation working and add a new urge-records list flow under the admin order center.

**Architecture:** Reuse the existing service-reviews pattern end to end. The admin web gets a route, menu item, API wrapper, types, and a list page; the gateway proxies a new admin controller/service pair to evaluation-service; evaluation-service owns the `urge_records` schema, query DTO, repository, service, controller, and migration.

**Tech Stack:** Vue 3, Vue Router, Element Plus, Vitest, NestJS, Jest, Mongoose, MongoDB migration scripts.

---

### Task 1: Frontend route and API wiring

**Files:**
- Create: `apps/admin-web/src/api/urge-records.ts`
- Create: `apps/admin-web/src/api/urge-records.spec.ts`
- Create: `apps/admin-web/src/router/urge-records-route.spec.ts`
- Modify: `apps/admin-web/src/router/index.ts`
- Modify: `apps/admin-web/src/layouts/AdminLayout.vue`
- Modify: `apps/admin-web/src/types/admin.ts`

- [ ] Write the failing Vitest tests for the new route and API wrapper.
- [ ] Run the Vitest targets and confirm the failures are caused by missing urge-records files or route registration.
- [ ] Add the new admin types, API wrapper, route entry, and menu item with minimal code to satisfy the tests.
- [ ] Re-run the targeted Vitest suite until all new frontend tests pass.

### Task 2: Frontend list page

**Files:**
- Create: `apps/admin-web/src/views/orders/UrgeRecordPage.vue`

- [ ] Add a failing route-level test expectation by importing the new page through router registration.
- [ ] Implement the list page with the approved layout: order number filter, query/reset buttons, and the six columns from the screenshot.
- [ ] Re-run the frontend tests to confirm the page import path and route metadata work.

### Task 3: Gateway proxy

**Files:**
- Create: `apps/gateway/src/admin/urge-records/admin-urge-records.controller.ts`
- Create: `apps/gateway/src/admin/urge-records/admin-urge-records.service.ts`
- Create: `apps/gateway/src/admin/urge-records/admin-urge-records.service.spec.ts`
- Modify: `apps/gateway/src/admin/admin.module.ts`

- [ ] Write the failing Jest test for the gateway urge-records service.
- [ ] Run the focused Jest test and confirm it fails because the service/controller are missing.
- [ ] Implement the controller/service proxy with the same internal-token request pattern used by service-reviews.
- [ ] Re-run the focused Jest test until it passes.

### Task 4: Evaluation-service urge-records module

**Files:**
- Create: `apps/evaluation-service/src/urge-records/dto/urge-record-query.dto.ts`
- Create: `apps/evaluation-service/src/urge-records/urge-record.entity.ts`
- Create: `apps/evaluation-service/src/urge-records/urge-records.controller.ts`
- Create: `apps/evaluation-service/src/urge-records/urge-records.module.ts`
- Create: `apps/evaluation-service/src/urge-records/urge-records.repository.ts`
- Create: `apps/evaluation-service/src/urge-records/urge-records.service.ts`
- Create: `apps/evaluation-service/src/urge-records/urge-records.service.spec.ts`
- Modify: `apps/evaluation-service/src/app.module.ts`

- [ ] Write the failing Jest test for query filtering and descending sort behavior in the urge-records service.
- [ ] Run the focused Jest test and confirm it fails because the new module does not exist.
- [ ] Implement the entity, DTO, repository, service, controller, and module using the existing service-reviews pattern as the template.
- [ ] Re-run the focused Jest test until it passes.

### Task 5: Database migration

**Files:**
- Create: `scripts/migrations/20260429-urge-records.ts`

- [ ] Add the migration script that creates the `urge_records` indexes required by the approved design.
- [ ] Verify the script shape matches the existing `20260428-2330-service-reviews.ts` migration pattern.

### Task 6: Verification

**Files:**
- No new files

- [ ] Run targeted tests for `apps/admin-web`, `apps/gateway`, and `apps/evaluation-service`.
- [ ] Run the relevant typechecks for the touched packages.
- [ ] Summarize any remaining gaps, especially that urge-record creation is intentionally out of scope for this change.
