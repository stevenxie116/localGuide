# Itinerary Records Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add an admin itinerary-records list under the order center with query filters, backend proxying, evaluation-service persistence, and targeted tests.

**Architecture:** Mirror the existing reward-records and urge-records structure. The admin web owns the route, menu item, API wrapper, types, tests, and list page; the gateway proxies a new `/admin/itinerary-records` endpoint to evaluation-service; evaluation-service owns the `itinerary_records` schema, DTO, repository, service, controller, module, and migration.

**Tech Stack:** Vue 3, Vue Router, Element Plus, Vitest, NestJS, Jest, Mongoose, MongoDB migration scripts.

---

### Task 1: Frontend route, types, and API wiring

**Files:**
- Create: `apps/admin-web/src/api/itinerary-records.ts`
- Create: `apps/admin-web/src/api/itinerary-records.spec.ts`
- Create: `apps/admin-web/src/router/itinerary-records-route.spec.ts`
- Modify: `apps/admin-web/src/router/index.ts`
- Modify: `apps/admin-web/src/layouts/AdminLayout.vue`
- Modify: `apps/admin-web/src/types/admin.ts`

- [ ] Write the failing Vitest tests for the itinerary-records API wrapper and route registration.
- [ ] Run the focused Vitest targets and confirm failure comes from missing itinerary-records files or route registration.
- [ ] Add the new admin types, API wrapper, route entry, and menu item with minimal code to satisfy the tests.
- [ ] Re-run the focused Vitest suite until all new frontend wiring tests pass.

### Task 2: Frontend list page

**Files:**
- Create: `apps/admin-web/src/views/orders/ItineraryRecordPage.vue`

- [ ] Add the new list page using the approved layout: order number filter, escort filter, no action column, address-rich table, and pagination.
- [ ] Re-run the router-focused tests to verify the page import and route metadata resolve correctly.

### Task 3: Gateway proxy

**Files:**
- Create: `apps/gateway/src/admin/itinerary-records/admin-itinerary-records.controller.ts`
- Create: `apps/gateway/src/admin/itinerary-records/admin-itinerary-records.service.ts`
- Create: `apps/gateway/src/admin/itinerary-records/admin-itinerary-records.service.spec.ts`
- Modify: `apps/gateway/src/admin/admin.module.ts`

- [ ] Write the failing Jest test for the gateway itinerary-records proxy service.
- [ ] Run the focused Jest test and confirm it fails because the service/controller do not exist.
- [ ] Implement the gateway proxy using the same internal-token request pattern as urge-records and reward-records.
- [ ] Re-run the focused Jest test until it passes.

### Task 4: Evaluation-service itinerary-records module

**Files:**
- Create: `apps/evaluation-service/src/itinerary-records/dto/itinerary-record-query.dto.ts`
- Create: `apps/evaluation-service/src/itinerary-records/itinerary-record.entity.ts`
- Create: `apps/evaluation-service/src/itinerary-records/itinerary-records.controller.ts`
- Create: `apps/evaluation-service/src/itinerary-records/itinerary-records.module.ts`
- Create: `apps/evaluation-service/src/itinerary-records/itinerary-records.repository.ts`
- Create: `apps/evaluation-service/src/itinerary-records/itinerary-records.service.ts`
- Create: `apps/evaluation-service/src/itinerary-records/itinerary-records.service.spec.ts`
- Modify: `apps/evaluation-service/src/app.module.ts`

- [ ] Write the failing Jest test for itinerary-record filtering by order number and escort keyword with descending accepted time ordering.
- [ ] Run the focused Jest test and confirm it fails because the module does not exist yet.
- [ ] Implement the entity, DTO, repository, service, controller, and module using the approved itinerary schema.
- [ ] Re-run the focused Jest test until it passes.

### Task 5: Database migration

**Files:**
- Create: `scripts/migrations/20260429-itinerary-records.ts`

- [ ] Add the migration script that creates the `itinerary_records` indexes from the approved design.
- [ ] Verify the migration shape matches the existing reward-records and urge-records scripts.

### Task 6: Verification

**Files:**
- No new files

- [ ] Run targeted tests for `apps/admin-web`, `apps/gateway`, and `apps/evaluation-service`.
- [ ] Run `typecheck` for the three touched packages.
- [ ] Run regression checks for reward-records, urge-records, and service-reviews to confirm no behavior drift.
