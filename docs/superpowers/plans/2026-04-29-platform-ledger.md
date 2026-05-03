# Platform Ledger Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a new finance-management module with a platform income/expense page, summary metrics, filters, backend proxying, persistence, and tests.

**Architecture:** Reuse the established finance module pattern. The admin web owns the finance submenu route, page, types, API wrapper, and tests; gateway proxies a new `/admin/finance/platform-ledger` surface to evaluation-service; evaluation-service owns the `platform_ledger_records` schema, repository, service, controller, and migration.

**Tech Stack:** Vue 3, Vue Router, Element Plus, Vitest, NestJS, Jest, Mongoose, MongoDB migration scripts.

---

### Task 1: Frontend route, API, and types

**Files:**
- Create: `apps/admin-web/src/api/platform-ledger.ts`
- Create: `apps/admin-web/src/api/platform-ledger.spec.ts`
- Create: `apps/admin-web/src/router/platform-ledger-route.spec.ts`
- Modify: `apps/admin-web/src/router/index.ts`
- Modify: `apps/admin-web/src/layouts/AdminLayout.vue`
- Modify: `apps/admin-web/src/types/admin.ts`

- [ ] Write failing Vitest coverage for route registration and the platform-ledger API wrapper.
- [ ] Run the focused Vitest targets and confirm failure comes from missing files or registration.
- [ ] Add route, submenu item, types, and API wrapper with minimal code to satisfy the tests.
- [ ] Re-run the focused Vitest suite until the new frontend wiring tests pass.

### Task 2: Frontend list page

**Files:**
- Create: `apps/admin-web/src/views/finance/PlatformLedgerPage.vue`

- [ ] Implement the list page with the approved summary cards, filters, and table layout.
- [ ] Re-run route-focused tests and rely on later typecheck for template validation.

### Task 3: Gateway proxy

**Files:**
- Create: `apps/gateway/src/admin/platform-ledger/admin-platform-ledger.controller.ts`
- Create: `apps/gateway/src/admin/platform-ledger/admin-platform-ledger.service.ts`
- Create: `apps/gateway/src/admin/platform-ledger/admin-platform-ledger.service.spec.ts`
- Modify: `apps/gateway/src/admin/admin.module.ts`

- [ ] Write failing Jest coverage for platform-ledger list proxy calls.
- [ ] Run the focused Jest test and confirm failure comes from missing gateway files.
- [ ] Implement the gateway proxy using the same internal-token request pattern as other admin modules.
- [ ] Re-run the focused Jest test until it passes.

### Task 4: Evaluation-service module

**Files:**
- Create: `apps/evaluation-service/src/platform-ledger/dto/platform-ledger-query.dto.ts`
- Create: `apps/evaluation-service/src/platform-ledger/platform-ledger-record.entity.ts`
- Create: `apps/evaluation-service/src/platform-ledger/platform-ledger.controller.ts`
- Create: `apps/evaluation-service/src/platform-ledger/platform-ledger.module.ts`
- Create: `apps/evaluation-service/src/platform-ledger/platform-ledger.repository.ts`
- Create: `apps/evaluation-service/src/platform-ledger/platform-ledger.service.ts`
- Create: `apps/evaluation-service/src/platform-ledger/platform-ledger.service.spec.ts`
- Modify: `apps/evaluation-service/src/app.module.ts`

- [ ] Write failing Jest coverage for filtered list retrieval and summary aggregation.
- [ ] Run the focused Jest test and confirm failure comes from missing module files.
- [ ] Implement the platform-ledger entity, repository, service, controller, and module.
- [ ] Re-run the focused Jest test until it passes.

### Task 5: Database migration

**Files:**
- Create: `scripts/migrations/20260429-platform-ledger.ts`

- [ ] Add the migration script that creates the `platform_ledger_records` indexes from the approved design.
- [ ] Verify the script follows the same structure as existing migration scripts.

### Task 6: Verification

**Files:**
- No new files

- [ ] Run targeted tests for `apps/admin-web`, `apps/gateway`, and `apps/evaluation-service`.
- [ ] Run `typecheck` for the three touched packages.
- [ ] Run regressions for finance and nearby modules.
