# Escort Ledger Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a new finance-management submenu for escort income and expense details, including filters, statistics, backend proxying, persistence, and focused tests.

**Architecture:** Follow the existing finance feature pattern already used by recharge-records, refund-records, and platform-ledger. The admin web owns the submenu, route, types, API wrapper, and list page; gateway proxies `/admin/finance/escort-ledger`; evaluation-service owns the `escort_ledger_records` schema, repository, service, controller, and migration.

**Tech Stack:** Vue 3, Vue Router, Element Plus, Vitest, NestJS, Jest, Mongoose, MongoDB migration scripts.

---

### Task 1: Frontend route, API, and types

**Files:**
- Create: `apps/admin-web/src/api/escort-ledger.ts`
- Create: `apps/admin-web/src/api/escort-ledger.spec.ts`
- Create: `apps/admin-web/src/router/escort-ledger-route.spec.ts`
- Modify: `apps/admin-web/src/router/index.ts`
- Modify: `apps/admin-web/src/layouts/AdminLayout.vue`
- Modify: `apps/admin-web/src/types/admin.ts`

- [ ] Write failing Vitest coverage for route registration and the escort-ledger API wrapper.
- [ ] Run the focused Vitest targets and confirm failure comes from missing files or registration.
- [ ] Add route, submenu item, types, and API wrapper with minimal code to satisfy the tests.
- [ ] Re-run the focused Vitest suite until the new frontend wiring tests pass.

### Task 2: Frontend list page

**Files:**
- Create: `apps/admin-web/src/views/finance/EscortLedgerPage.vue`

- [ ] Implement the list page with statistics cards, filters, tabs, and the table layout.
- [ ] Re-run route-focused tests and rely on later typecheck for template validation.

### Task 3: Gateway proxy

**Files:**
- Create: `apps/gateway/src/admin/escort-ledger/admin-escort-ledger.controller.ts`
- Create: `apps/gateway/src/admin/escort-ledger/admin-escort-ledger.service.ts`
- Create: `apps/gateway/src/admin/escort-ledger/admin-escort-ledger.service.spec.ts`
- Modify: `apps/gateway/src/admin/admin.module.ts`

- [ ] Write failing Jest coverage for escort-ledger list proxy calls.
- [ ] Run the focused Jest test and confirm failure comes from missing gateway files.
- [ ] Implement the gateway proxy using the same internal-token request pattern as other admin modules.
- [ ] Re-run the focused Jest test until it passes.

### Task 4: Evaluation-service module

**Files:**
- Create: `apps/evaluation-service/src/escort-ledger/dto/escort-ledger-query.dto.ts`
- Create: `apps/evaluation-service/src/escort-ledger/escort-ledger-record.entity.ts`
- Create: `apps/evaluation-service/src/escort-ledger/escort-ledger.controller.ts`
- Create: `apps/evaluation-service/src/escort-ledger/escort-ledger.module.ts`
- Create: `apps/evaluation-service/src/escort-ledger/escort-ledger.repository.ts`
- Create: `apps/evaluation-service/src/escort-ledger/escort-ledger.service.ts`
- Create: `apps/evaluation-service/src/escort-ledger/escort-ledger.service.spec.ts`
- Modify: `apps/evaluation-service/src/app.module.ts`

- [ ] Write failing Jest coverage for filtered list retrieval and summary or tab aggregation.
- [ ] Run the focused Jest test and confirm failure comes from missing module files.
- [ ] Implement the escort-ledger entity, repository, service, controller, and module.
- [ ] Re-run the focused Jest test until it passes.

### Task 5: Database migration

**Files:**
- Create: `scripts/migrations/20260429-escort-ledger.ts`

- [ ] Add the migration script that creates the `escort_ledger_records` indexes from the approved design.
- [ ] Verify the script follows the same structure as existing migration scripts.

### Task 6: Verification

**Files:**
- No new files

- [ ] Run targeted tests for `apps/admin-web`, `apps/gateway`, and `apps/evaluation-service`.
- [ ] Run typecheck for the touched packages.
- [ ] Run nearby finance regressions if the focused tests stay stable.
