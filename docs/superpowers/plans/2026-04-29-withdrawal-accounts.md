# Withdrawal Accounts Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a new finance-management module with a withdrawal-account list page, edit dialog, backend proxying, persistence, and tests.

**Architecture:** Reuse the established admin module pattern. The admin web owns the finance submenu route, page, types, API wrapper, and tests; gateway proxies a new `/admin/finance/withdrawal-accounts` surface to evaluation-service; evaluation-service owns the `withdrawal_accounts` schema, DTOs, repository, service, controller, and migration.

**Tech Stack:** Vue 3, Vue Router, Element Plus, Vitest, NestJS, Jest, Mongoose, MongoDB migration scripts.

---

### Task 1: Frontend route, API, and types

**Files:**
- Create: `apps/admin-web/src/api/withdrawal-accounts.ts`
- Create: `apps/admin-web/src/api/withdrawal-accounts.spec.ts`
- Create: `apps/admin-web/src/router/withdrawal-accounts-route.spec.ts`
- Modify: `apps/admin-web/src/router/index.ts`
- Modify: `apps/admin-web/src/layouts/AdminLayout.vue`
- Modify: `apps/admin-web/src/types/admin.ts`

- [ ] Write failing Vitest coverage for route registration and the withdrawal-account API wrapper.
- [ ] Run the focused Vitest targets and confirm failure comes from missing files or registration.
- [ ] Add route, submenu item, types, and API wrapper with minimal code to satisfy the tests.
- [ ] Re-run the focused Vitest suite until the new frontend wiring tests pass.

### Task 2: Frontend list page

**Files:**
- Create: `apps/admin-web/src/views/finance/WithdrawalAccountPage.vue`

- [ ] Implement the list page with the approved filters, table layout, and edit dialog.
- [ ] Re-run route-focused tests and rely on later typecheck for template validation.

### Task 3: Gateway proxy

**Files:**
- Create: `apps/gateway/src/admin/withdrawal-accounts/admin-withdrawal-accounts.controller.ts`
- Create: `apps/gateway/src/admin/withdrawal-accounts/admin-withdrawal-accounts.service.ts`
- Create: `apps/gateway/src/admin/withdrawal-accounts/admin-withdrawal-accounts.service.spec.ts`
- Modify: `apps/gateway/src/admin/admin.module.ts`

- [ ] Write failing Jest coverage for list, update, and delete proxy calls.
- [ ] Run the focused Jest test and confirm failure comes from missing gateway files.
- [ ] Implement the gateway proxy using the same internal-token request pattern as other admin modules.
- [ ] Re-run the focused Jest test until it passes.

### Task 4: Evaluation-service module

**Files:**
- Create: `apps/evaluation-service/src/withdrawal-accounts/dto/withdrawal-account-query.dto.ts`
- Create: `apps/evaluation-service/src/withdrawal-accounts/dto/update-withdrawal-account.request.dto.ts`
- Create: `apps/evaluation-service/src/withdrawal-accounts/withdrawal-account.entity.ts`
- Create: `apps/evaluation-service/src/withdrawal-accounts/withdrawal-accounts.controller.ts`
- Create: `apps/evaluation-service/src/withdrawal-accounts/withdrawal-accounts.module.ts`
- Create: `apps/evaluation-service/src/withdrawal-accounts/withdrawal-accounts.repository.ts`
- Create: `apps/evaluation-service/src/withdrawal-accounts/withdrawal-accounts.service.ts`
- Create: `apps/evaluation-service/src/withdrawal-accounts/withdrawal-accounts.service.spec.ts`
- Modify: `apps/evaluation-service/src/app.module.ts`

- [ ] Write failing Jest coverage for filtered list retrieval, update, and delete.
- [ ] Run the focused Jest test and confirm failure comes from missing module files.
- [ ] Implement the withdrawal-account entity, DTOs, repository, service, controller, and module.
- [ ] Re-run the focused Jest test until it passes.

### Task 5: Database migration

**Files:**
- Create: `scripts/migrations/20260429-withdrawal-accounts.ts`

- [ ] Add the migration script that creates the `withdrawal_accounts` indexes from the approved design.
- [ ] Verify the script follows the same structure as existing migration scripts.

### Task 6: Verification

**Files:**
- No new files

- [ ] Run targeted tests for `apps/admin-web`, `apps/gateway`, and `apps/evaluation-service`.
- [ ] Run `typecheck` for the three touched packages.
- [ ] Run regressions for finance, distributor, agency, task, and order-center modules.
