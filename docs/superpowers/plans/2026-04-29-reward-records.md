# Reward Records Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add an admin reward-records list under the order center with query filters, backend proxying, evaluation-service persistence, and targeted tests.

**Architecture:** Mirror the existing urge-records and service-reviews structure. The admin web owns the route, menu item, API wrapper, types, tests, and list page; the gateway proxies a new `/admin/reward-records` endpoint to evaluation-service; evaluation-service owns the `reward_records` schema, DTO, repository, service, controller, module, and migration.

**Tech Stack:** Vue 3, Vue Router, Element Plus, Vitest, NestJS, Jest, Mongoose, MongoDB migration scripts.

---

### Task 1: Frontend route, types, and API wiring

**Files:**
- Create: `apps/admin-web/src/api/reward-records.ts`
- Create: `apps/admin-web/src/api/reward-records.spec.ts`
- Create: `apps/admin-web/src/router/reward-records-route.spec.ts`
- Modify: `apps/admin-web/src/router/index.ts`
- Modify: `apps/admin-web/src/layouts/AdminLayout.vue`
- Modify: `apps/admin-web/src/types/admin.ts`

- [ ] Write the failing Vitest tests for the reward-records API wrapper and route registration.
- [ ] Run the focused Vitest targets and confirm failure comes from missing reward-records files or route registration.
- [ ] Add the new admin types, API wrapper, route entry, and menu item with minimal code to satisfy the tests.
- [ ] Re-run the focused Vitest suite until all new frontend wiring tests pass.

### Task 2: Frontend list page

**Files:**
- Create: `apps/admin-web/src/views/orders/RewardRecordPage.vue`

- [ ] Add the new list page using the approved layout: four filters, no action column, reward table, and pagination.
- [ ] Re-run the router-focused tests to verify the page import and route metadata resolve correctly.

### Task 3: Gateway proxy

**Files:**
- Create: `apps/gateway/src/admin/reward-records/admin-reward-records.controller.ts`
- Create: `apps/gateway/src/admin/reward-records/admin-reward-records.service.ts`
- Create: `apps/gateway/src/admin/reward-records/admin-reward-records.service.spec.ts`
- Modify: `apps/gateway/src/admin/admin.module.ts`

- [ ] Write the failing Jest test for the gateway reward-records proxy service.
- [ ] Run the focused Jest test and confirm it fails because the service/controller do not exist.
- [ ] Implement the gateway proxy using the same internal-token request pattern as service-reviews and urge-records.
- [ ] Re-run the focused Jest test until it passes.

### Task 4: Evaluation-service reward-records module

**Files:**
- Create: `apps/evaluation-service/src/reward-records/dto/reward-record-query.dto.ts`
- Create: `apps/evaluation-service/src/reward-records/reward-record.entity.ts`
- Create: `apps/evaluation-service/src/reward-records/reward-records.controller.ts`
- Create: `apps/evaluation-service/src/reward-records/reward-records.module.ts`
- Create: `apps/evaluation-service/src/reward-records/reward-records.repository.ts`
- Create: `apps/evaluation-service/src/reward-records/reward-records.service.ts`
- Create: `apps/evaluation-service/src/reward-records/reward-records.service.spec.ts`
- Modify: `apps/evaluation-service/src/app.module.ts`

- [ ] Write the failing Jest test for reward-records filtering by order number, user keyword, escort keyword, and rewarded time range.
- [ ] Run the focused Jest test and confirm it fails because the module does not exist yet.
- [ ] Implement the entity, DTO, repository, service, controller, and module using the approved reward schema and descending `rewardedAt` ordering.
- [ ] Re-run the focused Jest test until it passes.

### Task 5: Database migration

**Files:**
- Create: `scripts/migrations/20260429-reward-records.ts`

- [ ] Add the migration script that creates the `reward_records` indexes from the approved design.
- [ ] Verify the migration shape matches the existing service-reviews and urge-records scripts.

### Task 6: Verification

**Files:**
- No new files

- [ ] Run targeted tests for `apps/admin-web`, `apps/gateway`, and `apps/evaluation-service`.
- [ ] Run `typecheck` for the three touched packages.
- [ ] Run regression checks for existing service-reviews and urge-records tests to confirm no behavior drift.
